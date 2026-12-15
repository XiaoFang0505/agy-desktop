// Zero-dependency bundle builder for agy-desktop translate_chinese (GPL-3.0-only)
// Incorporates MIT-licensed Antigravity-Chinese-Localization dictionary schema.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { computeHash, serializeJsonForEval } = require('../theme/src/utils/fs-safe.cjs');

const ROOT_DIR = __dirname;
const DICT_DIR = path.join(ROOT_DIR, 'dict');
const DEFAULT_CUSTOM_DICT_PATH = path.join(os.homedir(), '.gemini', 'config', 'agy-desktop', 'translate-chinese-custom.json');
const MODULE_VERSION = '1.1.0';

function loadDictionary(locale = 'zh-CN') {
  const dictFile = path.join(DICT_DIR, `${locale}.json`);
  const fallbackFile = path.join(DICT_DIR, 'zh-CN.json');
  const filePath = fs.existsSync(dictFile) ? dictFile : fallbackFile;
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const exact = {};
  const rawExact = parsed && typeof parsed.exact === 'object' && !Array.isArray(parsed.exact) ? parsed.exact : {};
  for (const [k, v] of Object.entries(rawExact)) {
    if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim()) {
      exact[k.trim()] = v;
    }
  }

  // Also support grouped `sections` for backwards compatibility
  const sections = parsed && typeof parsed.sections === 'object' && !Array.isArray(parsed.sections) ? parsed.sections : {};
  for (const group of Object.values(sections)) {
    if (!group || typeof group !== 'object' || Array.isArray(group)) continue;
    for (const [k, v] of Object.entries(group)) {
      if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim()) {
        if (!Object.prototype.hasOwnProperty.call(exact, k.trim())) {
          exact[k.trim()] = v;
        }
      }
    }
  }

  const scoped = {};
  const rawScoped = parsed && typeof parsed.scoped === 'object' && !Array.isArray(parsed.scoped) ? parsed.scoped : {};
  for (const [scope, table] of Object.entries(rawScoped)) {
    if (!table || typeof table !== 'object' || Array.isArray(table)) continue;
    const clean = {};
    for (const [k, v] of Object.entries(table)) {
      if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim()) {
        clean[k.trim()] = v;
      }
    }
    if (Object.keys(clean).length) scoped[scope] = clean;
  }

  const patterns = [];
  const rawPatterns = Array.isArray(parsed?.patterns) ? parsed.patterns : [];
  for (const item of rawPatterns) {
    if (!item || typeof item.regex !== 'string' || typeof item.replacement !== 'string') continue;
    patterns.push({ regex: item.regex, replacement: item.replacement });
  }

  const selfHealMap = {};
  const rawHeal = parsed && typeof parsed.selfHealMap === 'object' && !Array.isArray(parsed.selfHealMap) ? parsed.selfHealMap : {};
  for (const [k, v] of Object.entries(rawHeal)) {
    if (typeof k === 'string' && typeof v === 'string' && k && v) {
      selfHealMap[k] = v;
    }
  }

  return {
    locale: parsed?.meta?.locale || locale,
    exact,
    scoped,
    patterns,
    selfHealMap,
    entryCount: Object.keys(exact).length,
    patternCount: patterns.length,
  };
}

function readCustomDictionary(customFile = DEFAULT_CUSTOM_DICT_PATH) {
  if (!customFile) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(customFile, 'utf8'));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      if (typeof k === 'string' && typeof v === 'string' && k.trim()) {
        out[k.trim()] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function loadRuntimeSources() {
  const patternsSrc = fs.readFileSync(path.join(DICT_DIR, 'patterns-zh-CN.js'), 'utf8');
  const runtimeSrc = fs.readFileSync(path.join(ROOT_DIR, 'runtime.js'), 'utf8');
  return { patternsSrc, runtimeSrc };
}

function compilePayload({ locale = 'zh-CN', customFile = DEFAULT_CUSTOM_DICT_PATH, customOverrides = null } = {}) {
  const dict = loadDictionary(locale);
  const custom = customOverrides && typeof customOverrides === 'object'
    ? customOverrides
    : readCustomDictionary(customFile);
  const { patternsSrc, runtimeSrc } = loadRuntimeSources();
  const payload = {
    version: MODULE_VERSION,
    locale: dict.locale,
    enabled: true,
    exact: dict.exact,
    scoped: dict.scoped,
    patterns: dict.patterns,
    selfHealMap: dict.selfHealMap,
    custom,
  };
  const bundleHash = computeHash(`${patternsSrc}\n${runtimeSrc}\n${JSON.stringify(payload)}`);
  payload.bundleHash = bundleHash;
  return {
    payload,
    patternsSrc,
    runtimeSrc,
    bundleHash,
    entryCount: dict.entryCount,
    patternCount: dict.patternCount,
  };
}

function buildInjectExpression(opts = {}) {
  const { payload, patternsSrc, runtimeSrc, bundleHash } = compilePayload(opts);
  const cfgJson = serializeJsonForEval(payload);
  const hashJson = serializeJsonForEval(bundleHash);
  const verJson = serializeJsonForEval(MODULE_VERSION);

  return `(() => {
const W = window, D = document, G = globalThis;
const T = (f) => { try { return f(); } catch {} };
const BOOT_CFG = ${cfgJson};
const BUNDLE_HASH = ${hashJson};
const VERSION = ${verJson};

const boot = () => {
  if (!D || !D.documentElement) return { status: 'no-dom', version: VERSION };
  const cur = W.__agTranslateChinese;
  if (cur && cur.version === VERSION && cur.bundleHash === BUNDLE_HASH && typeof cur.refresh === 'function') {
    cur.refresh(BOOT_CFG);
    return { status: 'refreshed', version: VERSION, bundleHash: BUNDLE_HASH };
  }
  ${patternsSrc}
  ${runtimeSrc}
  if (typeof G.__agTranslateChineseMain === 'function') {
    const res = G.__agTranslateChineseMain(BOOT_CFG);
    if (res && res.status === 'skipped-non-host') return res;
    return { status: 'ok', version: VERSION, bundleHash: BUNDLE_HASH, stats: res?.getStats?.() || null };
  }
  return { status: 'missing-main', version: VERSION };
};

if (D && D.documentElement) return boot();
D.addEventListener('DOMContentLoaded', () => { T(boot); }, { once: true });
return { status: 'deferred', version: VERSION, bundleHash: BUNDLE_HASH };
})()`;
}

function buildRefreshExpression(opts = {}) {
  const { payload, bundleHash } = compilePayload(opts);
  return `(() => {
const api = window.__agTranslateChinese;
if (api && typeof api.refresh === 'function') {
  api.refresh(${serializeJsonForEval(payload)});
  return { refreshed: true, bundleHash: ${serializeJsonForEval(bundleHash)} };
}
return { refreshed: false };
})()`;
}

const REMOVE_EXPRESSION = `(() => {
  const W = window, D = document, G = globalThis;
  const T = (fn) => { try { return fn(); } catch {} };
  const res = T(() => W.__agTranslateChinese?.destroy?.()) || { ok: true, restoredNodes: 0, restoredAttrs: 0 };
  for (const k of ['__agTranslateChinese', '__agTranslateChineseMain', '__agTranslateChinesePatterns']) {
    T(() => delete W[k]);
    T(() => delete G[k]);
  }
  T(() => D?.documentElement?.removeAttribute?.('data-ag-translate-chinese'));
  return { ok: true, restoredNodes: res.restoredNodes || 0, restoredAttrs: res.restoredAttrs || 0 };
})()`;

module.exports = {
  ROOT_DIR,
  DICT_DIR,
  MODULE_VERSION,
  DEFAULT_CUSTOM_DICT_PATH,
  loadDictionary,
  readCustomDictionary,
  compilePayload,
  buildInjectExpression,
  buildRefreshExpression,
  REMOVE_EXPRESSION,
};
