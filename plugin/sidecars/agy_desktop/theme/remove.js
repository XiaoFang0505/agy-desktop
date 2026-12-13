// Created 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Zero-dependency CDP clean remover: restores native Antigravity UI without touching host files
'use strict';

const cdp = require('./cdp.js');

async function main() {
  const port = cdp.readPort();
  if (!port) {
    console.log('[i] Antigravity CDP port not found; nothing to clean.');
    return;
  }
  let pages = [];
  try {
    pages = await cdp.listPages(port);
  } catch {
    console.log(`[i] Port ${port} did not respond; nothing to clean.`);
    return;
  }
  for (const page of pages) {
    const session = await cdp.CdpSession.connect(page.webSocketDebuggerUrl);
    try {
      const res = await session.evaluate(cdp.REMOVE_EXPRESSION);
      const title = cdp.redactSensitiveUrl(page.title || page.url || '');
      console.log(`[✓] Restored native UI: ${title} (removed ${res?.removed ?? 0} nodes)`);
    } finally {
      session.close();
    }
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`[✗] ${err.message}`);
    process.exit(1);
  });
}

module.exports = { main };
