// Created 2026-12-13 for agy-desktop (GPL-3.0-only)
// Sidecar lifecycle bridge for Obsidian Prism Feature #1 Visual Theme & Motion System
import { statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const THEME_DIR = resolve(__dirname, 'theme');

const defaultThemeCdp = require(join(THEME_DIR, 'cdp.js'));
const { createConfigStore } = require(join(THEME_DIR, 'src', 'config', 'store.cjs'));

export const DEFAULT_THEME_CONFIG_PATH = join(homedir(), '.gemini', 'config', 'agy-desktop', 'theme-config.json');

export function createThemeConfigStore(configFile = DEFAULT_THEME_CONFIG_PATH) {
  return createConfigStore({ rootDir: THEME_DIR, configFile });
}

export function startThemeInjector({
  getEnabled = () => true,
  configFile = DEFAULT_THEME_CONFIG_PATH,
  pollMs = 2500,
  cdpImpl = null,
} = {}) {
  const themeCdp = cdpImpl || defaultThemeCdp;
  const themeStore = createThemeConfigStore(configFile);
  const attached = new Map(); // pageId -> { session, scriptId, wsUrl }
  let timer = null;
  let stopped = false;
  let ticking = null;
  let lastStatus = 'idle';
  let lastConfigSig = '';
  let wasEnabled = Boolean(getEnabled());

  function readConfigStatSig() {
    try {
      const st = statSync(themeStore.CONFIG_FILE);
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

  async function broadcastRefresh(nextCfg, excludePageId = null) {
    const refreshExpr = themeCdp.buildConfigRefreshExpression(nextCfg);
    for (const [pageId, entry] of [...attached.entries()]) {
      if (excludePageId && pageId === excludePageId) continue;
      try {
        await evalOnSession(entry.session, refreshExpr);
      } catch {
        // Ignore stale or closed session during broadcast
      }
    }
  }

  function persistPatch(entries, sourcePageId = null) {
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return null;
    const valid = {};
    let count = 0;
    for (const [k, v] of Object.entries(entries)) {
      if (themeCdp.validateConfigEntry(k, v)) {
        valid[k] = v;
        count += 1;
      }
    }
    if (!count) return null;
    const cur = themeStore.readConfig();
    const next = themeStore.writeConfig({
      ...cur,
      ...themeCdp.reconcileConfigAliases(valid),
    });
    lastConfigSig = readConfigStatSig();
    void broadcastRefresh(next, sourcePageId);
    return next;
  }

  async function attachPage(page, expr) {
    const session = await themeCdp.CdpSession.connect(page.webSocketDebuggerUrl);
    await session.send('Page.enable').catch(() => {});
    await session.send('Runtime.enable').catch(() => {});
    await session.send('Runtime.addBinding', { name: themeCdp.SETTING_BINDING }).catch(() => {});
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
    session.on('Runtime.bindingCalled', (params) => {
      if (params?.name !== themeCdp.SETTING_BINDING) return;
      try {
        const msg = JSON.parse(params.payload || '{}');
        if (msg.action === 'patch-batch' && msg.entries) {
          persistPatch(msg.entries, page.id);
        } else if (msg.key) {
          persistPatch({ [msg.key]: msg.value }, page.id);
        }
      } catch {
        // Ignore malformed binding payloads
      }
    });
    return { entry, evalRes };
  }

  async function removeFromAll() {
    const cleanupSession = async (session, scriptId) => {
      try {
        if (scriptId) {
          await session.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId }).catch(() => {});
        }
        await evalOnSession(session, themeCdp.REMOVE_EXPRESSION).catch(() => {});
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

    // Also inspect any remaining live pages on the port in case a page wasn't in `attached`
    try {
      const port = themeCdp.readPort();
      if (port) {
        const pages = await themeCdp.listPages(port);
        for (const page of pages) {
          if (handledIds.has(page.id)) continue;
          try {
            const s = await themeCdp.CdpSession.connect(page.webSocketDebuggerUrl, 2000);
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

    const port = themeCdp.readPort();
    if (!port) {
      lastStatus = 'no-port';
      return { status: 'no-port' };
    }

    let pages = [];
    try {
      pages = await themeCdp.listPages(port);
    } catch {
      lastStatus = 'no-port';
      return { status: 'no-port' };
    }

    if (!Array.isArray(pages) || pages.length === 0) {
      lastStatus = 'no-pages';
      return { status: 'no-pages' };
    }

    const sig = readConfigStatSig();
    const configChanged = sig !== lastConfigSig && attached.size > 0;
    if (configChanged) {
      themeStore.invalidateConfigCache();
    }

    const cfg = themeStore.readConfig();
    lastConfigSig = sig;
    const expr = themeCdp.buildInjectExpression({
      ...cfg,
      __fromFile: true,
      binding: themeCdp.SETTING_BINDING,
    });

    if (configChanged) {
      await broadcastRefresh(cfg);
    }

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
    CONFIG_FILE: themeStore.CONFIG_FILE,
    tick,
    sync,
    stop,
    status: () => lastStatus,
    readThemeConfig: () => themeStore.readConfig(),
    updateThemeConfig: (patch) => persistPatch(patch) || themeStore.readConfig(),
    getAttachedCount: () => attached.size,
  };
}
