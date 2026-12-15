// Sidecar lifecycle bridge for agy-desktop patch-free Chinese UI translation (GPL-3.0-only)
import { statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const THEME_DIR = resolve(__dirname, 'theme');
const TRANSLATE_DIR = resolve(__dirname, 'translate_chinese');

const defaultThemeCdp = require(join(THEME_DIR, 'cdp.js'));
const builder = require(join(TRANSLATE_DIR, 'builder.cjs'));

export const DEFAULT_CUSTOM_DICT_PATH = join(
  homedir(),
  '.gemini',
  'config',
  'agy-desktop',
  'translate-chinese-custom.json'
);

export function startTranslateChineseInjector({
  getEnabled = () => false,
  getLocale = () => 'zh-CN',
  customDictFile = DEFAULT_CUSTOM_DICT_PATH,
  pollMs = 2500,
  cdpImpl = null,
} = {}) {
  const cdp = cdpImpl || defaultThemeCdp;
  const attached = new Map(); // pageId -> { session, scriptId, wsUrl }
  let timer = null;
  let stopped = false;
  let ticking = null;
  let lastStatus = 'idle';
  let lastCustomSig = '';
  let lastLocale = String(getLocale() || 'zh-CN');
  let wasEnabled = Boolean(getEnabled());

  function readCustomStatSig() {
    if (!customDictFile) return '';
    try {
      const st = statSync(customDictFile);
      return st.isFile() ? `${st.mtimeMs}:${st.size}` : '';
    } catch {
      return '';
    }
  }

  async function evalOnSession(session, expression) {
    if (!session) return null;
    if (typeof session.evaluate === 'function') {
      return session.evaluate(expression);
    }
    const res = await session.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: false,
    });
    return res?.result?.value;
  }

  async function broadcastRefresh(locale) {
    const refreshExpr = builder.buildRefreshExpression({ locale, customFile: customDictFile });
    for (const [, entry] of [...attached.entries()]) {
      try {
        await evalOnSession(entry.session, refreshExpr);
      } catch {
        // Ignore stale or closed sessions during broadcast
      }
    }
  }

  async function attachPage(page, expr) {
    const session = await cdp.CdpSession.connect(page.webSocketDebuggerUrl);
    await session.send('Page.enable').catch(() => {});
    await session.send('Runtime.enable').catch(() => {});
    const scriptRes = await session
      .send('Page.addScriptToEvaluateOnNewDocument', { source: expr })
      .catch(() => null);
    const evalRes = await evalOnSession(session, expr);
    const entry = {
      session,
      scriptId: scriptRes?.identifier || null,
      wsUrl: page.webSocketDebuggerUrl,
    };
    attached.set(page.id, entry);
    session.onClose = () => {
      if (attached.get(page.id) === entry) {
        attached.delete(page.id);
      }
    };
    return { entry, evalRes };
  }

  async function removeFromAll() {
    const cleanupSession = async (session, scriptId) => {
      try {
        if (scriptId) {
          await session.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId }).catch(() => {});
        }
        await evalOnSession(session, builder.REMOVE_EXPRESSION).catch(() => {});
      } catch {
        // Ignore teardown errors on already-closed targets
      } finally {
        try {
          session.close?.();
        } catch {}
      }
    };

    const handledIds = new Set();
    for (const [pageId, entry] of [...attached.entries()]) {
      handledIds.add(pageId);
      attached.delete(pageId);
      await cleanupSession(entry.session, entry.scriptId);
    }

    try {
      const port = cdp.readPort();
      if (port) {
        const pages = await cdp.listPages(port);
        for (const page of pages) {
          if (handledIds.has(page.id)) continue;
          try {
            const s = await cdp.CdpSession.connect(page.webSocketDebuggerUrl, 2000);
            await cleanupSession(s, null);
          } catch {}
        }
      }
    } catch {
      // No CDP port active
    }
  }

  async function runTick() {
    if (stopped) return { status: 'stopped' };

    const enabled = Boolean(getEnabled());
    if (!enabled) {
      if (wasEnabled || attached.size > 0) {
        await removeFromAll();
      }
      wasEnabled = false;
      lastStatus = 'disabled';
      return { status: 'disabled' };
    }
    wasEnabled = true;

    const port = cdp.readPort();
    if (!port) {
      lastStatus = 'no-port';
      return { status: 'no-port' };
    }

    let pages = [];
    try {
      pages = await cdp.listPages(port);
    } catch {
      lastStatus = 'no-port';
      return { status: 'no-port' };
    }

    if (!Array.isArray(pages) || pages.length === 0) {
      lastStatus = 'no-pages';
      return { status: 'no-pages' };
    }

    const locale = String(getLocale() || 'zh-CN');
    const customSig = readCustomStatSig();
    const shouldRefresh = attached.size > 0 && (customSig !== lastCustomSig || locale !== lastLocale);
    lastCustomSig = customSig;
    lastLocale = locale;

    if (shouldRefresh) {
      await broadcastRefresh(locale);
    }

    const expr = builder.buildInjectExpression({ locale, customFile: customDictFile });
    for (const page of pages) {
      if (stopped) break;
      if (attached.has(page.id)) continue;
      try {
        await attachPage(page, expr);
      } catch {
        // Page might be closing or unready; next tick will retry
      }
    }

    lastStatus = attached.size > 0 ? 'attached' : 'idle';
    return { status: lastStatus, attachedCount: attached.size };
  }

  function tick() {
    if (stopped) return Promise.resolve({ status: 'stopped' });
    if (ticking) return ticking;
    ticking = runTick()
      .catch(() => ({ status: 'error' }))
      .finally(() => {
        ticking = null;
      });
    return ticking;
  }

  function sync() {
    return tick();
  }

  async function stop({ remove = true } = {}) {
    if (stopped) return;
    stopped = true;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (ticking) {
      await ticking.catch(() => {});
    }
    if (remove) {
      await removeFromAll();
    } else {
      for (const entry of attached.values()) {
        try {
          entry.session.close?.();
        } catch {}
      }
      attached.clear();
    }
    lastStatus = 'stopped';
  }

  if (pollMs > 0) {
    timer = setInterval(() => {
      void tick();
    }, pollMs);
    timer.unref?.();
  }

  return {
    CUSTOM_DICT_FILE: customDictFile,
    tick,
    sync,
    stop,
    status: () => lastStatus,
    getAttachedCount: () => attached.size,
  };
}
