// React-safe, patch-free Simplified Chinese DOM translator runtime for agy-desktop (GPL-3.0-only)
// Modifies only Text.nodeValue and safe UI attributes (placeholder, title, aria-label),
// with full WeakMap/Set tracking for instant lossless restoration on disable or plugin unload.
'use strict';

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.__agTranslateChineseMain = factory;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (initialConfig) {
  const W = typeof window !== 'undefined' ? window : globalThis;
  const D = typeof document !== 'undefined' ? document : W.document;
  const G = typeof globalThis !== 'undefined' ? globalThis : W;

  const SKIP_TAGS = new Set([
    'CODE', 'PRE', 'TEXTAREA', 'SCRIPT', 'STYLE', 'NOSCRIPT',
    'SVG', 'MATH', 'CANVAS', 'VIDEO', 'AUDIO', 'IFRAME', 'KBD',
  ]);
  const SKIP_CLASS_RE = /(?:^|\s)(?:monaco-editor|prose|markdown-body|rendered-markdown|xterm)(?:\s|$)/;
  const SKIP_ATTRS = [
    'data-agy-capsule-main',
    'data-agy-capsule-subagent',
    'data-prism-i18n',
    'data-ag-owned',
    'data-ag-no-i18n',
    'data-agi18n-ignore',
    'data-translate-chinese-ignore',
    'data-markdown-root',
  ];
  const SKIP_IDS = new Set(['ag-prism-appearance-host', 'agy-capsule-host', 'deck-metrics-strip']);
  const SKIP_TESTIDS = new Set(['planner-response-text', 'agent-response']);
  const SAFE_ATTRS = ['placeholder', 'title', 'aria-label'];
  const ASCII_LETTER_RE = /[A-Za-z]/;
  const EDGE_WS_RE = /^(\s*)([\s\S]*?)(\s*)$/;
  const MULTI_WS_RE = /\s+/g;

  // Lowercase directory/path words must NOT be translated via case-insensitive fallback
  // (e.g. file trees showing `apps`, `docs`, `src`, `models` stay untouched unless exact-case matches).
  const LOWERCASE_PATH_BLOCKLIST = new Set([
    'apps', 'app', 'docs', 'doc', 'src', 'lib', 'dist', 'build', 'bin',
    'pkg', 'pkgs', 'tmp', 'var', 'etc', 'opt', 'home', 'root', 'end',
    'public', 'assets', 'scripts', 'test', 'tests', 'spec', 'specs',
    'config', 'configs', 'utils', 'util', 'hooks', 'pages', 'views',
    'api', 'web', 'ui', 'cli', 'core', 'shared', 'common', 'types',
    'models', 'modules', 'packages', 'components', 'services', 'styles',
    'locales', 'i18n', 'server', 'client', 'worker', 'node_modules',
    'vendor', 'static', 'media', 'logs', 'cache', 'data', 'db',
    'migrations', 'plugins', 'themes', 'templates', 'tools', 'examples',
    'samples', 'fixtures', 'mocks', 'stubs', 'admin', 'portal',
    'desktop', 'mobile', 'backend', 'frontend',
  ]);

  const FILE_EXT_RE = /^[a-zA-Z0-9_.\-]+\.(?:js|ts|tsx|jsx|mjs|cjs|json|jsonc|md|mdx|py|rb|go|rs|java|kt|swift|c|cc|cpp|h|hpp|cs|php|vue|svelte|astro|sh|zsh|bash|bat|cmd|ps1|css|scss|less|html|htm|xml|svg|yml|yaml|toml|ini|env|lock|asar|exe|dll|so|dylib|png|jpg|jpeg|webp|gif|ico|pdf|txt|log|sql|db|sqlite|csv|proto|graphql)$/i;

  const MAX_EXACT_LEN = 1200;
  const MAX_PATTERN_LEN = 260;
  const MAX_CACHE_SIZE = 4096;
  const FRAME_BUDGET_MS = 4;

  const safe = (fn) => {
    try { return fn(); } catch { return undefined; }
  };
  const nowMs = () => (typeof performance !== 'undefined' && performance?.now ? performance.now() : Date.now());
  const rAF = (fn) => (typeof W.requestAnimationFrame === 'function' ? W.requestAnimationFrame(fn) : W.setTimeout(fn, 16));
  const cAF = (id) => {
    if (!id) return;
    if (typeof W.cancelAnimationFrame === 'function') safe(() => W.cancelAnimationFrame(id));
    else safe(() => W.clearTimeout(id));
  };

  function looksLikeFilePathOrUrl(s) {
    if (!s) return false;
    if (/^(?:https?|wss?|file|vscode|antigravity):\/\//i.test(s)) return true;
    if (/^[a-zA-Z]:[\\/][^\r\n]+$/.test(s)) return true;
    if (/^\\\\[^\s\\]+\\[^\r\n]+$/.test(s)) return true;
    if (/\s/.test(s)) return false;
    if (/^(?:\.{1,2}|~)?\\[^\s]+$/.test(s)) return true;
    if (/^[a-zA-Z0-9_.\-@]+(?:\\[a-zA-Z0-9_.\-@]+)+\\?$/.test(s)) return true;
    if (/^(?:\.{1,2}|~)\/[a-zA-Z0-9_.\-@/]*$/.test(s)) return true;
    if (/^\/[a-zA-Z0-9_.\-@][a-zA-Z0-9_.\-@/]*$/.test(s)) return true;
    if (/^[a-zA-Z0-9_.\-@]+\/[a-zA-Z0-9_.\-@/]*$/.test(s) && !/^\d+\/\d+$/.test(s)) {
      const segs = s.replace(/\/+$/, '').split('/').filter(Boolean);
      if (s.endsWith('/') || segs.length >= 3 || /[-_.@]/.test(s) || segs.every((seg) => /^[a-z0-9_.\-]+$/.test(seg))) {
        return true;
      }
    }
    if (FILE_EXT_RE.test(s)) return true;
    return false;
  }

  const existing = W.__agTranslateChinese;
  if (
    existing &&
    existing.version === (initialConfig?.version || '1.1.0') &&
    existing.bundleHash &&
    existing.bundleHash === (initialConfig?.bundleHash || '') &&
    typeof existing.refresh === 'function'
  ) {
    existing.refresh(initialConfig);
    return existing;
  }
  safe(() => existing?.destroy?.());

  const patternsApi = G.__agTranslateChinesePatterns || W.__agTranslateChinesePatterns || null;

  let cfg = normalizeConfig(initialConfig);
  let exactMap = new Map();
  let exactLowerMap = new Map();
  let customMap = new Map();
  let scopedMaps = new Map();
  let selfHealMap = new Map();
  let dictPatterns = [];
  let lookupCache = new Map();
  let observer = null;
  let flushHandle = 0;
  let destroyed = false;
  let internalMutation = false;

  const dirtyNodes = new Set();
  const textRecords = new WeakMap(); // Text -> { orig, translated }
  const trackedTexts = new Set();    // Live tracked Text nodes for lossless restore
  const attrRecords = new Map();     // Element -> Map<attrName, { orig, translated }>

  function normalizeConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      version: String(src.version || '1.1.0'),
      bundleHash: String(src.bundleHash || ''),
      locale: String(src.locale || 'zh-CN'),
      enabled: src.enabled !== false,
      exact: src.exact && typeof src.exact === 'object' ? src.exact : {},
      scoped: src.scoped && typeof src.scoped === 'object' ? src.scoped : {},
      patterns: Array.isArray(src.patterns) ? src.patterns : [],
      selfHealMap: src.selfHealMap && typeof src.selfHealMap === 'object' ? src.selfHealMap : {},
      custom: src.custom && typeof src.custom === 'object' ? src.custom : {},
    };
  }

  function rebuildDictionaries(nextCfg) {
    exactMap = new Map();
    exactLowerMap = new Map();
    customMap = new Map();
    scopedMaps = new Map();
    selfHealMap = new Map();
    dictPatterns = [];
    lookupCache = new Map();

    for (const [k, v] of Object.entries(nextCfg.exact || {})) {
      if (typeof k !== 'string' || typeof v !== 'string') continue;
      const key = k.trim();
      if (!key || !v) continue;
      exactMap.set(key, v);
      const low = key.toLowerCase();
      if (low !== 'end' && !exactLowerMap.has(low)) exactLowerMap.set(low, v);
    }

    for (const [scope, table] of Object.entries(nextCfg.scoped || {})) {
      if (!table || typeof table !== 'object') continue;
      const m = new Map();
      for (const [k, v] of Object.entries(table)) {
        if (typeof k === 'string' && typeof v === 'string' && k.trim() && v) {
          m.set(k.trim(), v);
        }
      }
      if (m.size) scopedMaps.set(scope, m);
    }

    for (const item of nextCfg.patterns || []) {
      if (!item || typeof item.regex !== 'string' || typeof item.replacement !== 'string') continue;
      try {
        dictPatterns.push({ re: new RegExp(item.regex), rep: item.replacement });
      } catch {}
    }

    for (const [k, v] of Object.entries(nextCfg.selfHealMap || {})) {
      if (typeof k === 'string' && typeof v === 'string' && k && v) {
        selfHealMap.set(k, v);
      }
    }

    for (const [k, v] of Object.entries(nextCfg.custom || {})) {
      if (typeof k !== 'string' || typeof v !== 'string') continue;
      const key = k.trim();
      if (!key) continue;
      // Empty string in custom overrides explicitly suppresses translation for that key
      customMap.set(key, v);
    }
  }

  function isAllowedHost() {
    try {
      const href = String(W.location?.href || '');
      if (!href) return true;
      const low = href.toLowerCase();
      if (/^(?:devtools:\/\/|(?:data|chrome(?:-extension)?|edge|blob|plugin):)/.test(low)) return false;
      if (/^(?:vscode-file|app):\/\/|^about:/.test(low)) {
        const ttl = String(D?.title || '').trim();
        return !/^(?:untitled|launchpad)$/i.test(ttl) && !/\/launchpad(?:\.html)?(?:[?#]|$)/.test(low);
      }
      return true;
    } catch {
      return true;
    }
  }

  function getAttr(el, name) {
    return el && typeof el.getAttribute === 'function' ? el.getAttribute(name) : null;
  }

  function hasAttr(el, name) {
    if (!el) return false;
    if (typeof el.hasAttribute === 'function') return el.hasAttribute(name);
    return getAttr(el, name) !== null;
  }

  function isElementSkipSelf(el, forAttribute) {
    if (!el || el.nodeType !== 1) return false;
    const tag = String(el.tagName || '').toUpperCase();
    if (!forAttribute && (SKIP_TAGS.has(tag) || tag === 'INPUT')) return true;
    if (forAttribute && tag !== 'INPUT' && tag !== 'TEXTAREA' && SKIP_TAGS.has(tag)) return true;
    if (el.id && SKIP_IDS.has(el.id)) return true;
    if (!forAttribute && (el.isContentEditable === true || getAttr(el, 'contenteditable') === 'true')) return true;
    const cls = typeof el.className === 'string' ? el.className : '';
    if (cls && SKIP_CLASS_RE.test(cls)) return true;
    const testid = getAttr(el, 'data-testid');
    if (testid && SKIP_TESTIDS.has(testid)) return true;
    for (let i = 0; i < SKIP_ATTRS.length; i++) {
      if (hasAttr(el, SKIP_ATTRS[i])) return true;
    }
    return false;
  }

  function shouldSkipAncestor(node, forAttribute) {
    let cur = node && node.nodeType === 1 ? node : (node?.parentElement || node?.parentNode || null);
    let depth = 0;
    while (cur && cur.nodeType === 1 && depth < 32) {
      const checkAttr = forAttribute && cur === node;
      if (isElementSkipSelf(cur, checkAttr)) return true;
      cur = cur.parentElement || cur.parentNode || null;
      depth++;
    }
    return false;
  }

  function detectScopes(el) {
    const scopes = [];
    let cur = el && el.nodeType === 1 ? el : (el?.parentElement || el?.parentNode || null);
    let depth = 0;
    while (cur && cur.nodeType === 1 && depth < 12) {
      const role = String(getAttr(cur, 'role') || '').toLowerCase();
      if (role === 'dialog' || role === 'alertdialog') scopes.push('dialog');
      else if (role === 'menu' || role === 'menubar' || role === 'listbox') scopes.push('menu');
      else if (String(cur.tagName || '').toUpperCase() === 'NAV' || role === 'navigation') scopes.push('nav');
      cur = cur.parentElement || cur.parentNode || null;
      depth++;
    }
    return scopes;
  }

  function cacheSet(key, val) {
    if (lookupCache.size >= MAX_CACHE_SIZE) {
      const iter = lookupCache.keys();
      for (let i = 0; i < 512; i++) {
        const old = iter.next().value;
        if (old === undefined) break;
        lookupCache.delete(old);
      }
    }
    lookupCache.set(key, val);
    return val;
  }

  function lookupUnscoped(coreText) {
    if (lookupCache.has(coreText)) return lookupCache.get(coreText);

    if (selfHealMap.has(coreText)) return cacheSet(coreText, selfHealMap.get(coreText));
    if (exactMap.has(coreText)) return cacheSet(coreText, exactMap.get(coreText));

    const norm = coreText.includes('\n') || coreText.includes('  ')
      ? coreText.replace(MULTI_WS_RE, ' ').trim()
      : coreText;
    if (norm !== coreText) {
      if (customMap.has(norm)) {
        const ov = customMap.get(norm);
        return cacheSet(coreText, ov === '' ? null : ov);
      }
      if (exactMap.has(norm)) return cacheSet(coreText, exactMap.get(norm));
    }

    // Case-insensitive exact fallback (guarded against lowercase directory/path segments)
    const low = norm.toLowerCase();
    if (!(norm === low && LOWERCASE_PATH_BLOCKLIST.has(low)) && exactLowerMap.has(low)) {
      return cacheSet(coreText, exactLowerMap.get(low));
    }

    // Dynamic pattern rules (only for short/medium UI labels, never long prose)
    if (norm.length <= MAX_PATTERN_LEN) {
      if (patternsApi && typeof patternsApi.applyPatterns === 'function') {
        const dynamic = patternsApi.applyPatterns(norm);
        if (dynamic) return cacheSet(coreText, dynamic);
      }
      for (let i = 0; i < dictPatterns.length; i++) {
        const p = dictPatterns[i];
        if (p.re.test(norm)) {
          const out = norm.replace(p.re, p.rep);
          if (out && out !== norm) return cacheSet(coreText, out);
        }
      }
    }

    return cacheSet(coreText, null);
  }

  function lookupTranslation(coreText, contextEl) {
    if (!coreText || coreText.length > MAX_EXACT_LEN) return null;
    if (!ASCII_LETTER_RE.test(coreText)) {
      return selfHealMap.has(coreText) ? selfHealMap.get(coreText) : null;
    }
    if (looksLikeFilePathOrUrl(coreText)) return null;

    if (customMap.has(coreText)) {
      const override = customMap.get(coreText);
      return override === '' ? null : override;
    }

    if (scopedMaps.size && contextEl) {
      const scopes = detectScopes(contextEl);
      for (let i = 0; i < scopes.length; i++) {
        const table = scopedMaps.get(scopes[i]);
        if (table && table.has(coreText)) return table.get(coreText);
      }
    }

    return lookupUnscoped(coreText);
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3 || node.isConnected === false) return false;
    const raw = node.nodeValue;
    if (typeof raw !== 'string' || !raw) return false;

    const prev = textRecords.get(node);
    if (prev && raw === prev.translated) return false;

    if (shouldSkipAncestor(node, false)) return false;

    const m = EDGE_WS_RE.exec(raw);
    if (!m || !m[2]) return false;
    const lead = m[1];
    const core = m[2];
    const trail = m[3];

    const translatedCore = lookupTranslation(core, node.parentElement || node.parentNode);
    if (!translatedCore || translatedCore === core) {
      if (prev) {
        textRecords.delete(node);
        trackedTexts.delete(node);
      }
      return false;
    }

    const nextValue = lead + translatedCore + trail;
    if (nextValue === raw) return false;

    internalMutation = true;
    try {
      node.nodeValue = nextValue;
      textRecords.set(node, { orig: raw, translated: nextValue });
      trackedTexts.add(node);
    } finally {
      internalMutation = false;
    }
    return true;
  }

  function translateElementAttributes(el) {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return false;
    if (shouldSkipAncestor(el, true)) return false;

    let changed = false;
    for (let i = 0; i < SAFE_ATTRS.length; i++) {
      const attr = SAFE_ATTRS[i];
      const raw = getAttr(el, attr);
      if (typeof raw !== 'string' || !raw) continue;

      let elMap = attrRecords.get(el);
      const prev = elMap ? elMap.get(attr) : null;
      if (prev && raw === prev.translated) continue;

      const m = EDGE_WS_RE.exec(raw);
      if (!m || !m[2]) continue;
      const translatedCore = lookupTranslation(m[2], el);
      if (!translatedCore || translatedCore === m[2]) continue;

      const nextVal = m[1] + translatedCore + m[3];
      if (nextVal === raw) continue;

      internalMutation = true;
      try {
        el.setAttribute(attr, nextVal);
        if (!elMap) {
          elMap = new Map();
          attrRecords.set(el, elMap);
        }
        elMap.set(attr, { orig: raw, translated: nextVal });
        changed = true;
      } finally {
        internalMutation = false;
      }
    }
    return changed;
  }

  function walkSubtree(rootNode, budgetDeadline) {
    if (!rootNode) return true;
    const stack = [rootNode];
    let steps = 0;
    while (stack.length) {
      if (budgetDeadline && (++steps & 31) === 0 && nowMs() >= budgetDeadline) {
        for (let i = 0; i < stack.length; i++) dirtyNodes.add(stack[i]);
        return false;
      }
      const cur = stack.pop();
      if (!cur || cur.isConnected === false) continue;

      if (cur.nodeType === 3) {
        translateTextNode(cur);
        continue;
      }
      if (cur.nodeType === 1) {
        translateElementAttributes(cur);
        if (isElementSkipSelf(cur, false)) continue;
        const kids = cur.childNodes;
        if (kids && kids.length) {
          for (let i = kids.length - 1; i >= 0; i--) {
            stack.push(kids[i]);
          }
        }
      } else if (cur.childNodes && cur.childNodes.length) {
        for (let i = cur.childNodes.length - 1; i >= 0; i--) {
          stack.push(cur.childNodes[i]);
        }
      }
    }
    return true;
  }

  function scheduleFlush() {
    if (destroyed || !cfg.enabled || flushHandle) return;
    flushHandle = rAF(() => {
      flushHandle = 0;
      flushDirty();
    });
  }

  function flushDirty() {
    if (destroyed || !cfg.enabled || !dirtyNodes.size) return;
    const deadline = nowMs() + FRAME_BUDGET_MS;
    const batch = Array.from(dirtyNodes);
    dirtyNodes.clear();

    for (let i = 0; i < batch.length; i++) {
      const node = batch[i];
      if (!walkSubtree(node, deadline)) {
        for (let j = i + 1; j < batch.length; j++) dirtyNodes.add(batch[j]);
        scheduleFlush();
        return;
      }
    }
  }

  function restoreAll() {
    let restoredNodes = 0;
    let restoredAttrs = 0;
    internalMutation = true;
    try {
      for (const node of [...trackedTexts]) {
        trackedTexts.delete(node);
        const rec = textRecords.get(node);
        textRecords.delete(node);
        if (!rec || !node || node.isConnected === false) continue;
        if (node.nodeValue === rec.translated) {
          node.nodeValue = rec.orig;
          restoredNodes++;
        }
      }
      for (const [el, map] of [...attrRecords.entries()]) {
        attrRecords.delete(el);
        if (!el || el.isConnected === false) continue;
        for (const [attr, rec] of map.entries()) {
          if (getAttr(el, attr) === rec.translated) {
            el.setAttribute(attr, rec.orig);
            restoredAttrs++;
          }
        }
      }
    } finally {
      internalMutation = false;
    }
    dirtyNodes.clear();
    return { restoredNodes, restoredAttrs };
  }

  function startObserver() {
    if (observer || destroyed || typeof W.MutationObserver !== 'function') return;
    const target = D?.body || D?.documentElement;
    if (!target) return;
    observer = new W.MutationObserver((records) => {
      if (internalMutation || destroyed || !cfg.enabled) return;
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        if (rec.type === 'characterData') {
          if (rec.target && !shouldSkipAncestor(rec.target, false)) {
            dirtyNodes.add(rec.target);
          }
        } else if (rec.type === 'attributes') {
          if (rec.target && !shouldSkipAncestor(rec.target, true)) {
            dirtyNodes.add(rec.target);
          }
        } else if (rec.type === 'childList' && rec.addedNodes && rec.addedNodes.length) {
          if (rec.target && shouldSkipAncestor(rec.target, false)) continue;
          for (let j = 0; j < rec.addedNodes.length; j++) {
            dirtyNodes.add(rec.addedNodes[j]);
          }
        }
      }
      if (dirtyNodes.size) scheduleFlush();
    });
    observer.observe(target, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: SAFE_ATTRS,
    });
  }

  function stopObserver() {
    if (observer) {
      safe(() => observer.disconnect());
      observer = null;
    }
    if (flushHandle) {
      cAF(flushHandle);
      flushHandle = 0;
    }
    dirtyNodes.clear();
  }

  function scanNow() {
    if (destroyed || !cfg.enabled || !D) return;
    const rootEl = D.body || D.documentElement;
    if (!rootEl) return;
    walkSubtree(rootEl, 0);
  }

  function dumpUntranslated(limit = 200) {
    const out = new Set();
    const rootEl = D?.body || D?.documentElement;
    if (!rootEl) return [];
    const stack = [rootEl];
    while (stack.length && out.size < limit) {
      const cur = stack.pop();
      if (!cur || cur.isConnected === false) continue;
      if (cur.nodeType === 3) {
        if (shouldSkipAncestor(cur, false)) continue;
        const text = String(cur.nodeValue || '').trim();
        if (text && text.length <= MAX_PATTERN_LEN && ASCII_LETTER_RE.test(text) && !looksLikeFilePathOrUrl(text)) {
          const rec = textRecords.get(cur);
          if (!rec && !lookupTranslation(text, cur.parentElement || cur.parentNode)) {
            out.add(text);
          }
        }
      } else if (cur.nodeType === 1) {
        if (isElementSkipSelf(cur, false)) continue;
        const kids = cur.childNodes;
        if (kids && kids.length) {
          for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
        }
      }
    }
    return [...out].sort();
  }

  function refresh(nextRaw) {
    if (destroyed) return;
    restoreAll();
    cfg = normalizeConfig({ ...cfg, ...(nextRaw || {}) });
    rebuildDictionaries(cfg);
    if (cfg.enabled) {
      scanNow();
      startObserver();
      safe(() => D?.documentElement?.setAttribute?.('data-ag-translate-chinese', cfg.locale));
    } else {
      stopObserver();
      safe(() => D?.documentElement?.removeAttribute?.('data-ag-translate-chinese'));
    }
  }

  function destroy() {
    if (destroyed) return { ok: true, restoredNodes: 0, restoredAttrs: 0 };
    destroyed = true;
    stopObserver();
    const stats = restoreAll();
    safe(() => D?.documentElement?.removeAttribute?.('data-ag-translate-chinese'));
    if (W.__agTranslateChinese === api) safe(() => delete W.__agTranslateChinese);
    if (G.__agTranslateChinese === api) safe(() => delete G.__agTranslateChinese);
    return { ok: true, ...stats };
  }

  const api = {
    version: cfg.version,
    bundleHash: cfg.bundleHash,
    getConfig: () => ({ version: cfg.version, locale: cfg.locale, enabled: cfg.enabled }),
    getStats: () => ({
      trackedTexts: trackedTexts.size,
      trackedAttrElements: attrRecords.size,
      exactEntries: exactMap.size,
      patternEntries: dictPatterns.length,
    }),
    scanNow,
    refresh,
    restoreAll,
    dumpUntranslated,
    destroy,
  };

  if (!isAllowedHost()) {
    return { status: 'skipped-non-host', version: cfg.version };
  }

  rebuildDictionaries(cfg);
  W.__agTranslateChinese = G.__agTranslateChinese = api;

  if (cfg.enabled) {
    scanNow();
    startObserver();
    safe(() => D?.documentElement?.setAttribute?.('data-ag-translate-chinese', cfg.locale));
  }

  return api;
});
