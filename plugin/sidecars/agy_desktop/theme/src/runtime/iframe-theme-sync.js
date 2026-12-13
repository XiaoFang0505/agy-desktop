// Modified 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Extracted from upstream host-workbench-enhancer.js: Extension Panel Iframe Theme Variable Synchronization
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismIframeThemeSync = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismIframeThemeSync = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const SIDECAR_THEME_VARS = (
    '--background,--content,--shell,--body-background,--sidebar,--sidebar-muted,--sidebar-secondary,' +
    '--card,--card-border,--border,--secondary,--secondary-foreground,--muted,--muted-foreground,' +
    '--foreground,--placeholder,--primary,--primary-foreground,--accent,--link,--error,--warning,' +
    '--success,--scrim,--ag-cs-tonal-0,--ag-cs-tonal-1,--ag-cs-tonal-2,--ag-cs-tonal-3,--ag-cs-tonal-4,--font-sans'
  ).split(',');

  function createIframeThemeSyncController(opts = {}) {
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const win = opts.win || (typeof window !== 'undefined' ? window : G);
    const getConfig = typeof opts.getConfig === 'function' ? opts.getConfig : () => ({});
    const extIsDestroyed = typeof opts.isDestroyed === 'function' ? opts.isDestroyed : () => false;

    const ga = (e, k) => e?.getAttribute?.(k);
    let localDestroyed = false;
    const isDead = () => localDestroyed || extIsDestroyed();

    let cachedAttrKey = '';
    let cachedThemeSample = null;
    let iframePushedSig = new WeakMap();
    let iframeSizeCache = new WeakMap();
    const boundIframes = new WeakSet();
    const iframeUnsubscribers = [];
    let iframeRo = null;
    let deferredThemeTimer = 0;

    const stats = { postMessageCount: 0, themeSampleCount: 0 };

    const pruneUnsubs = (all) => {
      for (let i = iframeUnsubscribers.length - 1; i >= 0; i--) {
        const rec = iframeUnsubscribers[i];
        if (all || (rec && rec.el && rec.el.isConnected === false)) {
          iframeUnsubscribers.splice(i, 1);
          if (rec?.el) boundIframes.delete(rec.el);
          try { rec?.unsub?.(); } catch {}
        }
      }
    };

    function readRootAttrKey() {
      const html = doc?.documentElement;
      if (!html) return '';
      const cfg = getConfig() || {};
      return [
        ...'style|theme|palette|light-preset|accent|corners|code-font'.split('|').map((s) => ga(html, 'data-ag-cs-' + s) || ''),
        String(ga(html, 'style') || '').slice(0, 180),
        String(doc?.body?.className || ''),
        cfg.palette || '',
        cfg.lightPreset || '',
        cfg.accentTone || '',
      ].join('|');
    }

    function sampleRootTheme(force = false) {
      const html = doc?.documentElement;
      if (!html || typeof win?.getComputedStyle !== 'function') return null;
      const nextAttrKey = readRootAttrKey();
      if (!force && cachedThemeSample && cachedAttrKey === nextAttrKey) return cachedThemeSample;
      stats.themeSampleCount += 1;
      const cs = win.getComputedStyle(html);
      const vars = {};
      const sigParts = [];
      for (const key of SIDECAR_THEME_VARS) {
        const val = String(cs?.getPropertyValue?.(key) || '').trim();
        if (val) {
          vars[key] = val;
          sigParts.push(`${key}:${val}`);
        }
      }
      if (!vars['--accent'] && vars['--primary']) {
        vars['--accent'] = vars['--primary'];
        sigParts.push(`--accent:${vars['--accent']}`);
      }
      const exp = ga(html, 'data-ag-cs-theme');
      const bCls = String(doc?.body?.className || '');
      const sch = String(cs?.getPropertyValue?.('color-scheme') || '').toLowerCase();
      const isLight = exp === 'light' || /\b(?:theme-light|light-theme|light)\b/.test(bCls) || (exp !== 'dark' && sch.includes('light') && !sch.includes('dark'));
      const pal = ga(html, 'data-ag-cs-palette') || 'obsidian';
      const lp = ga(html, 'data-ag-cs-light-preset') || 'crystal';
      const themeType = isLight ? 'light' : 'dark';
      const themeLabel = isLight
        ? (pal === 'host' ? 'prism-host-light' : `prism-${pal === 'warm' || pal === 'claude' ? 'alabaster' : lp}`)
        : `prism-${pal}`;
      cachedAttrKey = nextAttrKey;
      cachedThemeSample = { themeType, themeLabel, vars, sig: `${themeType}|${themeLabel}|${sigParts.join(';')}` };
      return cachedThemeSample;
    }

    function resolveIframeTargetOrigin(iframe) {
      const raw = String(iframe?.getAttribute?.('src') ?? iframe?.src ?? '').trim();
      if (!raw) return null;
      const low = raw.toLowerCase();
      if (low.startsWith('plugin://') || low.startsWith('vscode-webview://')) return '*';
      if (/^https?:\/\//i.test(raw)) {
        const m = /^(https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?)(?:[/?#]|$)/i.exec(raw);
        if (!m) return null;
        if (typeof URL === 'function') {
          try {
            const u = new URL(raw);
            const h = u.hostname.toLowerCase();
            return h === '127.0.0.1' || h === 'localhost' ? u.origin : null;
          } catch {
            return null;
          }
        }
        return m[1].toLowerCase();
      }
      if (raw.startsWith('//') || raw.startsWith('\\') || /^[a-z][a-z0-9+.-]*:/i.test(raw)) return null;
      const lo = win?.location?.origin;
      return lo && /^https?:\/\//i.test(lo) ? lo : '*';
    }

    function pushThemeToIframe(iframe, sample, force = false) {
      if (!iframe || !sample || (!force && iframePushedSig.get(iframe) === sample.sig)) return false;
      const targetOrigin = resolveIframeTargetOrigin(iframe);
      const cw = iframe.contentWindow;
      if (!targetOrigin || typeof cw?.postMessage !== 'function') return false;
      try {
        cw.postMessage(
          { type: 'theme-change', payload: { theme: sample.themeLabel, themeType: sample.themeType, cssVariables: { ...sample.vars } } },
          targetOrigin
        );
        iframePushedSig.set(iframe, sample.sig);
        stats.postMessageCount += 1;
        return true;
      } catch {
        return false;
      }
    }

    function querySidecarIframes() {
      if (!doc || typeof doc.querySelectorAll !== 'function') return [];
      const list = doc.querySelectorAll('iframe[data-testid="sidecar-iframe"], [data-testid="sidecar-iframe-slot"] iframe');
      return list && list.length ? Array.from(list) : [];
    }

    function isIframeHidden(f, rectHint = null) {
      if (!f || f.hidden === true || ga(f, 'aria-hidden') === 'true') return true;
      const cached = rectHint && (rectHint.width !== undefined || rectHint.height !== undefined) ? rectHint : iframeSizeCache.get(f);
      const r = cached || f.getBoundingClientRect?.();
      return Boolean(r && r.width <= 0 && r.height <= 0);
    }

    function pushIfVis(f, force, rectHint = null) {
      if (isDead() || isIframeHidden(f, rectHint)) return;
      const s = sampleRootTheme(false);
      if (s) pushThemeToIframe(f, s, force);
    }

    const getDomBus = () => (win && (win.__agDomBus || win.__agPrismDomBus)) || null;
    const readRoSize = (e) => {
      const bb = Array.isArray(e?.borderBoxSize) ? e.borderBoxSize[0] : e?.borderBoxSize;
      if (bb && Number.isFinite(bb.inlineSize) && Number.isFinite(bb.blockSize)) return { width: bb.inlineSize, height: bb.blockSize };
      const cr = e?.contentRect;
      return cr && (cr.width !== undefined || cr.height !== undefined) ? { width: cr.width, height: cr.height } : null;
    };

    const onIframeResizeEntry = (f, sz) => {
      if (isDead() || !f) return;
      if (sz) {
        iframeSizeCache.set(f, sz);
        if (sz.width > 0 || sz.height > 0) pushIfVis(f, false, sz);
      } else {
        iframeSizeCache.delete(f);
        pushIfVis(f, false);
      }
    };

    const ensureRo = () => {
      if (!iframeRo && typeof win?.ResizeObserver === 'function') {
        iframeRo = new win.ResizeObserver((entries) => {
          if (isDead()) return;
          for (const e of entries || []) {
            if (e?.target) onIframeResizeEntry(e.target, readRoSize(e));
          }
        });
      }
      return iframeRo;
    };

    function sync(forceSample = false) {
      if (isDead() || !doc || doc.documentElement?.classList?.contains?.('ag-th-sw') || doc.documentElement?.classList?.contains?.('no-transitions')) return;
      const iframes = querySidecarIframes();
      if (!iframes.length) {
        if (forceSample) sampleRootTheme(true);
        return;
      }
      pruneUnsubs(false);
      const bus = getDomBus();
      if (!bus?.observeSize) ensureRo();
      const vis = [];
      for (const frame of iframes) {
        if (!boundIframes.has(frame) && frame.addEventListener) {
          boundIframes.add(frame);
          const onLoad = () => { iframePushedSig.delete(frame); pushIfVis(frame, true); };
          frame.addEventListener('load', onLoad);
          let offSize = null;
          if (bus?.observeSize) {
            try { offSize = bus.observeSize(frame, (sz) => onIframeResizeEntry(frame, { width: sz.width, height: sz.height })); } catch {}
          } else {
            try { iframeRo?.observe?.(frame); } catch {}
          }
          iframeUnsubscribers.push({
            el: frame,
            unsub: () => {
              iframeSizeCache.delete(frame);
              try { frame.removeEventListener('load', onLoad); } catch {}
              try { if (offSize) offSize(); else iframeRo?.unobserve?.(frame); } catch {}
            },
          });
        }
        if (!isIframeHidden(frame)) vis.push(frame);
      }
      if (!vis.length) {
        if (forceSample) sampleRootTheme(true);
        return;
      }
      const need = forceSample || !cachedThemeSample || cachedAttrKey !== readRootAttrKey() || vis.some((f) => iframePushedSig.get(f) !== cachedThemeSample.sig);
      const sample = need ? sampleRootTheme(forceSample) : cachedThemeSample;
      if (sample) {
        for (const f of vis) pushThemeToIframe(f, sample, false);
      }
    }

    function onThemeChange(force = true) {
      if (isDead()) return;
      if (deferredThemeTimer) { clearTimeout(deferredThemeTimer); deferredThemeTimer = 0; }
      const flush = () => {
        if (isDead()) return;
        if (force) iframePushedSig = new WeakMap();
        sync(Boolean(force));
      };
      if (doc?.documentElement?.classList?.contains?.('ag-th-sw') || doc?.documentElement?.classList?.contains?.('no-transitions')) {
        deferredThemeTimer = setTimeout(() => {
          deferredThemeTimer = 0;
          flush();
        }, 380);
        return;
      }
      flush();
    }

    function destroy() {
      if (localDestroyed) return;
      localDestroyed = true;
      if (deferredThemeTimer) { clearTimeout(deferredThemeTimer); deferredThemeTimer = 0; }
      pruneUnsubs(true);
      iframePushedSig = new WeakMap();
      iframeSizeCache = new WeakMap();
      try { iframeRo?.disconnect?.(); } catch {}
      iframeRo = null;
      cachedThemeSample = null;
      cachedAttrKey = '';
    }

    return {
      sync,
      onThemeChange,
      sampleRootTheme,
      destroy,
      getDebugState: () => ({ ...stats, destroyed: localDestroyed }),
    };
  }

  return { SIDECAR_THEME_VARS, createIframeThemeSyncController };
});
