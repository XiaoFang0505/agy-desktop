// Standalone zero-dependency CLI remover for agy-desktop translate_chinese (GPL-3.0-only)
// Restores all translated DOM text nodes and attributes back to original English text.
'use strict';

const themeCdp = require('../theme/cdp.js');
const builder = require('./builder.cjs');

async function main() {
  const port = themeCdp.readPort();
  if (!port) {
    console.log('[i] Antigravity CDP port not found; nothing to clean.');
    return;
  }
  let pages = [];
  try {
    pages = await themeCdp.listPages(port);
  } catch {
    console.log(`[i] Port ${port} did not respond; nothing to clean.`);
    return;
  }
  for (const page of pages) {
    const session = await themeCdp.CdpSession.connect(page.webSocketDebuggerUrl);
    try {
      const res = await session.evaluate(builder.REMOVE_EXPRESSION);
      const title = themeCdp.redactSensitiveUrl(page.title || page.url || '');
      console.log(
        `[✓] Restored native text: ${title} (nodes=${res?.restoredNodes ?? 0}, attrs=${res?.restoredAttrs ?? 0})`
      );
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
