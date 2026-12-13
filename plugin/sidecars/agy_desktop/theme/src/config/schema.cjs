// Modified 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Feature #1-only declarative configuration schema (Visual Theme & Motion System)
'use strict';

const STYLE_ID = 'ag-prism-css';
const LEGACY_STYLE_ID = 'ag-claude-style-css';
const SETTING_BINDING = '__agPrismSetting';

const CANONICAL_LANG_VALUES = Object.freeze(['auto', 'zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'tr', 'vi', 'pt-BR']);
const ON_OFF_VALUES = Object.freeze(['on', 'off']);

const CONFIG_SCHEMA = Object.freeze({
  language: Object.freeze({ type: 'enum', values: CANONICAL_LANG_VALUES, default: 'auto', aliasPair: 'lang', aliasKind: 'string' }),
  lang: Object.freeze({ type: 'enum', values: CANONICAL_LANG_VALUES, default: 'auto', aliasOf: 'language' }),
  palette: Object.freeze({ type: 'enum', values: Object.freeze(['host', 'obsidian', 'warm', 'claude']), default: 'obsidian', legacyMap: Object.freeze({ claude: 'warm' }) }),
  themeOverride: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'dark', 'light']), default: 'auto' }),
  lightPreset: Object.freeze({ type: 'enum', values: Object.freeze(['crystal', 'alabaster']), default: 'crystal' }),
  darkAuraStyle: Object.freeze({ type: 'enum', values: Object.freeze(['prism', 'neon']), default: 'prism' }),
  darkAura: Object.freeze({ type: 'enum', values: Object.freeze(['subtle', 'balanced', 'vivid']), default: 'subtle' }),
  accentTone: Object.freeze({ type: 'enum', values: Object.freeze(['follow', 'cobalt', 'iris', 'amber', 'mono']), default: 'follow' }),
  cornerStyle: Object.freeze({ type: 'enum', values: Object.freeze(['sharp', 'balanced', 'soft']), default: 'balanced' }),
  logoInk: Object.freeze({ type: 'enum', values: Object.freeze(['accent', 'foreground']), default: 'accent' }),
  ambientIntensity: Object.freeze({ type: 'enum', values: Object.freeze(['0', '35', '70', '100']), default: '100' }),
  motionLevel: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'standard', 'ultra']), default: 'ultra' }),
  performanceMode: Object.freeze({ type: 'enum', values: Object.freeze(['balanced', 'performance', 'quality', 'auto', 'eco']), default: 'balanced', legacyMap: Object.freeze({ auto: 'balanced', eco: 'performance' }) }),
  targetFps: Object.freeze({ type: 'enum', values: Object.freeze(['60', '120', '180', 'native']), default: '180' }),
  ignoreReducedMotion: Object.freeze({ type: 'boolean', default: false, stringBoolMode: 'strictOn' }),
  batterySaver: Object.freeze({ type: 'enum', values: ON_OFF_VALUES, default: 'off', coerceBoolToOnOff: true }),
  homeLayout: Object.freeze({ type: 'enum', values: Object.freeze(['classic', 'off']), default: 'classic', aliasPair: 'homeMode', aliasKind: 'string' }),
  homeMode: Object.freeze({ type: 'enum', values: Object.freeze(['classic', 'off']), default: 'classic', aliasOf: 'homeLayout' }),
  homeRipple: Object.freeze({ type: 'boolean', default: true, aliasPair: 'ripple', aliasKind: 'boolOnOff' }),
  ripple: Object.freeze({ type: 'enum', values: ON_OFF_VALUES, default: 'on', aliasOf: 'homeRipple' }),
  homeGlow: Object.freeze({ type: 'boolean', default: true, stringBoolMode: 'notOff' }),
  convRipple: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'medium', 'full']), default: 'off' }),
  composerRestyle: Object.freeze({ type: 'boolean', default: true, aliasPair: 'composer', aliasKind: 'boolOnOff' }),
  composer: Object.freeze({ type: 'enum', values: ON_OFF_VALUES, default: 'on', aliasOf: 'composerRestyle' }),
  placeholderStyle: Object.freeze({ type: 'enum', values: Object.freeze(['studio', 'host']), default: 'studio', aliasPair: 'promptStyle', aliasKind: 'string' }),
  promptStyle: Object.freeze({ type: 'enum', values: Object.freeze(['studio', 'host']), default: 'studio', aliasOf: 'placeholderStyle' }),
  sidebarRestyle: Object.freeze({ type: 'boolean', default: true, aliasPair: 'sidebar', aliasKind: 'boolOnOff' }),
  sidebar: Object.freeze({ type: 'enum', values: ON_OFF_VALUES, default: 'on', aliasOf: 'sidebarRestyle' }),
  sidebarCompact: Object.freeze({ type: 'boolean', default: false, stringBoolMode: 'strictOn' }),
  smoothCaret: Object.freeze({ type: 'boolean', default: true, stringBoolMode: 'notOff' }),
  scrollBottomMotion: Object.freeze({ type: 'enum', values: Object.freeze(['smooth', 'instant']), default: 'smooth' }),
  chatFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'system-sans', 'noto-sans', 'inter', 'harmony', 'custom']), default: 'default' }),
  chatFontCustom: Object.freeze({ type: 'string', default: '', maxLength: 160 }),
  uiFontSize: Object.freeze({ type: 'enum', values: Object.freeze(['default', '12px', '14px', '16px']), default: 'default' }),
  codeFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'jetbrains', 'cascadia', 'sfmono', 'custom']), default: 'default' }),
  codeFontCustom: Object.freeze({ type: 'string', default: '', maxLength: 160 }),
  codeLigatures: Object.freeze({ type: 'boolean', default: false, stringBoolMode: 'strictOn' }),
  pollIntervalMs: Object.freeze({ type: 'integer', default: 2500, min: 500, max: 60000, inValidators: false }),
});

const DEFAULT_CONFIG = {};
const VALIDATORS = {};
const STRING_ALIAS_PAIRS = [];
const BOOL_ON_OFF_ALIAS_PAIRS = [];
const STRING_BOOL_COERCIONS = [];
const BOOL_TO_ON_OFF_KEYS = [];
const LEGACY_VALUE_MAPS = [];

for (const [key, spec] of Object.entries(CONFIG_SCHEMA)) {
  DEFAULT_CONFIG[key] = spec.default;
  if (spec.inValidators !== false) {
    if (spec.type === 'boolean') VALIDATORS[key] = 'boolean';
    else if (spec.type === 'enum' && Array.isArray(spec.values)) VALIDATORS[key] = [...spec.values];
    else if (spec.type === 'string') VALIDATORS[key] = 'string';
  }
  if (spec.aliasPair && spec.aliasKind === 'string') STRING_ALIAS_PAIRS.push([key, spec.aliasPair]);
  else if (spec.aliasPair && spec.aliasKind === 'boolOnOff') BOOL_ON_OFF_ALIAS_PAIRS.push([key, spec.aliasPair]);
  if (spec.stringBoolMode) STRING_BOOL_COERCIONS.push([key, spec.stringBoolMode]);
  if (spec.coerceBoolToOnOff) BOOL_TO_ON_OFF_KEYS.push(key);
  if (spec.legacyMap) LEGACY_VALUE_MAPS.push([key, spec.legacyMap]);
}

function validateConfigEntry(key, value) {
  if (!Object.prototype.hasOwnProperty.call(CONFIG_SCHEMA, key)) return false;
  const spec = CONFIG_SCHEMA[key];
  if (spec.type === 'integer') return typeof value === 'number' && Number.isInteger(value) && value >= spec.min && value <= spec.max;
  if (spec.type === 'boolean') return typeof value === 'boolean' || value === 'on' || value === 'off';
  if (spec.type === 'enum' && Array.isArray(spec.values)) return typeof value === 'string' && spec.values.includes(value);
  if (spec.type === 'string') return typeof value === 'string' && value.length <= (spec.maxLength || 160) && !/[\0\r\n]/.test(value);
  return false;
}

function reconcileConfigAliases(raw) {
  const out = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {};
  const has = (k) => Object.prototype.hasOwnProperty.call(out, k);

  for (const [primary, alias] of STRING_ALIAS_PAIRS) {
    if (has(primary)) out[alias] = out[primary];
    else if (has(alias)) out[primary] = out[alias];
  }

  const isFalseLike = (v) => v === false || (typeof v === 'string' && /^(?:off|false)$/i.test(v.trim()));
  for (const [boolKey, onOffKey] of BOOL_ON_OFF_ALIAS_PAIRS) {
    if (has(boolKey)) {
      const on = !isFalseLike(out[boolKey]);
      out[boolKey] = on;
      out[onOffKey] = on ? 'on' : 'off';
    } else if (has(onOffKey)) {
      const on = !isFalseLike(out[onOffKey]);
      out[boolKey] = on;
      out[onOffKey] = on ? 'on' : 'off';
    }
  }

  if (has('convRipple')) {
    const rawCr = out.convRipple;
    if (rawCr === true) out.convRipple = 'medium';
    else if (rawCr === false) out.convRipple = 'off';
    else if (typeof rawCr === 'string') {
      const low = rawCr.trim().toLowerCase();
      if (low === 'true' || low === 'on') out.convRipple = 'medium';
      else if (low === 'false' || low === 'off') out.convRipple = 'off';
      else if (low === 'subtle' || low === 'medium' || low === 'full') out.convRipple = low;
    }
  }

  for (const [key, mode] of STRING_BOOL_COERCIONS) {
    if (has(key) && typeof out[key] === 'string') {
      out[key] = mode === 'strictOn' ? out[key] === 'on' || out[key] === 'true' : out[key] !== 'off' && out[key] !== 'false';
    }
  }
  for (const key of BOOL_TO_ON_OFF_KEYS) {
    if (has(key) && typeof out[key] === 'boolean') out[key] = out[key] ? 'on' : 'off';
  }
  for (const [key, map] of LEGACY_VALUE_MAPS) {
    if (has(key) && typeof out[key] === 'string' && Object.prototype.hasOwnProperty.call(map, out[key])) {
      out[key] = map[out[key]];
    }
  }

  // Filter unknown keys cleanly so stale/stripped keys never leak
  const clean = {};
  for (const key of Object.keys(CONFIG_SCHEMA)) {
    if (has(key) && validateConfigEntry(key, out[key])) {
      clean[key] = out[key];
    }
  }
  return clean;
}

module.exports = {
  STYLE_ID,
  LEGACY_STYLE_ID,
  SETTING_BINDING,
  CONFIG_SCHEMA,
  DEFAULT_CONFIG: Object.freeze({ ...DEFAULT_CONFIG }),
  VALIDATORS: Object.freeze({ ...VALIDATORS }),
  validateConfigEntry,
  reconcileConfigAliases,
};
