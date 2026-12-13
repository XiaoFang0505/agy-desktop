// Created 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Zero-dependency CDP injector (supports --dry-run and --watch)
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cdp = require('./cdp.js');

const ARGV = process.argv.slice(2);
const DRY_RUN = ARGV.includes('--dry-run');
const WATCH = ARGV.includes('--watch');
const WAIT = ARGV.includes('--wait');
const AUTO_EXIT = ARGV.includes('--auto-exit');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForPortAndPages(timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const port = cdp.readPort();
    if (port) {
      try {
        const pages = await cdp.listPages(port);
        if (pages.length > 0) return { port, pages };
      } catch {}
    }
    await sleep(500);
  }
  return { port: cdp.readPort(), pages: [] };
}

function persistPatch(entries) {
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return false;
  const valid = {};
  let count = 0;
  for (const [k, v] of Object.entries(entries)) {
    if (cdp.validateConfigEntry(k, v)) {
      valid[k] = v;
      count += 1;
    }
  }
  if (!count) return false;
  const cur = cdp.readConfig();
  cdp.writeConfig({ ...cur, ...cdp.reconcileConfigAliases(valid) });
  return true;
}

async function attachPage(page, expr) {
  const session = await cdp.CdpSession.connect(page.webSocketDebuggerUrl);
  await session.send('Page.enable').catch(() => {});
  await session.send('Runtime.enable').catch(() => {});
  await session.send('Runtime.addBinding', { name: cdp.SETTING_BINDING }).catch(() => {});
  const scriptRes = await session.send('Page.addScriptToEvaluateOnNewDocument', { source: expr }).catch(() => null);
  const evalRes = await session.evaluate(expr);
  return { session, scriptId: scriptRes?.identifier || null, evalRes };
}

async function runOnce() {
  const cfg = cdp.readConfig();
  const expr = cdp.buildInjectExpression(cfg);
  new vm.Script(expr, { filename: 'obsidian-prism-theme.inject.js' });

  if (DRY_RUN) {
    console.log(`[dry-run] Compiled Feature #1 bundle successfully (${Buffer.byteLength(expr, 'utf8')} B)`);
    console.log(`[dry-run] Theme config: palette=${cfg.palette}, themeOverride=${cfg.themeOverride}, lightPreset=${cfg.lightPreset}, motionLevel=${cfg.motionLevel}`);
    return;
  }

  let port = cdp.readPort();
  let pages = [];
  if (WAIT) {
    const ready = await waitForPortAndPages(30000);
    port = ready.port;
    pages = ready.pages;
  } else {
    if (!port) {
      console.error('[!] Antigravity CDP port not found. Start Antigravity with --remote-debugging-port or set AG_CDP_PORT.');
      process.exit(1);
    }
    pages = await cdp.listPages(port);
  }

  if (!port) {
    console.error('[!] Antigravity CDP port not found. Start Antigravity with --remote-debugging-port or set AG_CDP_PORT.');
    process.exit(1);
  }
  if (!pages.length) {
    console.log(`[i] No eligible Antigravity windows found on port ${port}.`);
    return;
  }

  const attached = new Map();
  const bindPage = async (page, currentExpr) => {
    const title = cdp.redactSensitiveUrl(page.title || page.url || '');
    const { session, evalRes } = await attachPage(page, currentExpr);
    console.log(`[✓] Injected into ${title} -> ${JSON.stringify(evalRes)}`);
    if (!WATCH) {
      session.close();
      return;
    }
    attached.set(page.id, session);
    session.onClose = () => {
      attached.delete(page.id);
    };
    session.on('Runtime.bindingCalled', (params) => {
      if (params?.name !== cdp.SETTING_BINDING) return;
      try {
        const msg = JSON.parse(params.payload || '{}');
        if (msg.action === 'patch-batch' && msg.entries) persistPatch(msg.entries);
        else if (msg.key) persistPatch({ [msg.key]: msg.value });
      } catch {}
    });
  };

  for (const page of pages) {
    await bindPage(page, expr);
  }

  if (WATCH) {
    console.log('[i] Watching Antigravity windows & config.json for live updates (Ctrl+C to stop)...');
    let consecutiveMisses = 0;

    const cleanupAndExit = (code = 0) => {
      fs.unwatchFile(cdp.CONFIG_FILE);
      clearInterval(pollTimer);
      for (const s of attached.values()) {
        try { s.close(); } catch {}
      }
      attached.clear();
      process.exit(code);
    };

    const pollTimer = setInterval(async () => {
      try {
        const latestPages = await cdp.listPages(port);
        consecutiveMisses = 0;
        const freshExpr = cdp.buildInjectExpression(cdp.readConfig());
        for (const p of latestPages) {
          if (!attached.has(p.id)) {
            await bindPage(p, freshExpr).catch(() => {});
          }
        }
      } catch {
        consecutiveMisses += 1;
        if (AUTO_EXIT && consecutiveMisses >= 3) {
          console.log('[i] Antigravity closed; exiting theme watcher cleanly.');
          cleanupAndExit(0);
        }
      }
    }, 3000);

    fs.watchFile(cdp.CONFIG_FILE, { interval: 600 }, async () => {
      cdp.invalidateConfigCache();
      const refreshExpr = cdp.buildConfigRefreshExpression(cdp.readConfig());
      const latestPages = await cdp.listPages(port).catch(() => []);
      for (const p of latestPages) {
        try {
          const s = await cdp.CdpSession.connect(p.webSocketDebuggerUrl, 2000);
          await s.evaluate(refreshExpr).catch(() => {});
          s.close();
        } catch {}
      }
    });

    process.on('SIGINT', () => cleanupAndExit(0));
    process.on('SIGTERM', () => cleanupAndExit(0));
  }
}

if (require.main === module) {
  runOnce().catch((err) => {
    console.error(`[✗] ${err.message}`);
    process.exit(1);
  });
}

module.exports = { persistPatch, runOnce };
