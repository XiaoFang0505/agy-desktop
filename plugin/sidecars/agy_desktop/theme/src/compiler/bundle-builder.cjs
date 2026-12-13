// Created 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Zero-dependency Feature #1 CSS & JS bundle compiler + CDP inject/refresh/remove templates
'use strict';

const fs = require('fs');
const path = require('path');
const { computeHash, serializeJsonForEval } = require('../utils/fs-safe.cjs');
const { STYLE_ID, LEGACY_STYLE_ID, SETTING_BINDING, DEFAULT_CONFIG, reconcileConfigAliases } = require('../config/schema.cjs');
const { flattenNestedCss, minifyCss } = require('./css-pack.cjs');
const { minifyGlsl } = require('./glsl-minifier.cjs');
const { decodeSimpleTemplateBody } = require('./js-serializer.cjs');
const { minifySingleSource } = require('./js-string-pool.cjs');

const RUNTIME_PARTS = Object.freeze([
  'src/runtime/dom-bus.js',
  'src/runtime/reduced-motion-guard.js',
  'src/runtime/battery-power-guard.js',
  'src/runtime/font-customizer.js',
  'src/runtime/titlebar-overlay.js',
  'src/runtime/ripple-worker.js',
  'src/runtime/i18n-core.js',
  'src/runtime/animated-icons.js',
  'src/runtime/motion-engine.js',
  'src/runtime/ripple-core.js',
  'src/runtime/conv-aura.js',
  'src/runtime/smooth-caret.js',
  'src/runtime/home-ripple-host.js',
  'src/runtime/model-glyph-crystal.js',
  'src/runtime/stream-choreography.js',
  'src/runtime/prism-rim-canvas.js',
  'src/runtime/iframe-theme-sync.js',
  'src/runtime/theme-toggle.js',
  'src/runtime/appearance-drawer.js',
  'src/runtime/ui-runtime.js',
]);

function minifyEmbeddedGlslTemplates(src) {
  if (!src.includes('#version 300 es')) return src;
  return src.replace(/`(\s*#version\s+300\s+es\b(?:\\[\s\S]|(?!\$\{)[^`\\])*)`/g, (full, body) => {
    const decoded = decodeSimpleTemplateBody(body);
    if (decoded === null) return full;
    return JSON.stringify(minifyGlsl(decoded));
  });
}

function buildCss(rootDir) {
  const tokensPath = path.join(rootDir, 'src', 'theme', 'prism-theme-tokens.css');
  const stylePath = path.join(rootDir, 'src', 'theme', 'style.css');
  const tokens = fs.existsSync(tokensPath) ? fs.readFileSync(tokensPath, 'utf8') : '';
  const style = fs.readFileSync(stylePath, 'utf8');
  const combined = `${tokens}\n${style}`;
  const flatMinCss = minifyCss(flattenNestedCss(combined));
  return {
    rawBytes: Buffer.byteLength(combined, 'utf8'),
    flatMinCss,
    minBytes: Buffer.byteLength(flatMinCss, 'utf8'),
    cssHash: computeHash(flatMinCss),
  };
}

function buildRuntimeBundle(rootDir, { minify = true } = {}) {
  const chunks = [];
  let rawBytes = 0;
  for (const rel of RUNTIME_PARTS) {
    const abs = path.join(rootDir, rel);
    const raw = fs.readFileSync(abs, 'utf8');
    rawBytes += Buffer.byteLength(raw, 'utf8');
    const prepped = minifyEmbeddedGlslTemplates(raw);
    const code = minify ? minifySingleSource(prepped, { allowMemberProps: false }) : prepped;
    chunks.push(code.endsWith(';') || code.endsWith('}') ? code : code + ';');
  }
  const bundleCode = chunks.join('\n');
  return {
    rawBytes,
    bundleCode,
    minBytes: Buffer.byteLength(bundleCode, 'utf8'),
    codeHash: computeHash(bundleCode),
    parts: [...RUNTIME_PARTS],
  };
}

const REMOVE_EXPRESSION = `(() => {
  const W = window, D = document, G = globalThis;
  const T = (fn) => { try { fn(); } catch {} };
  let removed = 0;
  T(() => W.__agPrism?.destroy?.());
  T(() => W.__agPrismCssMgr?.destroy?.());
  T(() => {
    for (const id of [${JSON.stringify(STYLE_ID)}, ${JSON.stringify(LEGACY_STYLE_ID)}, 'ag-prism-motion-off-css', 'ag-prism-custom-fonts-style', 'ag-prism-theme-toggle', 'ag-prism-appearance-trigger', 'ag-prism-appearance-host']) {
      const n = D.getElementById?.(id);
      if (n) { n.remove(); removed += 1; }
    }
    D.querySelectorAll?.('.ag-prism-theme-toast,.ag-cs-ripple-host,.ag-cs-conv-aura-host,.ag-cs-prism-rim-cv,.ag-cs-smooth-caret,.ag-cs-sidebar-glide-pill,.ag-cs-liftoff-veil')?.forEach?.((n) => { n.remove(); removed += 1; });
  });
  for (const k of [
    '__agPrism', '__agClaudeStyle', '__agPrismCssMgr', '__agCsUiMain', '__agCsCleanups',
    '__agDomBus', '__agPrismDomBus', '__agPrismPerfCaps', '__agPrismReducedMotion',
    '__agPrismApplyIgnoreReducedMotion', '__agPrismReducedMotionGuard', '__agPrismBatteryPowerGuard',
    '__agPrismFontCustomizer', '__agPrismTitleBarOverlay', '__agPrismRippleWorker',
    '__agCsI18nCore', '__agAnimatedIcons', '__agMotionEngine', '__agCsRippleCore',
    '__agPrismConvAura', '__agPrismSmoothCaret', '__agPrismHomeRippleHost',
    '__agPrismModelGlyphCrystal', '__agPrismSvgUtil', '__agPrismStreamChoreography',
    '__agPrismRimCanvas', '__agPrismIframeThemeSync', '__agPrismThemeToggle',
    '__agPrismToggleTheme', '__agPrismAppearanceDrawer',
  ]) {
    T(() => delete W[k]);
    T(() => delete G[k]);
  }
  const html = D.documentElement;
  if (html && html.attributes) {
    Array.from(html.attributes).forEach((a) => {
      if (a && (a.name === 'data-ag-prism' || a.name.startsWith('data-ag-cs-'))) html.removeAttribute(a.name);
    });
    T(() => { html.style?.removeProperty?.('--ag-spring-sidebar-ease'); html.style?.removeProperty?.('--ag-spring-sidebar-dur'); });
  }
  return { ok: true, removed };
})()`;

function createBundleBuilder({ rootDir, pluginVersion, readConfig }) {
  let _mem = null;

  function compileAll(opts = {}) {
    if (!opts.fresh && _mem) return _mem;
    const css = buildCss(rootDir);
    const rt = buildRuntimeBundle(rootDir, { minify: opts.minify !== false });
    _mem = { css, rt };
    return _mem;
  }

  function clearCache() {
    _mem = null;
  }

  function buildInjectExpression(customConfig = null, opts = {}) {
    const { css, rt } = compileAll(opts);
    const mergedCfg = {
      ...DEFAULT_CONFIG,
      ...reconcileConfigAliases(customConfig && typeof customConfig === 'object' ? customConfig : readConfig()),
      version: pluginVersion,
      codeHash: rt.codeHash,
      binding: SETTING_BINDING,
      __fromFile: true,
    };

    const cssJson = serializeJsonForEval(css.flatMinCss);
    const cssHashJson = serializeJsonForEval(css.cssHash);
    const codeHashJson = serializeJsonForEval(rt.codeHash);
    const verJson = serializeJsonForEval(pluginVersion);
    const styleIdJson = serializeJsonForEval(STYLE_ID);
    const legacyIdJson = serializeJsonForEval(LEGACY_STYLE_ID);
    const bootCfgJson = serializeJsonForEval(mergedCfg);

    return `(() => {
const W = window, D = document, G = globalThis;
const T = (f) => { try { return f(); } catch {} };
const V = ${verJson}, I = ${styleIdJson}, L = ${legacyIdJson};
const CSS_TEXT = ${cssJson}, CSS_HASH = ${cssHashJson}, CODE_HASH = ${codeHashJson};
const BOOT_CFG = ${bootCfgJson};

const isAllowedHost = () => {
  try {
    const href = String(W.location?.href || '');
    if (!href) return true;
    const low = href.toLowerCase();
    if (/^(?:devtools:\\/\\/|(?:data|chrome(?:-extension)?|edge|blob|plugin):)/.test(low)) return false;
    if (/^(?:vscode-file|app):\\/\\/|^about:/.test(low)) {
      const ttl = String(D.title || '').trim();
      return !/^(?:untitled|launchpad)$/i.test(ttl) && !/\\/launchpad(?:\\.html)?(?:[?#]|$)/.test(low);
    }
    return true;
  } catch { return true; }
};

const ensureCssManager = () => {
  const prev = W.__agPrismCssMgr;
  if (prev && prev.cssHash === CSS_HASH && !prev._disposed) return prev;
  T(() => prev?.destroy?.());
  T(() => D.getElementById?.(L)?.remove?.());
  const C = W.CSSStyleSheet || G.CSSStyleSheet;
  const canAdopt = () => Boolean(T(() => C && typeof C.prototype?.replaceSync === 'function' && typeof D.adoptedStyleSheets?.[Symbol.iterator] === 'function'));
  let sheet = null;
  const detachSheet = () => {
    if (sheet && canAdopt()) T(() => { D.adoptedStyleSheets = Array.from(D.adoptedStyleSheets).filter((s) => s !== sheet); });
  };
  const syncStyleNode = (text, adopted) => {
    const host = D.head || D.documentElement;
    if (!host) return;
    let el = D.getElementById?.(I);
    if (!el) { el = D.createElement('style'); el.id = I; }
    if (adopted) {
      if (el.textContent) el.textContent = '';
      el.setAttribute('data-ag-cs-adopted', '1');
    } else {
      el.removeAttribute('data-ag-cs-adopted');
      if (el.textContent !== text) el.textContent = text;
    }
    el.setAttribute('data-ag-cs-css-hash', CSS_HASH);
    if (el.parentNode !== host) host.appendChild(el);
  };
  const mgr = {
    cssHash: CSS_HASH,
    _disposed: false,
    sync() {
      if (mgr._disposed) return mgr;
      const adopt = canAdopt();
      mgr.mode = adopt ? 'adopted' : 'style';
      if (adopt) {
        if (!sheet) { sheet = new C(); sheet.replaceSync(CSS_TEXT); }
        const list = Array.from(D.adoptedStyleSheets);
        if (!list.includes(sheet)) D.adoptedStyleSheets = [...list, sheet];
        syncStyleNode('', true);
      } else {
        detachSheet();
        syncStyleNode(CSS_TEXT, false);
      }
      return mgr;
    },
    destroy() {
      if (mgr._disposed) return;
      mgr._disposed = true;
      detachSheet();
      sheet = null;
      T(() => D.getElementById?.(I)?.remove?.());
    },
  };
  W.__agPrismCssMgr = G.__agPrismCssMgr = mgr;
  return mgr;
};

let status = 'ok';
const boot = () => {
  if (!D.documentElement) return;
  if (!isAllowedHost()) { status = 'skipped-non-host'; return; }
  try {
    ensureCssManager().sync();
    const cur = W.__agPrism || W.__agClaudeStyle;
    if (cur && cur.version === V && cur.codeHash === CODE_HASH && typeof cur.refreshConfig === 'function') {
      cur.refreshConfig(BOOT_CFG);
    } else {
      ${rt.bundleCode}
      if (typeof G.__agCsUiMain === 'function') G.__agCsUiMain(BOOT_CFG);
    }
    T(() => W.__agPrismCssMgr?.sync?.());
  } catch (err) {
    status = 'error: ' + String(err && err.message ? err.message : err);
    T(() => console.error('[obsidian-prism-theme] init error:', err));
  }
};

if (D.documentElement) boot();
else {
  status = 'deferred';
  D.addEventListener('DOMContentLoaded', boot, { once: true });
}
return { version: V, status, codeHash: CODE_HASH, cssHash: CSS_HASH };
})()`;
  }

  function buildConfigRefreshExpression(customConfig = null) {
    const { rt } = compileAll();
    const mergedCfg = {
      ...DEFAULT_CONFIG,
      ...reconcileConfigAliases(customConfig && typeof customConfig === 'object' ? customConfig : readConfig()),
      version: pluginVersion,
      codeHash: rt.codeHash,
      binding: SETTING_BINDING,
      __fromFile: true,
    };
    return `(() => {
const api = window.__agPrism || window.__agClaudeStyle;
if (api && api.version === ${serializeJsonForEval(pluginVersion)} && api.codeHash === ${serializeJsonForEval(rt.codeHash)} && typeof api.refreshConfig === 'function') {
  api.refreshConfig(${serializeJsonForEval(mergedCfg)});
  return { refreshed: true, version: api.version };
}
return { refreshed: false };
})()`;
  }

  return {
    RUNTIME_PARTS,
    compileAll,
    clearCache,
    buildCss: () => compileAll().css,
    buildRuntimeBundle: () => compileAll().rt,
    buildInjectExpression,
    buildConfigRefreshExpression,
    REMOVE_EXPRESSION,
  };
}

module.exports = {
  RUNTIME_PARTS,
  buildCss,
  buildRuntimeBundle,
  REMOVE_EXPRESSION,
  createBundleBuilder,
};
