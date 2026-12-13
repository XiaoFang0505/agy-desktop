// Created 2026-12-12 for Obsidian Prism Theme (GPL-3.0 standalone Feature #1 extract from RMvdesi/obsidian-prism)
// Zero-dependency CDP & bundle compiler facade
'use strict';

const fs = require('fs');
const path = require('path');
const fsSafe = require('./src/utils/fs-safe.cjs');
const schema = require('./src/config/schema.cjs');
const { createConfigStore } = require('./src/config/store.cjs');
const transport = require('./src/cdp/transport.cjs');
const { createBundleBuilder } = require('./src/compiler/bundle-builder.cjs');

const ROOT_DIR = __dirname;
const PLUGIN_VERSION = fsSafe.readPkgVersionSafe(ROOT_DIR, '1.0.0');
const configStore = createConfigStore({ rootDir: ROOT_DIR });
const builder = createBundleBuilder({
  rootDir: ROOT_DIR,
  pluginVersion: PLUGIN_VERSION,
  readConfig: configStore.readConfig,
});

function readPort(portFile = fsSafe.PORT_FILE) {
  if (process.env.AG_CDP_PORT) return parseInt(process.env.AG_CDP_PORT, 10);
  try {
    const text = fs.readFileSync(portFile, 'utf8');
    const port = parseInt(text.split(/\r?\n/)[0].trim(), 10);
    return Number.isInteger(port) && port > 0 ? port : null;
  } catch {
    return null;
  }
}

module.exports = {
  ROOT_DIR,
  PLUGIN_VERSION,
  PORT_FILE: fsSafe.PORT_FILE,
  STYLE_ID: schema.STYLE_ID,
  LEGACY_STYLE_ID: schema.LEGACY_STYLE_ID,
  SETTING_BINDING: schema.SETTING_BINDING,
  CONFIG_SCHEMA: schema.CONFIG_SCHEMA,
  DEFAULT_CONFIG: schema.DEFAULT_CONFIG,
  VALIDATORS: schema.VALIDATORS,
  validateConfigEntry: schema.validateConfigEntry,
  reconcileConfigAliases: schema.reconcileConfigAliases,
  CONFIG_FILE: configStore.CONFIG_FILE,
  readConfig: configStore.readConfig,
  writeConfig: configStore.writeConfig,
  invalidateConfigCache: configStore.invalidateConfigCache,
  readPort,
  isEligibleTarget: transport.isEligibleTarget,
  redactSensitiveUrl: transport.redactSensitiveUrl,
  listPages: transport.listPages,
  CdpSession: transport.CdpSession,
  RUNTIME_PARTS: builder.RUNTIME_PARTS,
  compileAll: builder.compileAll,
  clearCache: builder.clearCache,
  buildCss: builder.buildCss,
  buildRuntimeBundle: builder.buildRuntimeBundle,
  buildInjectExpression: builder.buildInjectExpression,
  buildConfigRefreshExpression: builder.buildConfigRefreshExpression,
  REMOVE_EXPRESSION: builder.REMOVE_EXPRESSION,
};
