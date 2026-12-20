import assert from 'node:assert/strict';
import { isAbsolute } from 'node:path';
import { test } from 'node:test';
import { readConfig } from '../config.js';

test('la configuración local usa loopback y una ruta absoluta de SQLite', () => {
  const config = readConfig({});
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.port, 3000);
  assert.equal(isAbsolute(config.databasePath), true);
});

test('rechaza un puerto inválido, una escucha pública y una ruta no persistente', () => {
  assert.throws(() => readConfig({ PCLAB_PORT: '65536' }), /PCLAB_PORT/);
  assert.throws(() => readConfig({ PCLAB_HOST: '0.0.0.0' }), /loopback/);
  assert.throws(() => readConfig({ PCLAB_DB_PATH: ':memory:' }), /PCLAB_DB_PATH/);
});
