import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../app.js';
import { openDatabase } from '../database.js';

test('el endpoint de salud consulta SQLite y evita exponer errores internos', async (t) => {
  const database = openDatabase(':memory:');
  const server = createApp(database).listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  let databaseClosed = false;
  t.after(() => {
    if (!databaseClosed) database.close();
  });
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(`${url}/api/v1/health`);
  assert.equal(health.status, 200);
  assert.equal(health.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await health.json(), { status: 'ok', database: 'ready', schemaVersion: 1 });

  const missing = await fetch(`${url}/api/v1/equipos`);
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.codigo, 'NO_ENCONTRADO');

  database.close();
  databaseClosed = true;
  const unavailable = await fetch(`${url}/api/v1/health`);
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { status: 'unavailable', database: 'unavailable' });
});
