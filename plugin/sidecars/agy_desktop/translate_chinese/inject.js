// Standalone zero-dependency CLI injector for agy-desktop translate_chinese (GPL-3.0-only)
// Supports --dry-run to verify compilation and dictionary stats without attaching to Antigravity.
'use strict';

const vm = require('vm');
const themeCdp = require('../theme/cdp.js');
const builder = require('./builder.cjs');

const ARGV = process.argv.slice(2);
const DRY_RUN = ARGV.includes('--dry-run');

async function main() {
  const compiled = builder.compilePayload();
  const expr = builder.buildInjectExpression();
  new vm.Script(expr, { filename: 'translate-chinese.inject.js' });
  new vm.Script(builder.REMOVE_EXPRESSION, { filename: 'translate-chinese.remove.js' });

  if (DRY_RUN) {
    console.log(
      `[dry-run] Compiled translate_chinese bundle (${Buffer.byteLength(expr, 'utf8')} B, ${compiled.entryCount} entries, hash=${compiled.bundleHash})`
    );
    return;
  }

  const port = themeCdp.readPort();
  if (!port) {
    console.error('[!] Antigravity CDP port not found. Start Antigravity with --remote-debugging-port or set AG_CDP_PORT.');
    process.exit(1);
  }
  const pages = await themeCdp.listPages(port);
  if (!pages.length) {
    console.log(`[i] No eligible Antigravity windows found on port ${port}.`);
    return;
  }

  for (const page of pages) {
    const session = await themeCdp.CdpSession.connect(page.webSocketDebuggerUrl);
    try {
      await session.send('Page.enable').catch(() => {});
      await session.send('Runtime.enable').catch(() => {});
      await session.send('Page.addScriptToEvaluateOnNewDocument', { source: expr }).catch(() => null);
      const res = await session.evaluate(expr);
      const title = themeCdp.redactSensitiveUrl(page.title || page.url || '');
      console.log(`[✓] Injected translate_chinese into ${title} -> ${JSON.stringify(res)}`);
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
