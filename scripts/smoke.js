import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app.js';
import { readConfig } from '../server/config.js';
import { openDatabase } from '../server/database.js';

const directory = mkdtempSync(join(tmpdir(), 'pclabtracker-smoke-'));
let database;
let server;
try {
  const { webDirectory } = readConfig({});
  database = openDatabase(join(directory, 'smoke.sqlite'));
  server = createApp(database, { webDirectory }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const options = { signal: AbortSignal.timeout(5000) };

  const page = await fetch(baseUrl, options);
  assert.equal(page.status, 200, 'Ejecuta npm run build antes de la prueba de humo.');
  const html = await page.text();
  assert.match(html, /<plt-root><\/plt-root>/);
  const assets = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)];
  assert.ok(assets.length > 0, 'Angular debe generar al menos un script.');
  for (const [, asset] of assets) {
    const script = await fetch(new URL(asset, baseUrl), options);
    assert.equal(script.status, 200);
    assert.match(script.headers.get('content-type') ?? '', /javascript/);
    assert.ok((await script.arrayBuffer()).byteLength > 0);
  }

  const health = await fetch(`${baseUrl}/api/v1/health`, options);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok', database: 'ready', schemaVersion: 1 });
  console.log('Humo satisfactorio: HTML y scripts de Angular, API de Express y SQLite persistente.');
} finally {
  if (server?.listening) {
    await new Promise((resolve) => server.close(resolve));
  }
  database?.close();
  for (const file of readdirSync(directory)) {
    unlinkSync(join(directory, file));
  }
  rmdirSync(directory);
}
