// Created 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Lightweight Shadow DOM Appearance & Motion Drawer (Feature #1 controls ONLY, zero clutter, GPL-3.0 attribution)
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismAppearanceDrawer = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismAppearanceDrawer = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const HOST_ID = 'ag-prism-appearance-host';
  const TRIGGER_TID = 'ag-prism-appearance-trigger';
  const DRAWER_TID = 'ag-prism-theme-drawer';

  const SCENE_PRESETS = Object.freeze({
    ultra: Object.freeze({ motionLevel: 'ultra', targetFps: '180', performanceMode: 'balanced', homeRipple: true, homeGlow: true, smoothCaret: true, ambientIntensity: '100' }),
    focus: Object.freeze({ motionLevel: 'subtle', targetFps: '120', performanceMode: 'balanced', homeRipple: false, homeGlow: false, convRipple: 'off', smoothCaret: true, ambientIntensity: '35' }),
    eco: Object.freeze({ motionLevel: 'off', targetFps: '60', performanceMode: 'performance', homeRipple: false, homeGlow: false, convRipple: 'off', smoothCaret: false, ambientIntensity: '0' }),
  });

  const I18N = Object.freeze({
    'zh-CN': Object.freeze({
      title: 'Obsidian Prism 主题',
      dialogLabel: 'Obsidian Prism 主题与动效设置',
      triggerTitle: 'Obsidian Prism 主题与动效',
      close: '关闭',
      reset: '恢复默认',
      creditsSuffix: 'agy-desktop · 基于 RMvdesi/obsidian-prism (GPL-3.0-only)',
      secGeneral: '语言',
      language: '界面语言',
      langAuto: '跟随系统',
      langZh: '简体中文',
      langEn: 'English',
      secTheme: '主题与外观',
      themeMode: '明暗模式',
      auto: '自动',
      dark: '深色',
      light: '浅色',
      darkPalette: '深色配色',
      obsidian: '黑曜石',
      warm: '暖炭灰',
      host: '跟随宿主',
      daylightPreset: '浅色预设',
      crystal: '冰晶白',
      alabaster: '暖玉白',
      accentTone: '强调色',
      follow: '跟随模型',
      cobalt: '钴蓝',
      iris: '鸢尾紫',
      amber: '琥珀金',
      mono: '单色石墨',
      cornerRadius: '圆角风格',
      sharp: '利落',
      balanced: '均衡',
      soft: '柔和',
      ambientGlow: '环境光晕',
      darkAuraStyle: '深色光晕样式',
      prism: '棱镜',
      neon: '霓虹',
      darkAuraLevel: '深色光晕强度',
      subtle: '轻柔',
      vivid: '鲜明',
      secTypo: '字体与排版',
      uiFontSize: '界面字号',
      defaultOpt: '默认',
      chatFont: '对话字体',
      systemSans: '系统无衬线',
      customOpt: '自定义…',
      customChatFont: '自定义对话字体',
      codeFont: '代码等宽字体',
      customCodeFont: '自定义代码字体',
      codeLigatures: '代码连字（Ligatures）',
      secMotion: '动效与光学质感',
      scenePreset: '快捷场景预设',
      ultra: '极致',
      focus: '专注',
      eco: '节能',
      motionTier: '动效档位',
      off: '关闭',
      standard: '标准',
      performanceMode: '性能模式',
      performance: '性能优先',
      quality: '画质优先',
      targetFps: '目标帧率',
      native: '原生',
      smoothCaret: '平滑光标',
      homeGlow: '主页地平线光晕',
      homeRipple: '主页矩阵涟漪',
      convRipple: '对话涟漪',
      medium: '适中',
      full: '完整',
      batterySaver: '电池自动省电',
      ignoreReducedMotion: '忽略系统减弱动效',
    }),
    en: Object.freeze({
      title: 'Obsidian Prism Theme',
      dialogLabel: 'Obsidian Prism Theme Settings',
      triggerTitle: 'Obsidian Prism Theme & Motion',
      close: 'Close',
      reset: 'Reset',
      creditsSuffix: 'agy-desktop · Based on RMvdesi/obsidian-prism (GPL-3.0-only)',
      secGeneral: 'Language',
      language: 'UI Language',
      langAuto: 'Auto',
      langZh: '简体中文',
      langEn: 'English',
      secTheme: 'Theme & Surfaces',
      themeMode: 'Theme Mode',
      auto: 'Auto',
      dark: 'Dark',
      light: 'Light',
      darkPalette: 'Dark Palette',
      obsidian: 'Obsidian',
      warm: 'Warm Charcoal',
      host: 'Host',
      daylightPreset: 'Daylight Preset',
      crystal: 'Crystal',
      alabaster: 'Alabaster',
      accentTone: 'Accent Tone',
      follow: 'Follow',
      cobalt: 'Cobalt',
      iris: 'Iris',
      amber: 'Amber',
      mono: 'Mono',
      cornerRadius: 'Corner Radius',
      sharp: 'Sharp',
      balanced: 'Balanced',
      soft: 'Soft',
      ambientGlow: 'Ambient Glow',
      darkAuraStyle: 'Dark Aura Style',
      prism: 'Prism',
      neon: 'Neon',
      darkAuraLevel: 'Dark Aura Level',
      subtle: 'Subtle',
      vivid: 'Vivid',
      secTypo: 'Typography',
      uiFontSize: 'UI Font Size',
      defaultOpt: 'Default',
      chatFont: 'Chat Font',
      systemSans: 'System Sans',
      customOpt: 'Custom...',
      customChatFont: 'Custom Chat Font',
      codeFont: 'Code Font',
      customCodeFont: 'Custom Code Font',
      codeLigatures: 'Code Ligatures',
      secMotion: 'Motion & Optics',
      scenePreset: 'Quick Scene Preset',
      ultra: 'Ultra',
      focus: 'Focus',
      eco: 'Eco',
      motionTier: 'Motion Tier',
      off: 'Off',
      standard: 'Standard',
      performanceMode: 'Performance Mode',
      performance: 'Performance',
      quality: 'Quality',
      targetFps: 'Target FPS',
      native: 'Native',
      smoothCaret: 'Smooth Caret',
      homeGlow: 'Home Horizon Glow',
      homeRipple: 'Home Matrix Ripple',
      convRipple: 'Conversation Ripple',
      medium: 'Medium',
      full: 'Full',
      batterySaver: 'Battery Auto-Saver',
      ignoreReducedMotion: 'Ignore OS Reduced Motion',
    }),
  });

  const DRAWER_CSS = `
:host{all:initial;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,'PingFang SC',sans-serif;color-scheme:dark}
:host([data-theme="light"]){color-scheme:light}
*{box-sizing:border-box}
.backdrop{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.32);opacity:0;pointer-events:none;transition:opacity .18s ease}
.backdrop.open{opacity:1;pointer-events:auto}
.drawer{position:fixed;top:12px;right:12px;bottom:12px;width:min(380px,calc(100vw - 24px));z-index:2147483001;display:flex;flex-direction:column;border-radius:14px;border:1px solid var(--bd);background:var(--bg);color:var(--fg);box-shadow:0 24px 60px rgba(0,0,0,.45);backdrop-filter:blur(18px) saturate(140%);transform:translateX(108%);transition:transform .24s cubic-bezier(.16,1,.3,1);overflow:hidden}
.drawer.open{transform:translateX(0)}
:host{--bg:rgba(16,17,22,.94);--card:rgba(255,255,255,.045);--bd:rgba(255,255,255,.12);--fg:#f2f2f5;--muted:#94a3b8;--acc:#669df6;--pill:rgba(255,255,255,.07);--pill-act:rgba(102,157,246,.22)}
:host([data-theme="light"]){--bg:rgba(252,253,255,.95);--card:rgba(15,23,42,.04);--bd:rgba(15,23,42,.13);--fg:#0f172a;--muted:#64748b;--acc:#2563eb;--pill:rgba(15,23,42,.06);--pill-act:rgba(37,99,235,.16)}
.hdr{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-bottom:1px solid var(--bd);gap:8px}
.hdr-title{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;letter-spacing:-.01em}
.hdr-act{display:flex;align-items:center;gap:6px}
.lang-btn{appearance:none;border:1px solid var(--bd);background:var(--pill);color:var(--fg);height:24px;padding:0 8px;border-radius:6px;cursor:pointer;font-size:11px;font-weight:600}
.lang-btn:hover{border-color:var(--acc);color:var(--acc)}
.badge{font-size:10px;font-weight:600;padding:2px 6px;border-radius:999px;background:var(--pill-act);color:var(--acc)}
.icon-btn{appearance:none;border:1px solid transparent;background:transparent;color:var(--muted);width:26px;height:26px;border-radius:7px;cursor:pointer;display:grid;place-items:center;font-size:15px;line-height:1}
.icon-btn:hover{background:var(--pill);color:var(--fg)}
.body{flex:1;overflow-y:auto;padding:12px 14px 16px;display:flex;flex-direction:column;gap:12px}
.sec{background:var(--card);border:1px solid var(--bd);border-radius:11px;padding:10px 12px;display:flex;flex-direction:column;gap:9px}
.sec-t{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.row.stack{flex-direction:column;align-items:stretch;gap:6px}
.lbl{font-size:12.5px;color:var(--fg);font-weight:450}
.seg{display:inline-flex;flex-wrap:wrap;gap:3px;padding:2.5px;border-radius:8px;background:var(--pill);border:1px solid var(--bd)}
.seg button{appearance:none;border:0;background:transparent;color:var(--muted);font-size:11.5px;font-weight:500;padding:4px 8px;border-radius:6px;cursor:pointer;transition:background .12s,color .12s}
.seg button:hover{color:var(--fg)}
.seg button[aria-pressed="true"]{background:var(--pill-act);color:var(--acc);font-weight:600}
select,input[type="text"]{background:var(--pill);color:var(--fg);border:1px solid var(--bd);border-radius:7px;padding:5px 8px;font-size:12px;outline:none}
select:focus,input[type="text"]:focus{border-color:var(--acc)}
input[type="text"]{width:100%}
.sw{position:relative;width:36px;height:20px;border-radius:999px;border:1px solid var(--bd);background:var(--pill);cursor:pointer;padding:0;flex:none;transition:background .15s}
.sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--muted);transition:transform .16s ease,background .16s}
.sw[aria-checked="true"]{background:var(--acc);border-color:var(--acc)}
.sw[aria-checked="true"]::after{transform:translateX(16px);background:#fff}
.ftr{padding:10px 14px;border-top:1px solid var(--bd);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--muted)}
.btn-rst{appearance:none;border:1px solid var(--bd);background:var(--pill);color:var(--fg);font-size:11.5px;padding:4px 10px;border-radius:7px;cursor:pointer}
.btn-rst:hover{border-color:var(--acc);color:var(--acc)}
.credits{font-size:10.5px;line-height:1.4;color:var(--muted)}
`;

  function createAppearanceDrawerController({ W, D, getConfig, getDefaultConfig, patchConfig, setThemeMode, isDarkTheme, isDestroyed, getLang, version }) {
    let host = null, shadow = null, backdrop = null, drawer = null, bodyEl = null, triggerBtn = null;
    let titleSpan = null, langBtn = null, closeBtn = null, creditsEl = null, resetBtn = null;
    let isOpen = false;
    let disposed = false;

    const getDisplayLang = () => {
      const raw = typeof getLang === 'function' ? getLang() : (getConfig?.()?.language || 'en');
      const s = String(raw || 'en').toLowerCase();
      return s === 'zh-cn' || s === 'zh-tw' || s.startsWith('zh') ? 'zh-CN' : 'en';
    };
    const getDict = () => I18N[getDisplayLang()] || I18N.en;

    const mk = (tag, attrs = {}, children = []) => {
      const el = D.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') el.textContent = v;
        else if (k === 'class') el.className = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (v !== null && v !== undefined) el.setAttribute(k, String(v));
      }
      for (const ch of children) if (ch) el.appendChild(ch);
      return el;
    };

    const ensureHost = () => {
      if (disposed || isDestroyed?.() || !D?.body) return false;
      if (host && host.isConnected) return true;
      const t = getDict();
      host = D.createElement('div');
      host.id = HOST_ID;
      host.setAttribute('data-ag-owned', '1');
      host.setAttribute('data-prism-ignore', '1');
      host.setAttribute('data-testid', DRAWER_TID);
      shadow = typeof host.attachShadow === 'function' ? host.attachShadow({ mode: 'open' }) : host;
      const st = D.createElement('style');
      st.textContent = DRAWER_CSS;
      shadow.appendChild(st);

      backdrop = mk('div', { class: 'backdrop', onclick: () => close() });
      titleSpan = mk('span', { text: t.title });
      langBtn = mk('button', {
        type: 'button',
        class: 'lang-btn',
        'data-testid': 'ag-prism-lang-quick-toggle',
        text: getDisplayLang() === 'zh-CN' ? 'EN' : '中文',
        onclick: () => {
          const nextLang = getDisplayLang() === 'zh-CN' ? 'en' : 'zh-CN';
          patchConfig({ language: nextLang, lang: nextLang });
          render();
        },
      });
      closeBtn = mk('button', { type: 'button', class: 'icon-btn', 'aria-label': t.close, text: '×', onclick: () => close() });
      const hdr = mk('div', { class: 'hdr' }, [
        mk('div', { class: 'hdr-title' }, [
          titleSpan,
          mk('span', { class: 'badge', text: 'GPL-3.0' }),
        ]),
        mk('div', { class: 'hdr-act' }, [langBtn, closeBtn]),
      ]);
      bodyEl = mk('div', { class: 'body' });
      creditsEl = mk('div', {
        class: 'credits',
        text: `v${version || '1.0.0'} · ${t.creditsSuffix}`,
      });
      resetBtn = mk('button', {
        type: 'button',
        class: 'btn-rst',
        text: t.reset,
        onclick: () => {
          const def = getDefaultConfig();
          patchConfig(def);
          render();
        },
      });
      const ftr = mk('div', { class: 'ftr' }, [creditsEl, resetBtn]);
      drawer = mk('aside', { class: 'drawer', role: 'dialog', 'aria-label': t.dialogLabel }, [hdr, bodyEl, ftr]);
      shadow.appendChild(backdrop);
      shadow.appendChild(drawer);
      D.body.appendChild(host);
      return true;
    };

    const segRow = (label, key, value, options, onChange) =>
      mk('div', { class: 'row stack', 'data-ctrl': key }, [
        mk('span', { class: 'lbl', text: label }),
        mk(
          'div',
          { class: 'seg', role: 'group', 'aria-label': label },
          options.map(([val, text]) =>
            mk('button', {
              type: 'button',
              text,
              'aria-pressed': String(value) === String(val) ? 'true' : 'false',
              onclick: () => {
                if (onChange) onChange(val);
                else patchConfig({ [key]: val });
                render();
              },
            })
          )
        ),
      ]);

    const toggleRow = (label, key, checked, onChange) =>
      mk('div', { class: 'row', 'data-ctrl': key }, [
        mk('span', { class: 'lbl', text: label }),
        mk('button', {
          type: 'button',
          class: 'sw',
          role: 'switch',
          'aria-label': label,
          'aria-checked': checked ? 'true' : 'false',
          onclick: () => {
            const next = !checked;
            if (onChange) onChange(next);
            else patchConfig({ [key]: next });
            render();
          },
        }),
      ]);

    const selectRow = (label, key, value, options) => {
      const sel = mk(
        'select',
        {
          'aria-label': label,
          onchange: (e) => {
            patchConfig({ [key]: e.target.value });
            render();
          },
        },
        options.map(([val, text]) => {
          const o = mk('option', { value: val, text });
          if (String(value) === String(val)) o.selected = true;
          return o;
        })
      );
      return mk('div', { class: 'row', 'data-ctrl': key }, [mk('span', { class: 'lbl', text: label }), sel]);
    };

    const textRow = (label, key, value, placeholder) => {
      const inp = mk('input', {
        type: 'text',
        value: String(value || ''),
        placeholder,
        maxlength: '160',
        'aria-label': label,
        onchange: (e) => patchConfig({ [key]: String(e.target.value || '').trim().slice(0, 160) }),
      });
      return mk('div', { class: 'row stack', 'data-ctrl': key }, [mk('span', { class: 'lbl', text: label }), inp]);
    };

    const syncChromeLocale = () => {
      const t = getDict();
      const disp = getDisplayLang();
      if (host) host.setAttribute('data-lang', disp);
      if (titleSpan) titleSpan.textContent = t.title;
      if (langBtn) langBtn.textContent = disp === 'zh-CN' ? 'EN' : '中文';
      if (closeBtn) closeBtn.setAttribute('aria-label', t.close);
      if (drawer) drawer.setAttribute('aria-label', t.dialogLabel);
      if (creditsEl) creditsEl.textContent = `v${version || '1.0.0'} · ${t.creditsSuffix}`;
      if (resetBtn) resetBtn.textContent = t.reset;
      if (triggerBtn) {
        triggerBtn.setAttribute('title', t.triggerTitle);
        triggerBtn.setAttribute('aria-label', t.triggerTitle);
      }
    };

    const render = () => {
      if (!ensureHost() || !bodyEl) return;
      const dark = Boolean(isDarkTheme());
      const t = getDict();
      host.setAttribute('data-theme', dark ? 'dark' : 'light');
      syncChromeLocale();
      const cfg = getConfig();
      while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);

      // 0. Language (简体中文 / English / Auto)
      const langVal = cfg.language === 'zh-CN' || cfg.language === 'en' ? cfg.language : 'auto';
      const secLang = mk('section', { class: 'sec' }, [
        mk('div', { class: 'sec-t', text: t.secGeneral }),
        segRow(
          t.language,
          'language',
          langVal,
          [['auto', t.langAuto], ['zh-CN', t.langZh], ['en', t.langEn]],
          (v) => patchConfig({ language: v, lang: v })
        ),
      ]);

      // 1. Theme & Surface
      const secTheme = mk('section', { class: 'sec' }, [
        mk('div', { class: 'sec-t', text: t.secTheme }),
        segRow(t.themeMode, 'themeOverride', cfg.themeOverride, [['auto', t.auto], ['dark', t.dark], ['light', t.light]], (v) => setThemeMode(v)),
        segRow(t.darkPalette, 'palette', cfg.palette, [['obsidian', t.obsidian], ['warm', t.warm], ['host', t.host]]),
        !dark ? segRow(t.daylightPreset, 'lightPreset', cfg.lightPreset, [['crystal', t.crystal], ['alabaster', t.alabaster]]) : null,
        segRow(t.accentTone, 'accentTone', cfg.accentTone, [['follow', t.follow], ['cobalt', t.cobalt], ['iris', t.iris], ['amber', t.amber], ['mono', t.mono]]),
        segRow(t.cornerRadius, 'cornerStyle', cfg.cornerStyle, [['sharp', t.sharp], ['balanced', t.balanced], ['soft', t.soft]]),
        segRow(t.ambientGlow, 'ambientIntensity', String(cfg.ambientIntensity), [['0', '0%'], ['35', '35%'], ['70', '70%'], ['100', '100%']]),
        dark ? segRow(t.darkAuraStyle, 'darkAuraStyle', cfg.darkAuraStyle, [['prism', t.prism], ['neon', t.neon]]) : null,
        dark ? segRow(t.darkAuraLevel, 'darkAura', cfg.darkAura, [['subtle', t.subtle], ['balanced', t.balanced], ['vivid', t.vivid]]) : null,
      ]);

      // 2. Typography
      const secTypo = mk('section', { class: 'sec' }, [
        mk('div', { class: 'sec-t', text: t.secTypo }),
        segRow(t.uiFontSize, 'uiFontSize', cfg.uiFontSize, [['default', t.defaultOpt], ['12px', '12px'], ['14px', '14px'], ['16px', '16px']]),
        selectRow(t.chatFont, 'chatFont', cfg.chatFont, [
          ['default', t.defaultOpt],
          ['system-sans', t.systemSans],
          ['noto-sans', 'Noto Sans'],
          ['inter', 'Inter'],
          ['harmony', 'HarmonyOS Sans'],
          ['custom', t.customOpt],
        ]),
        cfg.chatFont === 'custom' ? textRow(t.customChatFont, 'chatFontCustom', cfg.chatFontCustom, '"Inter", "Noto Sans"') : null,
        selectRow(t.codeFont, 'codeFont', cfg.codeFont, [
          ['default', t.defaultOpt],
          ['jetbrains', 'JetBrains Mono'],
          ['cascadia', 'Cascadia Code'],
          ['sfmono', 'SF Mono'],
          ['custom', t.customOpt],
        ]),
        cfg.codeFont === 'custom' ? textRow(t.customCodeFont, 'codeFontCustom', cfg.codeFontCustom, '"JetBrains Mono", "Fira Code"') : null,
        toggleRow(t.codeLigatures, 'codeLigatures', Boolean(cfg.codeLigatures)),
      ]);

      // 3. Motion & Performance
      const secMotion = mk('section', { class: 'sec' }, [
        mk('div', { class: 'sec-t', text: t.secMotion }),
        mk('div', { class: 'row stack' }, [
          mk('span', { class: 'lbl', text: t.scenePreset }),
          mk(
            'div',
            { class: 'seg', role: 'group', 'aria-label': t.scenePreset },
            [['ultra', t.ultra], ['focus', t.focus], ['eco', t.eco]].map(([pid, txt]) =>
              mk('button', {
                type: 'button',
                text: txt,
                onclick: () => {
                  patchConfig({ ...SCENE_PRESETS[pid] });
                  render();
                },
              })
            )
          ),
        ]),
        segRow(t.motionTier, 'motionLevel', cfg.motionLevel, [['off', t.off], ['subtle', t.subtle], ['standard', t.standard], ['ultra', t.ultra]]),
        segRow(t.performanceMode, 'performanceMode', cfg.performanceMode, [['performance', t.performance], ['balanced', t.balanced], ['quality', t.quality]]),
        segRow(t.targetFps, 'targetFps', String(cfg.targetFps), [['60', '60'], ['120', '120'], ['180', '180'], ['native', t.native]]),
        toggleRow(t.smoothCaret, 'smoothCaret', cfg.smoothCaret !== false),
        toggleRow(t.homeGlow, 'homeGlow', cfg.homeGlow !== false),
        toggleRow(t.homeRipple, 'homeRipple', cfg.homeRipple !== false),
        segRow(t.convRipple, 'convRipple', cfg.convRipple, [['off', t.off], ['subtle', t.subtle], ['medium', t.medium], ['full', t.full]]),
        toggleRow(t.batterySaver, 'batterySaver', cfg.batterySaver === 'on' || cfg.batterySaver === true, (on) => patchConfig({ batterySaver: on ? 'on' : 'off' })),
        toggleRow(t.ignoreReducedMotion, 'ignoreReducedMotion', Boolean(cfg.ignoreReducedMotion)),
      ]);

      bodyEl.appendChild(secLang);
      bodyEl.appendChild(secTheme);
      bodyEl.appendChild(secTypo);
      bodyEl.appendChild(secMotion);
    };

    const open = () => {
      if (disposed || isDestroyed?.()) return;
      isOpen = true;
      render();
      backdrop?.classList?.add?.('open');
      drawer?.classList?.add?.('open');
    };

    const close = () => {
      isOpen = false;
      backdrop?.classList?.remove?.('open');
      drawer?.classList?.remove?.('open');
    };

    const toggle = () => (isOpen ? close() : open());

    const mountTrigger = () => {
      if (disposed || isDestroyed?.() || !D?.createElement) return;
      const bar = D.querySelector?.('[data-testid="pane-titlebar-toolbar"]') || D.querySelector?.('[data-testid="title-menu-bar"]');
      if (!bar) return;
      if (!triggerBtn) {
        triggerBtn = D.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.id = 'ag-prism-appearance-trigger';
        triggerBtn.setAttribute('data-testid', TRIGGER_TID);
        triggerBtn.setAttribute('data-ag-owned', '1');
        const t = getDict();
        triggerBtn.setAttribute('title', t.triggerTitle);
        triggerBtn.setAttribute('aria-label', t.triggerTitle);
        triggerBtn.style.cssText = 'appearance:none;display:inline-grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--secondary-foreground,currentColor);cursor:pointer;flex:none;-webkit-app-region:no-drag;';
        const ns = 'http://www.w3.org/2000/svg';
        const svg = typeof D.createElementNS === 'function' ? D.createElementNS(ns, 'svg') : D.createElement('svg');
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.8');
        svg.setAttribute('aria-hidden', 'true');
        const p = typeof D.createElementNS === 'function' ? D.createElementNS(ns, 'path') : D.createElement('path');
        p.setAttribute('d', 'M12 2L2 19h20L12 2zm0 4.5L18.2 17H5.8L12 6.5z');
        svg.appendChild(p);
        triggerBtn.appendChild(svg);
        triggerBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggle();
        });
      }
      if (triggerBtn.parentElement !== bar) {
        const ref = bar.querySelector?.('[data-testid="toggle-overview-panel"]');
        if (ref) bar.insertBefore(triggerBtn, ref);
        else bar.appendChild(triggerBtn);
      }
    };

    const onKeyDown = (e) => {
      if (isOpen && e?.key === 'Escape') close();
    };
    W?.addEventListener?.('keydown', onKeyDown);

    const api = {
      open,
      close,
      toggle,
      sync: () => {
        mountTrigger();
        syncChromeLocale();
        if (isOpen) render();
      },
      isOpen: () => isOpen,
      destroy: () => {
        if (disposed) return;
        disposed = true;
        isOpen = false;
        W?.removeEventListener?.('keydown', onKeyDown);
        try { triggerBtn?.remove?.(); } catch {}
        try { host?.remove?.(); } catch {}
        triggerBtn = host = shadow = backdrop = drawer = bodyEl = null;
        titleSpan = langBtn = closeBtn = creditsEl = resetBtn = null;
      },
    };

    return api;
  }

  return { createAppearanceDrawerController, HOST_ID, TRIGGER_TID, DRAWER_TID };
});
