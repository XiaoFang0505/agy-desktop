// Modified 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Clean Visual Theme & Motion System Runtime Orchestrator
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.__agCsUiMain = factory;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (initialConfig) {
  'use strict';

  const VERSION = initialConfig?.version || '1.0.0';
  const CODE_HASH = initialConfig?.codeHash || '';
  const D = document, W = window, GT = globalThis, ST = setTimeout, CT = clearTimeout;
  const O = Object, AF = Array.from, isA = Array.isArray, M = Math, mx = M.max, rd = M.round, SJ = JSON.stringify;
  const LS = typeof localStorage !== 'undefined' ? localStorage : null;
  const cT = (t) => { if (t) CT(t); return 0; };
  const pNow = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
  const isFn = (v) => typeof v === 'function', isS = (v) => typeof v === 'string', isO = (v) => !!(v && typeof v === 'object');
  const rAF = (f) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : 0);
  const cAF = (id) => { if (id && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id); return 0; };
  const safe = (fn) => { try { return fn?.(); } catch {} };
  const spB = (s, d = '|') => s.split(d);

  const existingRuntime = W.__agPrism || W.__agClaudeStyle;
  if (existingRuntime && existingRuntime.version === VERSION && (!CODE_HASH || existingRuntime.codeHash === CODE_HASH)) {
    existingRuntime.refreshConfig(initialConfig);
    return;
  }
  while (GT.__agCsCleanups?.length) safe(() => GT.__agCsCleanups.pop()?.());
  safe(() => { W.__agPrism?.destroy?.(); delete W.__agPrism; delete W.__agClaudeStyle; });

  const gMod = (k) => GT[k] || W[k] || null;
  const getDomBus = () => gMod('__agDomBus') || gMod('__agPrismDomBus');
  const rippleCore = gMod('__agCsRippleCore');
  const i18nCore = gMod('__agCsI18nCore');
  const motionEngine = gMod('__agMotionEngine');
  const animatedIcons = gMod('__agAnimatedIcons');
  const convAuraMod = gMod('__agPrismConvAura');
  const smoothCaretMod = gMod('__agPrismSmoothCaret');
  const homeRippleMod = gMod('__agPrismHomeRippleHost');
  const modelGlyphMod = gMod('__agPrismModelGlyphCrystal');
  const streamChoreoMod = gMod('__agPrismStreamChoreography');
  const prismRimMod = gMod('__agPrismRimCanvas');
  const iframeSyncMod = gMod('__agPrismIframeThemeSync');
  const themeToggleMod = gMod('__agPrismThemeToggle');
  const drawerMod = gMod('__agPrismAppearanceDrawer');

  const K_PR = 'ag-prism-theme:config';
  const BLUR_ATTR = 'data-ag-cs-win-blur';
  const RESIZE_ATTR = 'data-ag-cs-resizing';
  const RZ_A = 'data-ag-cs-rz';
  const A_PB = 'data-ag-cs-prism-box';
  const A_PM = 'data-ag-cs-prism-mirror';
  const A_IC = 'data-ag-cs-icon-injected';
  const K_CID = 'data-cascade-id';
  const MOTION_OFF_STYLE_ID = 'ag-prism-motion-off-css';

  const _ts = (s) => `[data-testid="${s}"]`;
  const S_CV = _ts('conversation-view');
  const S_IB = _ts('agent-input-box');
  const S_SBR = _ts('conversation-row-sidebar');
  const S_CC = '.surface-composer-card';
  const S_IBCC = `${S_IB} ${S_CC}`;
  const S_CE = '[contenteditable="true"]';
  const S_HM = '.agy-home';
  const S_OVL = '.agy-overlay';
  const S_DLG = '[role="dialog"]';
  const S_SUB = `${_ts('subagent-tab-conversation')},${_ts('side-question-tab-conversation')}`;
  const S_VP = _ts('autoscroll-viewport');
  const S_WF = _ts('worked-for-collapsible');
  const S_TH = _ts('thinking-collapsible-trigger');
  const S_CF = _ts('changed-files-card-header');

  const de = () => D.documentElement;
  const byId = (id) => D.getElementById?.(id) || null;
  const mkEl = (t) => D.createElement?.(t) || null;
  const lcw = (s) => String(s || '').toLowerCase();
  const hasFoc = () => !isFn(D.hasFocus) || D.hasFocus();
  const isDis = (e) => !e || e.isConnected === false;
  const ga = (e, k) => e?.getAttribute?.(k);
  const sa = (e, k, v = '') => e?.setAttribute?.(k, String(v));
  const sas = (e, a) => { for (const [k, v] of a) sa(e, k, v); };
  const ha = (e, k) => !!(e?.hasAttribute?.(k));
  const ra = (e, k) => e?.removeAttribute?.(k);
  const qs = (e, s) => e?.querySelector?.(s) || null;
  const qa = (e, s) => e?.querySelectorAll?.(s) || [];
  const qsD = (s) => qs(D, s);
  const qaD = (s) => qa(D, s);
  const cl = (e, s) => e?.closest?.(s) || null;
  const qaE = (r, s, f) => { for (const e of qa(r, s)) f(e); };
  const sp = (e, k, v, p) => e?.style?.setProperty?.(k, v, p);
  const rp = (e, k) => e?.style?.removeProperty?.(k);
  const gp = (e, p) => e?.style?.getPropertyValue?.(p) || e?.style?.[p] || '';
  const clHas = (e, c) => !!(e?.classList?.contains?.(c));
  const tidOf = (e) => String(ga(e, 'data-testid') || '');
  const tagU = (e) => String(e?.tagName || '').toUpperCase();
  const isElementLike = (n) => !!(n && (n.nodeType === 1 || (n.nodeType === undefined && isS(n.tagName))));
  const rmAll = (s) => qaE(D, s, (e) => e.remove());
  const raAll = (a, s = `[${a}]`) => qaE(D, s, (e) => ra(e, a));
  const setAttrIfChanged = (el, name, val) => { if (el && ga(el, name) !== String(val)) sa(el, name, val); };
  const tA = (e, k, on, v = '1') => { if (e) { if (on) setAttrIfChanged(e, k, v); else if (ha(e, k)) ra(e, k); } };
  const evOp = (t, add, ls) => { if (!t) return; for (const [e, f, o] of ls) safe(() => (add ? t.addEventListener(e, f, o) : t.removeEventListener(e, f, o))); };
  const pj = (raw) => { if (!raw || !isS(raw)) return null; try { const p = JSON.parse(raw); return isO(p) && !isA(p) ? p : null; } catch { return null; } };

  const DEFAULTS = Object.freeze({
    language: 'auto',
    palette: 'obsidian',
    themeOverride: 'auto',
    lightPreset: 'crystal',
    darkAuraStyle: 'prism',
    darkAura: 'subtle',
    accentTone: 'follow',
    cornerStyle: 'balanced',
    logoInk: 'accent',
    ambientIntensity: '100',
    motionLevel: 'ultra',
    performanceMode: 'balanced',
    targetFps: '180',
    ignoreReducedMotion: false,
    batterySaver: 'off',
    homeLayout: 'classic',
    homeRipple: true,
    homeGlow: true,
    convRipple: 'off',
    composerRestyle: true,
    placeholderStyle: 'studio',
    sidebarRestyle: true,
    sidebarCompact: false,
    smoothCaret: true,
    scrollBottomMotion: 'smooth',
    chatFont: 'default',
    chatFontCustom: '',
    uiFontSize: 'default',
    codeFont: 'default',
    codeFontCustom: '',
    codeLigatures: false,
    pollIntervalMs: 2500,
  });

  const pickOf = (v, vals, fb) => (vals.includes(v) ? v : fb);
  const normPerfMode = (v) => (v === 'eco' || v === 'performance' ? 'performance' : v === 'quality' ? 'quality' : 'balanced');
  const normConvRipple = (v) => (v === true || v === 'true' || v === 'on' ? 'medium' : pickOf(v, ['subtle', 'medium', 'full'], 'off'));
  const normCfg = (raw) => {
    const out = { ...DEFAULTS, ...(raw || {}) };
    if (out.palette === 'claude') out.palette = 'warm';
    out.palette = pickOf(out.palette, ['host', 'obsidian', 'warm'], 'obsidian');
    out.themeOverride = pickOf(out.themeOverride, ['auto', 'dark', 'light'], 'auto');
    out.lightPreset = out.lightPreset === 'alabaster' ? 'alabaster' : 'crystal';
    out.darkAuraStyle = out.darkAuraStyle === 'neon' ? 'neon' : 'prism';
    out.darkAura = pickOf(out.darkAura, ['subtle', 'balanced', 'vivid'], 'subtle');
    out.accentTone = pickOf(out.accentTone, ['follow', 'cobalt', 'iris', 'amber', 'mono'], 'follow');
    out.cornerStyle = pickOf(out.cornerStyle, ['sharp', 'balanced', 'soft'], 'balanced');
    out.logoInk = out.logoInk === 'foreground' ? 'foreground' : 'accent';
    out.ambientIntensity = pickOf(String(out.ambientIntensity ?? '100'), ['0', '35', '70', '100'], '100');
    out.motionLevel = pickOf(out.motionLevel, ['off', 'subtle', 'standard', 'ultra'], 'ultra');
    out.performanceMode = normPerfMode(out.performanceMode);
    out.targetFps = pickOf(String(out.targetFps ?? '180'), ['60', '120', '180', 'native'], '180');
    out.ignoreReducedMotion = out.ignoreReducedMotion === true || out.ignoreReducedMotion === 'on';
    out.batterySaver = out.batterySaver === 'on' || out.batterySaver === true ? 'on' : 'off';
    out.homeLayout = out.homeMode = out.homeLayout === 'off' || out.homeMode === 'off' ? 'off' : 'classic';
    const hr = out.homeRipple !== undefined ? out.homeRipple : out.ripple;
    out.homeRipple = hr !== false && hr !== 'off';
    out.ripple = out.homeRipple ? 'on' : 'off';
    out.homeGlow = out.homeGlow !== false && out.homeGlow !== 'off';
    out.convRipple = normConvRipple(out.convRipple);
    const cr = out.composerRestyle !== undefined ? out.composerRestyle : out.composer;
    out.composerRestyle = cr !== false && cr !== 'off';
    out.composer = out.composerRestyle ? 'on' : 'off';
    out.placeholderStyle = out.promptStyle = (out.placeholderStyle ?? out.promptStyle) === 'host' ? 'host' : 'studio';
    const sr = out.sidebarRestyle !== undefined ? out.sidebarRestyle : out.sidebar;
    out.sidebarRestyle = sr !== false && sr !== 'off';
    out.sidebar = out.sidebarRestyle ? 'on' : 'off';
    out.sidebarCompact = out.sidebarCompact === true || out.sidebarCompact === 'on';
    out.smoothCaret = out.smoothCaret !== false && out.smoothCaret !== 'off';
    out.scrollBottomMotion = out.scrollBottomMotion === 'instant' ? 'instant' : 'smooth';
    out.chatFont = pickOf(out.chatFont, ['default', 'system-sans', 'noto-sans', 'inter', 'harmony', 'custom'], 'default');
    out.chatFontCustom = isS(out.chatFontCustom) ? out.chatFontCustom.replace(/[\0\r\n]/g, '').slice(0, 160) : '';
    out.uiFontSize = pickOf(out.uiFontSize, ['default', '12px', '14px', '16px'], 'default');
    out.codeFont = pickOf(out.codeFont, ['default', 'jetbrains', 'cascadia', 'sfmono', 'custom'], 'default');
    out.codeFontCustom = isS(out.codeFontCustom) ? out.codeFontCustom.replace(/[\0\r\n]/g, '').slice(0, 160) : '';
    out.codeLigatures = out.codeLigatures === true || out.codeLigatures === 'on';
    const rawLang = isS(out.language) && out.language !== 'auto' ? out.language : (isS(out.lang) && out.lang !== 'auto' ? out.lang : 'auto');
    out.language = out.lang = rawLang;
    return out;
  };

  const stripMeta = (obj) => {
    const { binding, codeHash, version, __fromFile, ...clean } = obj || {};
    return clean;
  };

  const readStoredCfg = () => safe(() => pj(LS?.getItem?.(K_PR))) || {};
  const writeStoredCfg = (obj) => safe(() => LS?.setItem?.(K_PR, SJ(stripMeta(obj))));

  let baseCfg = stripMeta(initialConfig || {});
  const bindingName = initialConfig?.binding || '__agPrismSetting';
  let cfg = normCfg(initialConfig?.__fromFile ? { ...readStoredCfg(), ...baseCfg } : { ...baseCfg, ...readStoredCfg() });
  if (initialConfig?.__fromFile) writeStoredCfg(cfg);

  let destroyed = false;
  let internalDomMutating = false;
  let lcStarted = false;
  let lastRootSig = '';
  let lastThemeKey = '';
  let lastAppliedMotion = '';
  let lastMetricsKey = '';
  let latestPrimaryModelInfo = null;
  let latestPaneModelMap = new Map();
  const perfStats = { lastSyncMs: 0, syncCount: 0 };

  const emitWirePatch = (patch) => {
    safe(() => {
      const fn = W[bindingName];
      if (isFn(fn)) fn(SJ({ action: 'patch-batch', entries: stripMeta(patch) }));
    });
  };

  const getLang = () => {
    const raw = cfg.language && cfg.language !== 'auto'
      ? cfg.language
      : (typeof navigator !== 'undefined' && (navigator.language || navigator.languages?.[0])) || 'en';
    return isFn(i18nCore?.normalizeLanguage) ? i18nCore.normalizeLanguage(raw, 'en') : String(raw || 'en');
  };
  const isZh = () => { const l = getLang(); return l === 'zh-CN' || l === 'zh-TW'; };
  const getEffPal = () => pickOf(cfg.palette, ['obsidian', 'warm', 'host'], 'obsidian');
  const getLightPreset = () => (cfg.lightPreset === 'alabaster' ? 'alabaster' : 'crystal');
  const getBaseMotLvl = () => pickOf(cfg.motionLevel, ['off', 'subtle', 'standard', 'ultra'], 'ultra');

  let batteryPowerCtl = null;
  const isBatterySaverOn = () => cfg.batterySaver === 'on' || cfg.batterySaver === true;
  const isBatterySavingActive = () => Boolean(!destroyed && isBatterySaverOn() && batteryPowerCtl?.isSaving?.());
  const getMotLvl = () => (isBatterySavingActive() ? 'off' : getBaseMotLvl());
  const curPm = () => normPerfMode(cfg.performanceMode);
  const effPm = () => (isBatterySavingActive() ? 'performance' : curPm());
  const getTargetFps = () => cfg.targetFps || (curPm() === 'performance' ? '180' : 'native');
  const getMinFrameGapMs = () => {
    const userGap = ({ native: 0, 60: 15.2, 120: 7.5 })[getTargetFps()] ?? 4.8;
    const capGap = Number(gMod('__agPrismPerfCaps')?.()?.minFrameGapMs || 0);
    return capGap > userGap ? capGap : userGap;
  };
  const getAccentTone = () => cfg.accentTone || 'follow';
  const getCornerStyle = () => cfg.cornerStyle || 'balanced';
  const getAmbientFloat = () => Number(cfg.ambientIntensity || '100') / 100;
  const isCompOn = () => cfg.composerRestyle !== false;
  const isCaretOn = () => cfg.smoothCaret !== false;

  const csOf = (el) => { try { return el ? W.getComputedStyle?.(el) || null : null; } catch { return null; } };
  const isDarkTheme = () => {
    const ov = cfg.themeOverride || 'auto';
    if (ov !== 'auto') return ov === 'dark';
    const es = [D.body, de()];
    const hasC = (s) => es.some((e) => spB(s).some((c) => clHas(e, c)));
    if (hasC('theme-light|light-theme|light')) return false;
    if (hasC('theme-dark|dark-theme|dark')) return true;
    const ss = es.map(csOf);
    let cs = '';
    for (let i = 0; i < 2; i++) cs += ' ' + lcw(es[i]?.style?.colorScheme || gp(es[i], 'color-scheme') || ss[i]?.getPropertyValue?.('color-scheme'));
    if (cs.includes('light') !== cs.includes('dark')) return cs.includes('dark');
    const mm = (t) => safe(() => W.matchMedia?.(`(prefers-color-scheme: ${t})`))?.matches;
    const md = mm('dark');
    if (mm('light') === true && md !== true) return false;
    for (const st of ss) {
      const m = String(st?.backgroundColor || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (m && (m[4] === undefined || +m[4] > 0.05)) return 0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3] < 140;
    }
    return md ?? true;
  };

  const resolveAuraSpectrumMode = () => {
    const acc = getAccentTone(), pal = getEffPal();
    return acc !== 'follow' ? acc : pal === 'warm' || (pal === 'obsidian' && !isDarkTheme() && getLightPreset() === 'alabaster') ? 'warm' : 'default';
  };

  const motionReduced = () => {
    if (getMotLvl() === 'off' || isBatterySavingActive()) return true;
    const rmFn = gMod('__agPrismReducedMotion');
    if (isFn(rmFn)) return !!rmFn(D, W);
    if (cfg.ignoreReducedMotion || ga(de(), 'data-ag-cs-ignore-rm') === '1') return false;
    return !!safe(() => W.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  };
  const isMotionStandardOrUltra = () => !motionReduced() && ['standard', 'ultra'].includes(getMotLvl());
  const isMotionUltra = () => !motionReduced() && getMotLvl() === 'ultra';

  const canMountRealCanvas = (node) => {
    try {
      const cv = node?.ownerDocument?.createElement?.('canvas');
      return !!(cv?.dataset && isFn(cv.getContext) && cv.getContext('2d'));
    } catch { return false; }
  };

  const runGuardedMut = (fn) => {
    const prev = internalDomMutating;
    internalDomMutating = true;
    try { return fn(); } finally { internalDomMutating = prev; }
  };

  const syncEffBlurCss = (h) => h && tA(h, 'data-ag-cs-blur-p', effPm() === 'performance' && ha(h, BLUR_ATTR));
  const isConvRunning = (s, v) => !!(convAuraMod?.isConvRunning?.(s, v));

  const baseCtlOpts = {
    isDestroyed: () => destroyed,
    isDarkTheme,
    motionReduced,
    getMinFrameGapMs,
    canMountRealCanvas,
    setAttrIfChanged,
    runGuardedMut,
  };
  const mkCtl = (fn, opts, fb) => (isFn(fn) ? fn({ ...baseCtlOpts, ...opts }) : fb);

  const rippleCtl = mkCtl(homeRippleMod?.createHomeRippleController, {
    rippleCore,
    isAllowed: () => cfg.homeRipple !== false && cfg.homeLayout !== 'off',
    isGlowAllowed: () => cfg.homeGlow !== false && cfg.homeLayout !== 'off',
    isConvAllowed: () => cfg.convRipple !== 'off',
    getConvLevel: () => cfg.convRipple,
    isConvRunning,
    getAmbientIntensity: getAmbientFloat,
    getAccentTone,
    getEffPal,
  }, {});

  const convAuraCtl = mkCtl(convAuraMod?.createConvAuraController, {
    isHomeRippleEnabled: () => getAmbientFloat() > 0,
    isMotionStandardOrUltra,
    getAmbientIntensity: getAmbientFloat,
    getSpectrumMode: resolveAuraSpectrumMode,
    isWindowFocused: () => hasFoc(),
    extPane: true,
    rippleCore,
  }, { advancePhase: () => 'off' });

  let prismRimCtl = null;
  const modelGlyphCtl = mkCtl(modelGlyphMod?.createModelGlyphCrystalController, {
    animatedIcons,
    isComposerRestyleEnabled: isCompOn,
    isZh,
    getLastPointerPos: () => (prismRimCtl ? prismRimCtl.getLastPointerPos() : { x: -9999, y: -9999 }),
  }, { readButtonLabelWithoutGlyph: () => '', buildBrandMarkSvg: () => '', syncModelSelectorPanel: safe });

  prismRimCtl = mkCtl(prismRimMod?.createPrismRimCanvasController, {
    getActiveCrystalTrack: () => null,
    setCrystalPointerClient: () => {},
  }, { getLastPointerPos: () => ({ x: -9999, y: -9999 }) });

  const smoothCaretCtl = mkCtl(smoothCaretMod?.createSmoothCaretController, { isEnabled: isCaretOn }, {});

  const cloneSvg = (k, s) => modelGlyphCtl.cloneCachedSvgElement?.(k, s);
  const hostIcons = mkCtl(animatedIcons?.createHostIconController, {
    doc: D,
    win: W,
    getAnimatedIcons: () => gMod('__agAnimatedIcons'),
    isMotionStandardOrUltra,
    perfStats,
    cloneCachedSvgElement: cloneSvg,
    enqueueDeferredIcons: (items) => scCtl.enqueueDeferredIcons?.(items),
    ignoredDialogSel: '[data-testid="ag-prism-theme-drawer"],[role="dialog"]',
    inputBoxSel: S_IB,
    composerCardSel: S_CC,
  }, {});

  const scCtl = mkCtl(streamChoreoMod?.createStreamChoreographyController, {
    motionEngine,
    isComposerRestyleEnabled: isCompOn,
    isMotionStandardOrUltra,
    isMotionUltra,
    isConvRunning,
    isThoughtIsolatedNode: () => false,
    isThoughtMutationRecord: () => false,
    isManagedThoughtPanel: () => false,
    cloneCachedSvgElement: cloneSvg,
    buildBrandMarkSvg: (b, sz, tr, m) => modelGlyphCtl.buildBrandMarkSvg(b, sz, tr, m),
    applySingleHostIcon: (btn, name, orig, sz, eq) => hostIcons.applySingle?.(btn, name, orig, sz, eq),
    rippleCtl,
    convAuraCtl,
    onComposerGeomChange: (r) => {
      safe(() => prismRimCtl.invalidateGeometry?.(r));
      safe(() => smoothCaretCtl.invalidateLayout?.());
    },
  }, {
    heroState: { wasInHome: false, wasInFormalConv: false, lastModelSig: null, lastTriggerOrigin: null, lastGroupPress: null },
    scheduleTransient: (fn, ms) => ST(fn, ms),
  });

  const iframeSyncCtl = isFn(iframeSyncMod?.createIframeThemeSyncController)
    ? iframeSyncMod.createIframeThemeSyncController({ doc: D, win: W, getConfig: () => ({ ...cfg }), isDestroyed: () => destroyed })
    : null;

  let themeToggleCtl = null;
  let drawerCtl = null;

  const applyLocalPatch = (rawPatch, persistWire = true) => {
    const clean = stripMeta(rawPatch);
    baseCfg = { ...baseCfg, ...clean };
    cfg = normCfg({ ...cfg, ...clean });
    writeStoredCfg(cfg);
    if (persistWire) emitWirePatch(clean);
    if (lcStarted && !destroyed) syncBatteryPowerGuard(true);
    applyRootAttrs(true);
    drawerCtl?.sync?.();
    scheduleSync();
  };

  if (isFn(themeToggleMod?.createThemeToggleController)) {
    themeToggleCtl = themeToggleMod.createThemeToggleController({
      W, D,
      gC: () => cfg,
      sO: (v) => { cfg.themeOverride = v; baseCfg.themeOverride = v; writeStoredCfg(cfg); },
      gL: getLang,
      isD: () => destroyed,
      mR: motionReduced,
      aR: () => { applyRootAttrs(true); drawerCtl?.sync?.(); },
      eO: (v) => emitWirePatch({ themeOverride: v }),
      oT: () => safe(() => iframeSyncCtl?.onThemeChange?.(true)),
      gM: runGuardedMut,
      sA: setAttrIfChanged,
    });
  }

  if (isFn(drawerMod?.createAppearanceDrawerController)) {
    drawerCtl = drawerMod.createAppearanceDrawerController({
      W, D,
      version: VERSION,
      getConfig: () => ({ ...cfg }),
      getDefaultConfig: () => ({ ...DEFAULTS }),
      patchConfig: (p) => applyLocalPatch(p, true),
      setThemeMode: (m) => {
        if (themeToggleCtl && typeof W.__agPrismToggleTheme === 'function') W.__agPrismToggleTheme(m);
        else applyLocalPatch({ themeOverride: m }, true);
      },
      isDarkTheme,
      getLang,
      isDestroyed: () => destroyed,
    });
  }

  const syncOwnedStyle = (id, on, css) => {
    const el = byId(id);
    if (!on) return el?.remove?.();
    if (!el && css) {
      const s = mkEl('style');
      s.id = id; sa(s, 'data-ag-owned', '1');
      s.textContent = css;
      (D.head || de())?.appendChild?.(s);
    }
  };
  const syncMotionOffStyle = (isOff) => syncOwnedStyle(MOTION_OFF_STYLE_ID, isOff, getDomBus()?.MOTION_OFF_SCOPED_CSS);
  const syncTitleBarOv = (td = false) => safe(() => gMod('__agPrismTitleBarOverlay')?.syncTitleBarOverlay?.({
    win: W, doc: D, isDark: isDarkTheme(), palette: getEffPal(), lightPreset: getLightPreset(), teardown: td,
  }));

  let batterySyncDepth = 0;
  const syncBatteryPowerGuard = (active = !destroyed) => safe(() => {
    const on = Boolean(active && isBatterySaverOn());
    const baseline = { motionLevel: getBaseMotLvl(), performanceMode: curPm() };
    batterySyncDepth += 1;
    try {
      if (batteryPowerCtl) {
        batteryPowerCtl.updateBaseline?.(baseline);
        batteryPowerCtl.setEnabled?.(on);
        return;
      }
      if (!on) return;
      const api = gMod('__agPrismBatteryPowerGuard');
      if (isFn(api?.mountBatteryPowerGuard)) {
        batteryPowerCtl = api.mountBatteryPowerGuard({
          win: W, doc: D, enabled: true, baseline,
          onStateChange: () => {
            if (destroyed || batterySyncDepth > 0) return;
            lastRootSig = ''; applyRootAttrs(true); runSync(true);
          },
        });
      }
    } finally { batterySyncDepth -= 1; }
  });

  const syncMotionSpringTokens = () => {
    const h = de();
    if (!isFn(h?.style?.setProperty) || !isFn(motionEngine?.springLinear)) return;
    safe(() => {
      const r = motionEngine.springLinear({ stiffness: 420, damping: 32, mass: 1 });
      const easing = isS(r) ? r : r?.easing;
      if (easing) {
        sp(h, '--ag-spring-sidebar-ease', easing);
        sp(h, '--ag-spring-sidebar-dur', `${rd((isO(r) && r.durationMs) || 300)}ms`);
      }
    });
  };

  const getThemeKey = () =>
    `${getEffPal()}|${getLightPreset()}|${isDarkTheme() ? 'd' : 'l'}|${cfg.themeOverride}|${getAccentTone()}|${cfg.ambientIntensity}|${cfg.darkAura}|${cfg.darkAuraStyle}|${getCornerStyle()}`;

  const CS_ATTR_KEYS = spB(
    'style|theme|theme-override|palette|light-preset|motion|perf-mode|target-fps|accent|corners|scroll-bottom|code-font|ligatures|ambient|dark-aura|dark-aura-style|home|composer|logo-ink|sidebar|sidebar-compact|lang'
  );

  function applyRootAttrs(force = false) {
    const html = de();
    if (!html) return;
    const lang = getLang(), mLv = getMotLvl(), pm = effPm(), themeOv = cfg.themeOverride || 'auto', thStr = isDarkTheme() ? 'dark' : 'light';
    const cf = cfg.codeFont || 'default', lig = cfg.codeLigatures ? '1' : '0', igRm = !!cfg.ignoreReducedMotion;
    const vals = [
      '1', thStr, themeOv, getEffPal(), getLightPreset(), mLv, pm, getTargetFps(),
      getAccentTone(), getCornerStyle(), cfg.scrollBottomMotion, cf, lig,
      String(getAmbientFloat()), cfg.darkAura, cfg.darkAuraStyle,
      cfg.homeLayout, cfg.composer, cfg.logoInk, cfg.sidebar, cfg.sidebarCompact ? 'on' : 'off', lang,
    ];
    const mtKey = [lang, cfg.chatFont, cfg.chatFontCustom, cfg.uiFontSize, cf, cfg.codeFontCustom, lig, getCornerStyle(), +isCompOn(), pm].join('|');
    const sig = [vals.join(','), mtKey, +igRm, +isBatterySavingActive(), +ha(html, BLUR_ATTR), +!!D.hidden].join('|');
    if (!force && sig === lastRootSig && ga(html, 'data-ag-cs-style') === '1') return;
    lastRootSig = sig;

    runGuardedMut(() => {
      for (let i = 0; i < CS_ATTR_KEYS.length; i++) setAttrIfChanged(html, 'data-ag-cs-' + CS_ATTR_KEYS[i], vals[i]);
      setAttrIfChanged(html, 'data-ag-prism', VERSION);
      if (D.body) { setAttrIfChanged(D.body, 'data-ag-cs-theme', thStr); setAttrIfChanged(D.body, 'data-ag-cs-theme-override', themeOv); }
      tA(html, 'data-ag-cs-cjk', isFn(i18nCore?.isCjkLanguage) ? i18nCore.isCjkLanguage(lang) : isZh());
      tA(html, 'data-ag-cs-battery-saving', isBatterySavingActive());
      tA(html, 'data-ag-cs-doc-hidden', !!D.hidden);
      syncMotionOffStyle(mLv === 'off');
      syncEffBlurCss(html);
      if (D.hidden) setAttrIfChanged(html, 'data-ag-cs-blur-p', '1');
      getDomBus()?.applyPerformanceMode?.(pm, D, W);
      const igFn = gMod('__agPrismApplyIgnoreReducedMotion');
      if (isFn(igFn)) igFn(igRm, D, W);
      else tA(html, 'data-ag-cs-ignore-rm', igRm);
      safe(() => gMod('__agPrismFontCustomizer')?.applyCustomFonts?.(cfg, D));
      safe(() => gMod('__agPrismCssMgr')?.sync?.(cfg));
      syncCaretListeners(isCaretOn());

      const rfOptics = () => {
        rippleCtl.refreshTheme?.();
        convAuraCtl.sync?.();
        convAuraCtl.refreshTheme?.();
        prismRimCtl.invalidateMetrics?.();
        prismRimCtl.markDirty?.();
      };
      const mKey = `${mLv}|${+igRm}|${pm}`;
      if (mKey !== lastAppliedMotion) {
        const had = lastAppliedMotion !== '';
        lastAppliedMotion = mKey;
        if (had) {
          safe(() => rippleCtl.sync?.());
          hostIcons.sync?.(null);
          scCtl.syncDualStreamEngine?.();
        }
        rfOptics();
      }
      const tKey = getThemeKey();
      if (tKey !== lastThemeKey) {
        lastThemeKey = tKey;
        rfOptics();
        safe(() => iframeSyncCtl?.onThemeChange?.(true));
        syncTitleBarOv(false);
      } else if (force) {
        syncTitleBarOv(false);
      }
      if (mtKey !== lastMetricsKey) {
        const had = lastMetricsKey !== '';
        lastMetricsKey = mtKey;
        if (had) {
          prismRimCtl.invalidateMetrics?.();
          prismRimCtl.markDirty?.();
          smoothCaretCtl.bumpMetricsEpoch?.();
          smoothCaretCtl.queue?.(false, true, true);
        }
      }
    });
  }

  const clrPb = (e) => { ra(e, A_PB); rp(e, '--ag-px'); rp(e, '--ag-py'); };
  const syncComposers = () => {
    const cards = AF(qaD(S_IBCC));
    const paneMap = new Map();
    let primInfo = null;
    for (const card of cards) {
      const inSub = !!cl(card, S_SUB);
      if (isCompOn()) {
        if (ga(card, A_PB) !== '1') prismRimCtl.markDirty?.();
        setAttrIfChanged(card, A_PB, '1');
      } else if (ha(card, A_PB)) {
        clrPb(card);
        prismRimCtl.invalidateMetrics?.();
      }
      const p = qs(card, 'div.relative.w-full p.pointer-events-none');
      tA(p, 'data-ag-cs-placeholder', isCompOn() && cfg.placeholderStyle === 'studio', isZh() ? '今天有什么可以帮你？' : 'How can I help you today?');
      const modelBtn = qs(card, _ts('model-selector-trigger'));
      const mInfo = modelGlyphCtl.syncModelGlyphOnButton?.(modelBtn);
      if (mInfo && !inSub) {
        if (!primInfo) primInfo = mInfo;
        const cv = cl(card, S_CV);
        if (cv) { setAttrIfChanged(cv, 'data-ag-cs-pane-camp', mInfo.brand || 'gemini'); paneMap.set(cv, mInfo); }
      }
    }
    for (const sb of qaD('.agy-scroll-bottom')) {
      if (isCompOn()) sas(sb, [[A_PB, '1'], ['data-ag-cs-prism-reflect', 'bottom']]);
      else if (ha(sb, A_PB)) { clrPb(sb); ra(sb, 'data-ag-cs-prism-reflect'); }
    }
    latestPrimaryModelInfo = primInfo;
    latestPaneModelMap = paneMap;
    scCtl.syncThinkingSparks?.(primInfo, paneMap);
    smoothCaretCtl.sync?.(false, false, false);
  };

  let offIo = null;
  const offObs = new Set();
  const OFF_S = '[data-ag-cs-row-running="1"],[data-ag-sub-running="1"],[data-testid="status-loading-spinner"]';
  const syncOffscreenIo = () => {
    if (destroyed) return;
    const cur = new Set(qaD(OFF_S));
    if (!cur.size && !offObs.size) return;
    if (cur.size && !offIo && typeof IntersectionObserver === 'function') {
      offIo = safe(() => new IntersectionObserver((es) => {
        if (!destroyed) runGuardedMut(() => {
          for (const en of es) { const e = en?.target; if (!isDis(e)) tA(e, 'data-ag-offscreen', !en.isIntersecting); }
        });
      })) || null;
    }
    for (const e of [...offObs]) if (!cur.has(e) || isDis(e)) { safe(() => offIo?.unobserve?.(e)); offObs.delete(e); if (!isDis(e)) ra(e, 'data-ag-offscreen'); }
    if (offIo) for (const e of cur) if (!offObs.has(e)) safe(() => { offIo.observe(e); offObs.add(e); });
  };

  let syncQueued = false, syncTimer = null, syncIsRaf = false;
  const cancelScheduledSync = () => {
    if (syncTimer === null) return;
    safe(() => (syncIsRaf ? cAF(syncTimer) : CT(syncTimer)));
    syncTimer = null; syncQueued = false;
  };

  function runSync(forceFull = false) {
    if (destroyed) return;
    const t0 = pNow();
    runGuardedMut(() => {
      applyRootAttrs(forceFull);
      safe(() => rippleCtl.sync?.());
      safe(() => convAuraCtl.sync?.(true));
      syncComposers();
      scCtl.syncDualStreamEngine?.();
      scCtl.syncHeroCCaustics?.();
      if (forceFull) hostIcons.sync?.(null);
      themeToggleCtl?.mount?.();
      drawerCtl?.sync?.();
      iframeSyncCtl?.sync?.(forceFull);
      prismRimCtl.markDirty?.();
      syncOffscreenIo();
    });
    perfStats.lastSyncMs = +(pNow() - t0).toFixed(3);
    perfStats.syncCount += 1;
  }

  function scheduleSync() {
    if (destroyed || syncQueued) return;
    syncQueued = true;
    const run = () => { syncTimer = null; syncQueued = false; runSync(false); };
    if (!D.hidden && (syncTimer = rAF(run))) syncIsRaf = true;
    else { syncIsRaf = false; syncTimer = ST(run, D.hidden ? 50 : 64); }
  }

  // 0fps Blur-Sleep Power Optimization
  let blurTm = 0;
  const clearWinBlur = () => safe(() => {
    blurTm = cT(blurTm);
    const h = de();
    if (ha(h, BLUR_ATTR)) {
      runGuardedMut(() => { ra(h, BLUR_ATTR); syncEffBlurCss(h); });
      safe(() => { convAuraCtl.wake?.(false); convAuraCtl.sync?.(true); });
    }
  });
  const onWinBlur = () => safe(() => {
    if (destroyed || blurTm) return;
    blurTm = ST(() => safe(() => {
      blurTm = 0;
      const h = de();
      if (!destroyed && !hasFoc() && ga(h, BLUR_ATTR) !== '1') {
        runGuardedMut(() => { sa(h, BLUR_ATTR, '1'); syncEffBlurCss(h); });
      }
    }), 1200);
  });
  const onDocVis = () => safe(() => {
    if (destroyed) return;
    const h = de();
    runGuardedMut(() => {
      tA(h, 'data-ag-cs-doc-hidden', !!D.hidden);
      if (D.hidden) setAttrIfChanged(h, 'data-ag-cs-blur-p', '1');
      else syncEffBlurCss(h);
    });
    if (!D.hidden && hasFoc()) clearWinBlur();
  });

  const onWinPointerMove = (ev) => safe(() => {
    clearWinBlur();
    if (!ha(de(), RESIZE_ATTR)) prismRimCtl.onPointerMove?.(ev);
  });
  const onWinResize = () => safe(() => {
    if (destroyed) return;
    prismRimCtl.markDirty?.();
    smoothCaretCtl.bumpMetricsEpoch?.();
    smoothCaretCtl.queue?.(false, false, true);
  });
  const onWinClick = (ev) => safe(() => {
    const t = ev?.target;
    if (destroyed || !t?.closest) return;
    const sendBtn = cl(t, `${_ts('input-send-button')},${_ts('send-button')}`);
    if (sendBtn && !sendBtn.disabled) {
      if (cl(sendBtn, S_HM)) scCtl.triggerHomeLiftoffRippleBurst?.();
      convAuraCtl.triggerStart?.(cl(sendBtn, S_CV));
    }
    const navTurn = cl(t, `${_ts('conversation-navigator-turn')},${_ts('conversation-navigator-group')}`);
    if (navTurn) scCtl.triggerHeroESonar?.(navTurn);
  });
  const onDocCaretEvent = (ev) => safe(() => {
    const type = ev?.type || '', ae = D.activeElement, tg = ev?.target;
    if (type === 'mouseup' && !cl(tg, S_IB) && !cl(ae, S_IB)) return;
    if (['scroll', 'selectionchange', 'keydown', 'keyup'].includes(type) && !cl(ae, S_IB)) return;
    smoothCaretCtl.queue?.(type === 'input' || type === 'keyup', false, type === 'focusin', type === 'scroll');
  });

  const CAP_PASSIVE = { capture: true, passive: true };
  const P_PASS = { passive: true };
  const CARET_LISTENERS = [
    ['keyup', onDocCaretEvent, true], ['mouseup', onDocCaretEvent, CAP_PASSIVE],
    ['input', onDocCaretEvent, true], ['selectionchange', onDocCaretEvent, true],
    ['focusin', onDocCaretEvent, CAP_PASSIVE], ['focusout', onDocCaretEvent, CAP_PASSIVE],
  ];
  const DOC_LISTENERS = [['visibilitychange', onDocVis, true]];
  const WIN_LISTENERS = [
    ['pointermove', onWinPointerMove, CAP_PASSIVE],
    ['resize', onWinResize, P_PASS],
    ['click', onWinClick, true],
    ['blur', onWinBlur, false],
    ['focus', clearWinBlur, false],
  ];

  let caretBound = false;
  const syncCaretListeners = (enabled) => {
    const want = !!(enabled && !destroyed && lcStarted);
    if (want === caretBound) return;
    caretBound = want;
    evOp(D, want, CARET_LISTENERS);
    if (!want && !destroyed) smoothCaretCtl.teardown?.();
  };

  let rootObs = null, motionBinding = null, pollTimer = null, coreTornDown = false;
  const onMutations = (mutations) => {
    if (destroyed || internalDomMutating || scCtl.isStreamMutating?.() || !mutations?.length) return;
    for (const m of mutations) {
      if (m.type === 'attributes' && (m.target === de() || m.target === D.body) && m.attributeName === 'class') {
        if ((ga(de(), 'data-ag-cs-theme') === 'dark') !== isDarkTheme()) applyRootAttrs(true);
      }
    }
    scheduleSync();
  };

  const teardownCore = () => {
    if (coreTornDown) return;
    coreTornDown = destroyed = true;
    cancelScheduledSync();
    clearWinBlur();
    if (pollTimer !== null) { clearInterval(pollTimer); pollTimer = null; }
    safe(() => offIo?.disconnect?.()); offIo = null; offObs.clear(); raAll('data-ag-offscreen');
    syncMotionOffStyle(false);
    scCtl.clearTransientTimers?.();
    scCtl.disconnectStreamObserver?.();
    smoothCaretCtl.teardown?.();
    prismRimCtl.cancelPendingRaf?.();
    safe(() => { rootObs?.disconnect?.(); motionBinding?.unbind?.(); });
    rootObs = motionBinding = null;
    syncCaretListeners(false);
    evOp(D, false, DOC_LISTENERS);
    evOp(W, false, WIN_LISTENERS);
    safe(() => { batteryPowerCtl?.destroy?.(); batteryPowerCtl = null; });
    safe(() => iframeSyncCtl?.destroy?.());
    safe(() => themeToggleCtl?.dispose?.());
    safe(() => drawerCtl?.destroy?.());
  };

  const _cln = GT.__agCsCleanups;
  (isA(_cln) ? _cln : (GT.__agCsCleanups = [])).push(teardownCore);

  const startLifecycle = () => {
    const root = de();
    if (destroyed || lcStarted || !root) return;
    lcStarted = true;
    const domBus = getDomBus();
    const obsOpts = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-selected', K_CID, 'aria-expanded', 'hidden'] };
    domBus?.attach?.(D, W);
    if (isFn(domBus?.subscribe)) {
      const un = domBus.subscribe('ui-runtime-root', onMutations, { doc: D, win: W, priority: 'low', ignoreEditor: true, observeOptions: obsOpts });
      rootObs = { disconnect: un };
    } else if (typeof MutationObserver === 'function') {
      const mo = new MutationObserver(onMutations);
      mo.observe(root, obsOpts);
      rootObs = mo;
    }
    evOp(D, true, DOC_LISTENERS);
    syncCaretListeners(isCaretOn());
    evOp(W, true, WIN_LISTENERS);
    motionBinding = safe(() => motionEngine?.bindMicroInteractions?.(W)) || null;
    syncMotionSpringTokens();
    if (!hasFoc()) onWinBlur();
    syncBatteryPowerGuard(true);
    runSync(true);
    pollTimer = setInterval(() => {
      if (destroyed || D.hidden) return;
      if (getThemeKey() !== lastThemeKey || !ha(de(), 'data-ag-prism')) applyRootAttrs(true);
    }, mx(30000, Number(cfg.pollIntervalMs) || 30000));
  };

  const prismRuntimeApi = {
    brand: 'Obsidian Prism Theme',
    version: VERSION,
    codeHash: CODE_HASH,
    refreshConfig(next) {
      if (isO(next)) {
        const clean = stripMeta(next);
        baseCfg = { ...baseCfg, ...clean };
        cfg = normCfg({ ...cfg, ...clean });
        writeStoredCfg(cfg);
      }
      if (!destroyed) syncBatteryPowerGuard(true);
      applyRootAttrs(true);
      runSync(true);
      return true;
    },
    sync(patch) {
      if (destroyed) return;
      if (isO(patch)) applyLocalPatch(patch, false);
      else runSync(true);
    },
    openAppearance: () => drawerCtl?.open?.(),
    toggleAppearance: () => drawerCtl?.toggle?.(),
    getState() {
      const ca = convAuraCtl.getInstance?.();
      const rm = rippleCtl.getMount?.();
      return {
        brand: 'Obsidian Prism Theme',
        version: VERSION,
        cfg: { ...cfg },
        theme: isDarkTheme() ? 'dark' : 'light',
        palette: getEffPal(),
        lightPreset: getLightPreset(),
        motionLevel: getMotLvl(),
        hasRipple: !!(rm?.canvas?.isConnected),
        hasConvAura: !!(ca?.host?.isConnected),
        hasStreamObserver: !!scCtl.hasStreamObserver?.(),
        iframeSync: iframeSyncCtl?.getDebugState?.() || null,
        perf: { ...perfStats },
      };
    },
    destroy() {
      teardownCore();
      safe(() => scCtl.flushAllStreamArtifacts?.());
      safe(() => hostIcons.restoreAll?.());
      safe(() => prismRimCtl.teardown?.());
      safe(() => rippleCtl.unmount?.());
      safe(() => convAuraCtl.unmount?.());
      qaE(D, `[${A_PB}]`, clrPb);
      safe(() => {
        getDomBus()?.dispose?.(D, W);
        for (const k of ['FontCustomizer', 'ReducedMotionGuard', 'BatteryPowerGuard']) gMod('__agPrism' + k)?.dispose?.(D, W);
      });
      syncTitleBarOv(true);
      const html = de();
      if (html) {
        for (const k of CS_ATTR_KEYS) ra(html, 'data-ag-cs-' + k);
        for (const a of ['data-ag-prism', 'data-ag-cs-cjk', 'data-ag-cs-battery-saving', 'data-ag-cs-doc-hidden', 'data-ag-cs-ignore-rm', 'data-ag-cs-blur-p', BLUR_ATTR, RESIZE_ATTR]) ra(html, a);
        rp(html, '--ag-spring-sidebar-ease');
        rp(html, '--ag-spring-sidebar-dur');
      }
      rmAll('#ag-prism-theme-toggle,#ag-prism-appearance-trigger,#ag-prism-appearance-host,#ag-prism-motion-off-css,#ag-prism-custom-fonts-style,.ag-prism-theme-toast');
      if (W.__agPrism === prismRuntimeApi) delete W.__agPrism;
      if (W.__agClaudeStyle === prismRuntimeApi) delete W.__agClaudeStyle;
    },
  };

  W.__agPrism = W.__agClaudeStyle = prismRuntimeApi;
  if (de()) startLifecycle();
  else {
    const onReady = () => {
      if (de()) {
        evOp(D, false, [['readystatechange', onReady], ['DOMContentLoaded', onReady]]);
        startLifecycle();
      }
    };
    evOp(D, true, [['readystatechange', onReady], ['DOMContentLoaded', onReady]]);
  }
});
