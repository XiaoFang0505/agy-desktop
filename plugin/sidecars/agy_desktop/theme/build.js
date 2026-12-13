// Created 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Zero-dependency bundle builder: compiles & syntax-checks dist/obsidian-prism-theme.{min.css,bundle.js}
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cdp = require('./cdp.js');

const DIST_DIR = path.join(__dirname, 'dist');

function buildDist() {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  cdp.clearCache();
  const { css, rt } = cdp.compileAll({ fresh: true });
  const injectExpr = cdp.buildInjectExpression(cdp.DEFAULT_CONFIG);

  // Verify zero syntax errors via V8 vm.Script
  new vm.Script(injectExpr, { filename: 'obsidian-prism-theme.bundle.js' });
  new vm.Script(cdp.buildConfigRefreshExpression(cdp.DEFAULT_CONFIG), { filename: 'config-refresh.js' });
  new vm.Script(cdp.REMOVE_EXPRESSION, { filename: 'remove-expression.js' });

  const cssOut = path.join(DIST_DIR, 'obsidian-prism-theme.min.css');
  const jsOut = path.join(DIST_DIR, 'obsidian-prism-theme.bundle.js');
  fs.writeFileSync(cssOut, css.flatMinCss, 'utf8');
  fs.writeFileSync(jsOut, injectExpr, 'utf8');

  const summary = {
    version: cdp.PLUGIN_VERSION,
    partsCount: rt.parts.length,
    cssRawBytes: css.rawBytes,
    cssMinBytes: css.minBytes,
    runtimeRawBytes: rt.rawBytes,
    runtimeMinBytes: rt.minBytes,
    bundleBytes: Buffer.byteLength(injectExpr, 'utf8'),
    codeHash: rt.codeHash,
    cssHash: css.cssHash,
  };
  return summary;
}

if (require.main === module) {
  const s = buildDist();
  console.log(`[build] Obsidian Prism Theme v${s.version} compiled cleanly (0 syntax errors)`);
  console.log(`  CSS:     ${s.cssRawBytes} B raw -> ${s.cssMinBytes} B flat-minified (hash: ${s.cssHash})`);
  console.log(`  Runtime: ${s.runtimeRawBytes} B raw -> ${s.runtimeMinBytes} B minified across ${s.partsCount} modules (hash: ${s.codeHash})`);
  console.log(`  Bundle:  ${s.bundleBytes} B (${(s.bundleBytes / 1024).toFixed(1)} KiB) -> dist/obsidian-prism-theme.bundle.js`);
}

module.exports = { buildDist };
