// Modified 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Atomic no-symlink config.json store with mtime/size caching
'use strict';

const fs = require('fs');
const path = require('path');
const { isSymlinkPathSync, writeFileAtomicNoSymlinkSync } = require('../utils/fs-safe.cjs');
const { DEFAULT_CONFIG, reconcileConfigAliases } = require('./schema.cjs');

function createConfigStore({ rootDir = path.resolve(__dirname, '..', '..'), configFile = null } = {}) {
  const CONFIG_FILE = configFile ? path.resolve(configFile) : path.join(rootDir, 'config.json');
  let _cache = { sig: '', value: null };

  function invalidateConfigCache() {
    _cache = { sig: '', value: null };
  }

  function readConfig() {
    try {
      const st = fs.statSync(CONFIG_FILE);
      if (!st.isFile()) {
        invalidateConfigCache();
        return { ...DEFAULT_CONFIG };
      }
      const sig = `${st.mtimeMs}:${st.size}:${st.ctimeMs}`;
      if (_cache.value && _cache.sig === sig) {
        return { ..._cache.value };
      }
      const diskRaw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8').replace(/^\uFEFF/, ''));
      const reconciled = reconcileConfigAliases(diskRaw);
      const merged = { ...DEFAULT_CONFIG, ...reconciled };
      _cache = { sig, value: merged };
      return { ...merged };
    } catch {
      invalidateConfigCache();
      return { ...DEFAULT_CONFIG };
    }
  }

  function writeConfig(nextConfig) {
    const merged = {
      ...DEFAULT_CONFIG,
      ...reconcileConfigAliases(nextConfig && typeof nextConfig === 'object' ? nextConfig : {}),
    };
    const resolved = path.resolve(CONFIG_FILE);
    const dir = path.dirname(resolved);
    if (isSymlinkPathSync(dir) || isSymlinkPathSync(resolved)) {
      throw new Error(`Refusing symbolic link config path: ${resolved}`);
    }
    writeFileAtomicNoSymlinkSync(resolved, JSON.stringify(merged, null, 2) + '\n', {
      mkdir: true,
      mode: 0o600,
      fsync: false,
      checkExistingRegular: false,
    });
    invalidateConfigCache();
    return { ...merged };
  }

  return {
    CONFIG_FILE,
    CONFIG_PATH: CONFIG_FILE,
    readConfig,
    writeConfig,
    invalidateConfigCache,
  };
}

module.exports = { createConfigStore };
