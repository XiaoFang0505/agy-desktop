// Automated cross-platform verification suite for agy-desktop (GPL-3.0-only)
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PLUGIN_DIR = path.join(ROOT, 'plugin');
const SIDECAR_DIR = path.join(PLUGIN_DIR, 'sidecars', 'agy_desktop');
const THEME_DIR = path.join(SIDECAR_DIR, 'theme');

const require = createRequire(import.meta.url);
const themeCdp = require(path.join(THEME_DIR, 'cdp.js'));
const { buildDist } = require(path.join(THEME_DIR, 'build.js'));

test('1. Legal & attribution gate: GPL-3.0, NOTICE, and THIRD_PARTY_NOTICES in root and plugin/', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'agy-desktop');
  assert.equal(pkg.license, 'GPL-3.0-only');
  assert.equal(pkg.dependencies, undefined, 'Must have zero external runtime dependencies');

  for (const base of [ROOT, PLUGIN_DIR]) {
    const license = fs.readFileSync(path.join(base, 'LICENSE'), 'utf8');
    const notice = fs.readFileSync(path.join(base, 'NOTICE'), 'utf8');
    const thirdParty = fs.readFileSync(path.join(base, 'THIRD_PARTY_NOTICES.md'), 'utf8');
    const readme = fs.readFileSync(path.join(base, 'README.md'), 'utf8');

    assert.match(license, /GNU GENERAL PUBLIC LICENSE/i);
    assert.match(license, /Version 3,\s*29 June 2007/i);
    assert.match(notice, /RMvdesi/i);
    assert.match(notice, /agy-desktop/i);
    assert.match(notice, /Lumidarin\/agy-capsule/i);
    assert.match(thirdParty, /RMvdesi\/obsidian-prism/i);
    assert.match(thirdParty, /Lumidarin\/agy-capsule/i);
    assert.match(thirdParty, /0DNANCY\/agy-claude-style/i);
    assert.match(thirdParty, /LLYSH-HANNARI\/antigravity-Codex-Claude-effort-slider/i);
    assert.match(readme, /agy-desktop/i);
    assert.match(readme, /GPL-3\.0/i);
  }
});

test('2. Manifest & privacy gate: manifests valid, .gitignore present, zero personal path leaks', () => {
  const pluginManifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_DIR, 'plugin.json'), 'utf8'));
  const sidecarManifest = JSON.parse(fs.readFileSync(path.join(SIDECAR_DIR, 'sidecar.json'), 'utf8'));
  assert.equal(pluginManifest.name, 'agy-desktop');
  assert.equal(pluginManifest.displayName, 'agy-desktop');
  assert.equal(pluginManifest.logo, 'logo.svg');
  assert.ok(fs.existsSync(path.join(PLUGIN_DIR, 'logo.svg')));
  assert.equal(sidecarManifest.command, 'node');
  assert.deepEqual(sidecarManifest.args, ['server.mjs']);
  assert.equal(sidecarManifest.display_name, 'agy-desktop');
  assert.equal(sidecarManifest.ui_config?.display_name, 'agy-desktop');
  assert.equal(sidecarManifest.ui_config?.views?.[0]?.title, 'agy-desktop');
  assert.ok(fs.existsSync(path.join(ROOT, '.gitignore')));

  const walkTextFiles = (dir) => {
    const out = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === 'backups') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walkTextFiles(full));
      else if (/\.(mjs|cjs|js|json|css|html|md|sh|bat|ps1|svg)$/i.test(ent.name)) out.push(full);
    }
    return out;
  };
  const needle = ['xiao', 'fang'].join('');
  for (const file of walkTextFiles(ROOT)) {
    const text = fs.readFileSync(file, 'utf8');
    assert.equal(text.toLowerCase().includes(needle), false, `Personal username leaked in ${file}`);
  }
});

test('3. Syntax, build & config-migration gate across theme and sidecar modules', async () => {
  const summary = buildDist();
  assert.ok(summary.bundleBytes > 100000);
  const bundlePath = path.join(THEME_DIR, 'dist', 'obsidian-prism-theme.bundle.js');
  const cssPath = path.join(THEME_DIR, 'dist', 'obsidian-prism-theme.min.css');
  const bundle = fs.readFileSync(bundlePath, 'utf8');
  const minCss = fs.readFileSync(cssPath, 'utf8');
  assert.doesNotThrow(() => new vm.Script(bundle, { filename: 'obsidian-prism-theme.bundle.js' }));
  assert.match(minCss, /\[data-testid="model-selector-trigger"\]>span:not\(\[data-testid="model-selector-icon"\]\)\{[^}]*overflow-x:clip!important;overflow-y:visible!important;text-box-trim:none!important/);
  assert.match(minCss, /\[data-testid="permissions-selector-trigger"\]>span\{[^}]*overflow-x:clip;overflow-y:visible;text-box-trim:none!important/);

  const mjsFiles = fs.readdirSync(SIDECAR_DIR).filter((n) => n.endsWith('.mjs')).sort();
  assert.ok(mjsFiles.includes('server.mjs'));
  assert.ok(mjsFiles.includes('theme_injector.mjs'));
  for (const name of mjsFiles) {
    execFileSync(process.execPath, ['--check', path.join(SIDECAR_DIR, name)], { stdio: 'pipe' });
  }

  const settingsMod = await import(pathToFileURL(path.join(SIDECAR_DIR, 'settings.mjs')).href);
  assert.equal(settingsMod.DEFAULT_SETTINGS.prismThemeEnabled, true);
  assert.equal(settingsMod.DEFAULT_SETTINGS.translateChineseEnabled, false);
  assert.equal(settingsMod.DEFAULT_SETTINGS.notifyUpdates, false);

  const tmpSettings = path.join(os.tmpdir(), `agy-desktop-settings-${process.pid}-${Date.now()}.json`);
  try {
    const store = settingsMod.createSettingsStore(tmpSettings);
    assert.equal(store.read().prismThemeEnabled, true);
    assert.equal(store.read().translateChineseEnabled, false);
    const updated = store.update({ prismThemeEnabled: false, translateChineseEnabled: true });
    assert.equal(updated.prismThemeEnabled, false);
    assert.equal(updated.translateChineseEnabled, true);
  } finally {
    fs.rmSync(tmpSettings, { force: true });
  }

  const versionMod = await import(pathToFileURL(path.join(SIDECAR_DIR, 'version_check.mjs')).href);
  assert.equal(versionMod.REPO, '');
  const checker = versionMod.createVersionChecker({ getPrefs: () => ({ notifyUpdates: true }) });
  assert.deepEqual(await checker('auto'), { status: 'disabled', currentVersion: versionMod.CURRENT_VERSION });

  const quotaExportMod = await import(pathToFileURL(path.join(SIDECAR_DIR, 'quota_export.mjs')).href);
  assert.ok(quotaExportMod.quotaExportPath().includes(`${path.sep}agy-desktop${path.sep}quota-export.json`));

  const themeInjMod = await import(pathToFileURL(path.join(SIDECAR_DIR, 'theme_injector.mjs')).href);
  assert.ok(themeInjMod.DEFAULT_THEME_CONFIG_PATH.includes(`${path.sep}agy-desktop${path.sep}theme-config.json`));
});

test('4. Feature #1 theme & bilingual Appearance Drawer mock DOM dry-run', () => {
  const bundle = fs.readFileSync(path.join(THEME_DIR, 'dist', 'obsidian-prism-theme.bundle.js'), 'utf8');

  function makeElement(tagName = 'div') {
    const attrs = new Map();
    const styles = new Map();
    const classes = new Set();
    const listeners = new Map();
    const children = [];
    const el = {
      nodeType: 1,
      tagName: tagName.toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      parentNode: null,
      parentElement: null,
      children,
      childNodes: children,
      isConnected: true,
      dataset: {},
      style: {
        setProperty(k, v) { styles.set(k, String(v)); },
        getPropertyValue(k) { return styles.get(k) || ''; },
        removeProperty(k) { styles.delete(k); },
      },
      classList: {
        add(...cs) { cs.forEach((c) => classes.add(c)); el.className = [...classes].join(' '); },
        remove(...cs) { cs.forEach((c) => classes.delete(c)); el.className = [...classes].join(' '); },
        contains(c) { return classes.has(c); },
      },
      get attributes() {
        return [...attrs.entries()].map(([name, value]) => ({ name, value }));
      },
      setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') el.id = String(v); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(ch) {
        if (!ch) return ch;
        ch.parentNode = el;
        ch.parentElement = el;
        children.push(ch);
        return ch;
      },
      insertBefore(ch, ref) {
        if (!ch) return ch;
        ch.parentNode = el;
        ch.parentElement = el;
        const idx = children.indexOf(ref);
        if (idx >= 0) children.splice(idx, 0, ch);
        else children.push(ch);
        return ch;
      },
      removeChild(ch) {
        const idx = children.indexOf(ch);
        if (idx >= 0) children.splice(idx, 1);
        ch.parentNode = ch.parentElement = null;
        return ch;
      },
      remove() { if (el.parentNode) el.parentNode.removeChild(el); },
      addEventListener(e, fn) {
        if (!listeners.has(e)) listeners.set(e, []);
        listeners.get(e).push(fn);
      },
      removeEventListener(e, fn) {
        const arr = listeners.get(e);
        if (!arr) return;
        const idx = arr.indexOf(fn);
        if (idx >= 0) arr.splice(idx, 1);
      },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      closest() { return null; },
      matches() { return false; },
      getBoundingClientRect() { return { left: 0, top: 0, width: 640, height: 480, right: 640, bottom: 480 }; },
      get firstChild() { return children[0] || null; },
      get firstElementChild() { return children[0] || null; },
      get lastElementChild() { return children[children.length - 1] || null; },
    };
    return el;
  }

  const htmlEl = makeElement('html');
  const headEl = makeElement('head');
  const bodyEl = makeElement('body');
  bodyEl.classList.add('theme-standalone', 'theme-dark');
  htmlEl.appendChild(headEl);
  htmlEl.appendChild(bodyEl);

  const iframeMsgs = [];
  const mockIframe = makeElement('iframe');
  mockIframe.setAttribute('data-testid', 'sidecar-iframe');
  mockIframe.setAttribute('src', 'plugin://extension-panel/index.html');
  mockIframe.contentWindow = {
    postMessage(msg, origin) { iframeMsgs.push({ msg, origin }); },
  };
  bodyEl.appendChild(mockIframe);

  const byIdMap = (node, id) => {
    if (node.id === id) return node;
    for (const ch of node.children) {
      const hit = byIdMap(ch, id);
      if (hit) return hit;
    }
    return null;
  };

  const doc = {
    documentElement: htmlEl,
    head: headEl,
    body: bodyEl,
    hidden: false,
    title: 'Antigravity',
    readyState: 'complete',
    activeElement: null,
    adoptedStyleSheets: [],
    hasFocus: () => true,
    createElement: (t) => makeElement(t),
    createElementNS: (_ns, t) => makeElement(t),
    getElementById: (id) => byIdMap(htmlEl, id),
    querySelector: (sel) => (sel.includes('sidecar-iframe') ? mockIframe : null),
    querySelectorAll: (sel) => (sel.includes('sidecar-iframe') ? [mockIframe] : []),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
  };

  const lsMap = new Map();
  const win = {
    document: doc,
    location: { href: 'vscode-file://vscode-app/index.html', pathname: '/', origin: 'vscode-file://vscode-app' },
    navigator: { language: 'en-US', languages: ['en-US'] },
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k),
    },
    getComputedStyle: () => ({
      getPropertyValue: (k) => (k === '--background' ? '#0B0B0E' : k === '--primary' ? '#669DF6' : k === 'color-scheme' ? 'dark' : ''),
    }),
    matchMedia: (q) => ({ matches: /dark/.test(q) }),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    performance: { now: () => Date.now() },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    console,
    URL,
    CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    Event: class Event { constructor(type) { this.type = type; } },
  };
  win.window = win;
  win.self = win;
  win.top = win;
  win.globalThis = win;

  const ctx = vm.createContext(win);
  const bootRes = vm.runInContext(bundle, ctx);
  assert.equal(bootRes.status, 'ok');
  assert.ok(win.__agPrism);

  // Switch through all 4 themes
  win.__agPrism.refreshConfig({ palette: 'warm', themeOverride: 'dark' });
  assert.equal(htmlEl.getAttribute('data-ag-cs-palette'), 'warm');
  win.__agPrism.refreshConfig({ themeOverride: 'light', palette: 'obsidian', lightPreset: 'crystal' });
  assert.equal(htmlEl.getAttribute('data-ag-cs-light-preset'), 'crystal');
  win.__agPrism.refreshConfig({ themeOverride: 'light', palette: 'obsidian', lightPreset: 'alabaster' });
  assert.equal(htmlEl.getAttribute('data-ag-cs-light-preset'), 'alabaster');

  assert.ok(iframeMsgs.length >= 1);
  assert.equal(iframeMsgs[iframeMsgs.length - 1].msg.payload.theme, 'prism-alabaster');

  // Bilingual drawer & attribution
  const collectText = (node) => {
    if (!node) return '';
    let out = node.textContent ? `${node.textContent}\n` : '';
    for (const ch of node.children || []) out += collectText(ch);
    return out;
  };
  win.__agPrism.openAppearance();
  const drawerHost = doc.getElementById('ag-prism-appearance-host');
  assert.ok(drawerHost);

  win.__agPrism.refreshConfig({ language: 'zh-CN' });
  const zhText = collectText(drawerHost);
  assert.ok(zhText.includes('界面语言'));
  assert.ok(zhText.includes('agy-desktop'));
  assert.ok(zhText.includes('RMvdesi/obsidian-prism'));

  win.__agPrism.refreshConfig({ language: 'en' });
  const enText = collectText(drawerHost);
  assert.ok(enText.includes('UI Language'));
  assert.ok(enText.includes('agy-desktop'));

  const rmRes = vm.runInContext(themeCdp.REMOVE_EXPRESSION, ctx);
  assert.equal(rmRes.ok, true);
  assert.equal(win.__agPrism, undefined);
});

test('5. Theme injector lifecycle unit test with mock CDP and temp theme-config.json', async () => {
  const { startThemeInjector } = await import(pathToFileURL(path.join(SIDECAR_DIR, 'theme_injector.mjs')).href);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-desktop-theme-test-'));
  const tmpCfg = path.join(tmpDir, 'theme-config.json');

  const sentCalls = [];
  const evalExprs = [];
  const bindings = new Map();
  let sessionClosed = false;
  let enabled = true;

  const mockSession = {
    async send(method, params) {
      sentCalls.push({ method, params });
      if (method === 'Page.addScriptToEvaluateOnNewDocument') {
        return { identifier: 'script-1' };
      }
      if (method === 'Runtime.evaluate') {
        evalExprs.push(params.expression);
        return { result: { value: { ok: true } } };
      }
      return {};
    },
    async evaluate(expr) {
      evalExprs.push(expr);
      return { status: 'ok' };
    },
    on(eventName, cb) {
      bindings.set(eventName, cb);
    },
    close() {
      sessionClosed = true;
    },
  };

  const mockCdp = {
    ...themeCdp,
    readPort: () => 9333,
    listPages: async () => [{ id: 'page-1', title: 'Antigravity', webSocketDebuggerUrl: 'ws://127.0.0.1:9333/devtools/page/1' }],
    CdpSession: {
      connect: async () => {
        sessionClosed = false;
        return mockSession;
      },
    },
  };

  const inj = startThemeInjector({
    getEnabled: () => enabled,
    configFile: tmpCfg,
    pollMs: 0,
    cdpImpl: mockCdp,
  });

  try {
    const res1 = await inj.tick();
    assert.equal(res1.status, 'attached');
    assert.equal(inj.getAttachedCount(), 1);
    assert.ok(sentCalls.some((c) => c.method === 'Runtime.addBinding' && c.params.name === themeCdp.SETTING_BINDING));
    assert.ok(sentCalls.some((c) => c.method === 'Page.addScriptToEvaluateOnNewDocument'));
    assert.ok(evalExprs.some((e) => e.includes('__agCsUiMain')));

    // Simulate drawer binding callback persisting to theme-config.json
    const bindingCb = bindings.get('Runtime.bindingCalled');
    assert.ok(typeof bindingCb === 'function');
    bindingCb({
      name: themeCdp.SETTING_BINDING,
      payload: JSON.stringify({ action: 'patch-batch', entries: { palette: 'warm', language: 'zh-CN' } }),
    });
    const persisted = JSON.parse(fs.readFileSync(tmpCfg, 'utf8'));
    assert.equal(persisted.palette, 'warm');
    assert.equal(persisted.language, 'zh-CN');

    // Disable prismThemeEnabled -> cleanly tears down via CDP
    enabled = false;
    const res2 = await inj.sync();
    assert.equal(res2.status, 'disabled');
    assert.equal(inj.getAttachedCount(), 0);
    assert.equal(sessionClosed, true);
    assert.ok(sentCalls.some((c) => c.method === 'Page.removeScriptToEvaluateOnNewDocument' && c.params.identifier === 'script-1'));
    assert.ok(evalExprs.includes(themeCdp.REMOVE_EXPRESSION));

    // Re-enable and then stop({ remove: true })
    enabled = true;
    await inj.sync();
    assert.equal(inj.getAttachedCount(), 1);
    await inj.stop({ remove: true });
    assert.equal(inj.getAttachedCount(), 0);
    assert.equal(sessionClosed, true);
  } finally {
    await inj.stop({ remove: false });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('6. Cross-platform installer & helper scripts gate (Windows .bat + macOS/Linux .sh)', () => {
  for (const shName of ['install.sh', 'update.sh', 'uninstall.sh', 'launch-macos.sh']) {
    const full = path.join(ROOT, shName);
    assert.ok(fs.existsSync(full), `Missing ${shName}`);
    const mode = fs.statSync(full).mode;
    assert.ok((mode & 0o111) !== 0, `${shName} should be executable`);
    if (process.platform !== 'win32') {
      execFileSync('sh', ['-n', full], { stdio: 'pipe' });
    }
  }

  for (const batName of ['install.bat', 'update.bat', 'uninstall.bat', 'enable-cdp.bat']) {
    const full = path.join(ROOT, batName);
    assert.ok(fs.existsSync(full), `Missing ${batName}`);
    const content = fs.readFileSync(full, 'utf8');
    assert.ok(content.includes('\r\n'), `${batName} should use CRLF line endings`);
    if (batName !== 'enable-cdp.bat') {
      assert.ok(content.includes('agy-desktop'), `${batName} should target agy-desktop`);
    } else {
      assert.ok(content.includes('--remote-debugging-port=0'), 'enable-cdp.bat must configure --remote-debugging-port=0');
    }
  }
});

test('7. translate_chinese runtime DOM translation, pruning, custom overrides & lossless restore', async () => {
  const TRANSLATE_DIR = path.join(SIDECAR_DIR, 'translate_chinese');
  const tcBuilder = require(path.join(TRANSLATE_DIR, 'builder.cjs'));

  const dict = tcBuilder.loadDictionary('zh-CN');
  assert.ok(dict.entryCount >= 6000, `Expected at least 6000 zh-CN entries, got ${dict.entryCount}`);
  assert.ok(dict.patternCount >= 300, `Expected at least 300 zh-CN pattern rules, got ${dict.patternCount}`);

  const injectExpr = tcBuilder.buildInjectExpression({
    locale: 'zh-CN',
    customOverrides: {
      'Custom Label': '自定义标签',
      'Settings': '', // empty string explicitly suppresses translation
    },
  });
  const refreshExpr = tcBuilder.buildRefreshExpression({ locale: 'zh-CN', customOverrides: {} });
  assert.doesNotThrow(() => new vm.Script(injectExpr, { filename: 'translate-chinese.inject.js' }));
  assert.doesNotThrow(() => new vm.Script(refreshExpr, { filename: 'translate-chinese.refresh.js' }));
  assert.doesNotThrow(() => new vm.Script(tcBuilder.REMOVE_EXPRESSION, { filename: 'translate-chinese.remove.js' }));

  // Build minimal DOM tree supporting Text nodes (nodeType=3) & Element nodes (nodeType=1)
  function makeText(text) {
    return { nodeType: 3, nodeValue: String(text), parentNode: null, parentElement: null, isConnected: true };
  }
  function makeEl(tagName = 'div', attrsObj = {}) {
    const attrs = new Map(Object.entries(attrsObj));
    const childNodes = [];
    const el = {
      nodeType: 1,
      tagName: tagName.toUpperCase(),
      id: attrs.get('id') || '',
      className: attrs.get('class') || '',
      isContentEditable: attrs.get('contenteditable') === 'true',
      parentNode: null,
      parentElement: null,
      childNodes,
      children: childNodes,
      isConnected: true,
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') el.id = String(v); if (k === 'class') el.className = String(v); },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(ch) {
        ch.parentNode = el;
        ch.parentElement = el;
        childNodes.push(ch);
        return ch;
      },
    };
    return el;
  }

  const htmlEl = makeEl('html');
  const bodyEl = makeEl('body');
  htmlEl.appendChild(bodyEl);

  const btnNewChat = makeEl('button');
  const txtNewChat = makeText('  New conversation  ');
  btnNewChat.appendChild(txtNewChat);

  const btnSettings = makeEl('button');
  const txtSettings = makeText('Settings');
  btnSettings.appendChild(txtSettings);

  const btnCustom = makeEl('button');
  const txtCustom = makeText('Custom Label');
  btnCustom.appendChild(txtCustom);

  const spanThought = makeEl('span');
  const txtThought = makeText('Thought for 12s');
  spanThought.appendChild(txtThought);

  const spanChanged = makeEl('span');
  const txtChanged = makeText('3 files changed');
  spanChanged.appendChild(txtChanged);

  const spanUntranslated = makeEl('span');
  const txtUntranslated = makeText('Some Unmapped Panel Header');
  spanUntranslated.appendChild(txtUntranslated);

  // Settings dialog items (including long descriptions > 100 chars) & lowercase path guard
  const spanAppTitle = makeEl('h2');
  const txtAppTitle = makeText('Application');
  spanAppTitle.appendChild(txtAppTitle);

  const spanPreventSleep = makeEl('span');
  const txtPreventSleep = makeText('Prevent sleep');
  spanPreventSleep.appendChild(txtPreventSleep);

  const spanKeepMenuDesc = makeEl('p');
  const txtKeepMenuDesc = makeText('Keep the app accessible from the menu bar and running in the background when all windows are closed.');
  spanKeepMenuDesc.appendChild(txtKeepMenuDesc);

  const spanLowerDir = makeEl('span');
  const txtLowerDir = makeText('apps');
  spanLowerDir.appendChild(txtLowerDir);

  const inputBox = makeEl('input', { placeholder: 'Search settings', 'aria-label': 'Send' });

  // Regions that MUST be skipped
  const codeBlock = makeEl('code');
  const txtCode = makeText('New conversation');
  codeBlock.appendChild(txtCode);

  const markdownWrap = makeEl('div', { class: 'markdown-body' });
  const txtMd = makeText('Settings');
  markdownWrap.appendChild(txtMd);

  const plannerResp = makeEl('div', { 'data-testid': 'planner-response-text' });
  const txtResp = makeText('Accept all');
  plannerResp.appendChild(txtResp);

  const capsuleHost = makeEl('div', { 'data-agy-capsule-main': '' });
  const txtCapsule = makeText('New conversation');
  capsuleHost.appendChild(txtCapsule);

  const editableDiv = makeEl('div', { contenteditable: 'true' });
  const txtEditable = makeText('Cancel');
  editableDiv.appendChild(txtEditable);

  for (const n of [btnNewChat, btnSettings, btnCustom, spanThought, spanChanged, spanUntranslated, spanAppTitle, spanPreventSleep, spanKeepMenuDesc, spanLowerDir, inputBox, codeBlock, markdownWrap, plannerResp, capsuleHost, editableDiv]) {
    bodyEl.appendChild(n);
  }

  const doc = {
    documentElement: htmlEl,
    body: bodyEl,
    title: 'Antigravity',
    addEventListener() {},
  };
  const win = {
    document: doc,
    location: { href: 'vscode-file://vscode-app/index.html' },
    performance: { now: () => Date.now() },
    setTimeout,
    clearTimeout,
    console,
  };
  win.window = win;
  win.globalThis = win;

  const ctx = vm.createContext(win);
  const bootRes = vm.runInContext(injectExpr, ctx);
  assert.equal(bootRes.status, 'ok');
  assert.equal(htmlEl.getAttribute('data-ag-translate-chinese'), 'zh-CN');

  // Verify translations
  assert.equal(txtNewChat.nodeValue, '  新建会话  ');
  assert.equal(txtSettings.nodeValue, 'Settings', 'Custom empty override must suppress translation');
  assert.equal(txtCustom.nodeValue, '自定义标签');
  assert.equal(txtThought.nodeValue, '思考了 12 秒');
  assert.equal(txtChanged.nodeValue, '3 个文件已更改');
  assert.equal(txtAppTitle.nodeValue, '应用设置');
  assert.equal(txtPreventSleep.nodeValue, '阻止休眠');
  assert.equal(txtKeepMenuDesc.nodeValue, '在关闭所有窗口后，保持应用在菜单栏/托盘中可访问并在后台继续运行。');
  assert.equal(txtLowerDir.nodeValue, 'apps', 'Lowercase directory name must not be translated via case-insensitive fallback');
  assert.equal(inputBox.getAttribute('placeholder'), '搜索设置');
  assert.equal(inputBox.getAttribute('aria-label'), '发送');

  // Verify skipped regions stay untouched
  assert.equal(txtCode.nodeValue, 'New conversation');
  assert.equal(txtMd.nodeValue, 'Settings');
  assert.equal(txtResp.nodeValue, 'Accept all');
  assert.equal(txtCapsule.nodeValue, 'New conversation');
  assert.equal(txtEditable.nodeValue, 'Cancel');

  // Verify untranslated collector
  const untranslated = win.__agTranslateChinese.dumpUntranslated();
  assert.ok(untranslated.includes('Some Unmapped Panel Header'));
  assert.ok(!untranslated.includes('Accept all'), 'Skipped planner response must not appear in untranslated dump');

  // Verify refresh restores suppressed key when custom override is removed
  const refRes = vm.runInContext(refreshExpr, ctx);
  assert.equal(refRes.refreshed, true);
  assert.equal(txtSettings.nodeValue, '设置');
  assert.equal(txtCustom.nodeValue, 'Custom Label');

  // Verify lossless remove restores every node & attribute
  const rmRes = vm.runInContext(tcBuilder.REMOVE_EXPRESSION, ctx);
  assert.equal(rmRes.ok, true);
  assert.ok(rmRes.restoredNodes >= 4);
  assert.ok(rmRes.restoredAttrs >= 2);
  assert.equal(txtNewChat.nodeValue, '  New conversation  ');
  assert.equal(txtSettings.nodeValue, 'Settings');
  assert.equal(txtThought.nodeValue, 'Thought for 12s');
  assert.equal(txtChanged.nodeValue, '3 files changed');
  assert.equal(txtAppTitle.nodeValue, 'Application');
  assert.equal(txtPreventSleep.nodeValue, 'Prevent sleep');
  assert.equal(txtKeepMenuDesc.nodeValue, 'Keep the app accessible from the menu bar and running in the background when all windows are closed.');
  assert.equal(inputBox.getAttribute('placeholder'), 'Search settings');
  assert.equal(inputBox.getAttribute('aria-label'), 'Send');
  assert.equal(htmlEl.getAttribute('data-ag-translate-chinese'), null);
  assert.equal(win.__agTranslateChinese, undefined);

  // Verify both master switches are rendered in the same sidebar Settings panel
  const { createSidebarHtml } = await import(pathToFileURL(path.join(SIDECAR_DIR, 'sidebar_ui.mjs')).href);
  const html = createSidebarHtml({ version: '1.0.0' });
  assert.ok(html.includes('name="translateChineseEnabled"'), 'Sidebar must expose translateChineseEnabled switch');
  assert.ok(html.includes('name="prismThemeEnabled"'), 'Sidebar must expose prismThemeEnabled switch');
});

test('8. translate_chinese injector lifecycle unit test with mock CDP and hot custom dict reload', async () => {
  const { startTranslateChineseInjector } = await import(
    pathToFileURL(path.join(SIDECAR_DIR, 'translate_chinese_injector.mjs')).href
  );
  const tcBuilder = require(path.join(SIDECAR_DIR, 'translate_chinese', 'builder.cjs'));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-desktop-tc-test-'));
  const tmpCustomDict = path.join(tmpDir, 'translate-chinese-custom.json');

  const sentCalls = [];
  const evalExprs = [];
  let sessionClosed = false;
  let enabled = false;

  const mockSession = {
    async send(method, params) {
      sentCalls.push({ method, params });
      if (method === 'Page.addScriptToEvaluateOnNewDocument') {
        return { identifier: 'tc-script-1' };
      }
      if (method === 'Runtime.evaluate') {
        evalExprs.push(params.expression);
        return { result: { value: { ok: true } } };
      }
      return {};
    },
    async evaluate(expr) {
      evalExprs.push(expr);
      return { status: 'ok' };
    },
    close() {
      sessionClosed = true;
    },
  };

  const mockCdp = {
    ...themeCdp,
    readPort: () => 9334,
    listPages: async () => [
      { id: 'page-tc-1', title: 'Antigravity', webSocketDebuggerUrl: 'ws://127.0.0.1:9334/devtools/page/1' },
    ],
    CdpSession: {
      connect: async () => {
        sessionClosed = false;
        return mockSession;
      },
    },
  };

  const inj = startTranslateChineseInjector({
    getEnabled: () => enabled,
    customDictFile: tmpCustomDict,
    pollMs: 0,
    cdpImpl: mockCdp,
  });

  try {
    // Initially disabled -> does not attach
    const res0 = await inj.tick();
    assert.equal(res0.status, 'disabled');
    assert.equal(inj.getAttachedCount(), 0);

    // Enable -> attaches and injects translate_chinese
    enabled = true;
    const res1 = await inj.sync();
    assert.equal(res1.status, 'attached');
    assert.equal(inj.getAttachedCount(), 1);
    assert.ok(sentCalls.some((c) => c.method === 'Page.addScriptToEvaluateOnNewDocument'));
    assert.ok(evalExprs.some((e) => e.includes('__agTranslateChineseMain')));

    // Write custom dictionary -> next tick broadcasts hot refresh
    fs.writeFileSync(tmpCustomDict, JSON.stringify({ 'Test Term': '测试词条' }), 'utf8');
    const prevCount = evalExprs.length;
    await inj.tick();
    assert.ok(evalExprs.length > prevCount);
    assert.ok(evalExprs[evalExprs.length - 1].includes('api.refresh'));

    // Disable -> removes script and restores native UI
    enabled = false;
    const res2 = await inj.sync();
    assert.equal(res2.status, 'disabled');
    assert.equal(inj.getAttachedCount(), 0);
    assert.equal(sessionClosed, true);
    assert.ok(
      sentCalls.some((c) => c.method === 'Page.removeScriptToEvaluateOnNewDocument' && c.params.identifier === 'tc-script-1')
    );
    assert.ok(evalExprs.includes(tcBuilder.REMOVE_EXPRESSION));
  } finally {
    await inj.stop({ remove: false });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
