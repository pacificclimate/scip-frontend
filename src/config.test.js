import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  delete window.__SCIP_CONFIG__;
  vi.resetModules();
});

test('loads service URLs from the shared public config file', async () => {
  const script = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../public/config.js'), 'utf8');
  window.eval(script);

  const { default: config } = await import('./config.js');
  expect(config.REACT_APP_PCEX_API_URL).toBe(window.__SCIP_CONFIG__.REACT_APP_PCEX_API_URL);
  expect(config.REACT_APP_SCIP_API_URL).toBe(window.__SCIP_CONFIG__.REACT_APP_SCIP_API_URL);
  expect(config.REACT_APP_NCWMS_URL).toBe(window.__SCIP_CONFIG__.REACT_APP_NCWMS_URL);
  expect(config.REACT_APP_NCWMS_URL).toMatch(/^https?:\/\//);
});

test('uses file settings including explicit empty strings instead of environment settings', async () => {
  vi.stubEnv('REACT_APP_SCIP_API_URL', 'https://environment.example');
  vi.stubEnv('REACT_APP_PCEX_API_URL', 'https://environment.example');
  vi.stubEnv('PUBLIC_URL', '/environment');
  window.__SCIP_CONFIG__ = {
    REACT_APP_SCIP_API_URL: 'https://file.example',
    PUBLIC_URL: '',
  };

  const { default: config } = await import('./config.js');
  expect(config.REACT_APP_SCIP_API_URL).toBe('https://file.example');
  expect(config.REACT_APP_PCEX_API_URL).toBeUndefined();
  expect(config.PUBLIC_URL).toBe('');
});

test('preserves build version metadata and allows the config file to override it', async () => {
  vi.stubEnv('REACT_APP_VERSION', 'build-version');
  const { default: config } = await import('./config.js');
  expect(config.REACT_APP_VERSION).toBe('build-version');

  vi.resetModules();
  window.__SCIP_CONFIG__ = { REACT_APP_VERSION: 'configured-version' };
  const { default: overriddenConfig } = await import('./config.js');
  expect(overriddenConfig.REACT_APP_VERSION).toBe('configured-version');
});
