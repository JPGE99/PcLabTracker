import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { getSchemaVersion, openDatabase } from '../database.js';

function temporaryDirectory(t) {
  const directory = mkdtempSync(join(tmpdir(), 'pclabtracker-test-'));
  t.after(() => {
    for (const file of readdirSync(directory)) {
      unlinkSync(join(directory, file));
    }
    rmdirSync(directory);
  });
  return directory;
}

test('SQLite persiste la migración y no la vuelve a aplicar al abrir', (t) => {
  const filename = join(temporaryDirectory(t), 'test.sqlite');
  const first = openDatabase(filename);
  let ledger;
  try {
    assert.equal(getSchemaVersion(first), 1);
    assert.equal(first.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
    assert.equal(first.prepare('PRAGMA journal_mode').get().journal_mode, 'wal');
    ledger = first.prepare('SELECT * FROM schema_migrations').all();
  } finally {
    first.close();
  }

  const reopened = openDatabase(filename);
  try {
    assert.equal(getSchemaVersion(reopened), 1);
    assert.deepEqual(reopened.prepare('SELECT * FROM schema_migrations').all(), ledger);
  } finally {
    reopened.close();
  }
});

test('una migración con error revierte el historial y el esquema', (t) => {
  const migrations = temporaryDirectory(t);
  writeFileSync(join(migrations, '001_baseline.sql'), 'PRAGMA application_id = 0x50434C54;');
  writeFileSync(
    join(migrations, '002_broken.sql'),
    'CREATE TABLE marker (id INTEGER); INSERT INTO absent VALUES (1);',
  );
  const filename = join(temporaryDirectory(t), 'rollback.sqlite');
  assert.throws(() => openDatabase(filename, pathToFileURL(migrations + sep)), /no such table/);

  const reopened = new DatabaseSync(filename);
  try {
    assert.equal(reopened.prepare('SELECT count(*) AS count FROM sqlite_schema').get().count, 0);
    assert.equal(reopened.prepare('PRAGMA application_id').get().application_id, 0);
  } finally {
    reopened.close();
  }
});

test('rechaza archivos ajenos y conserva su contenido', (t) => {
  const filename = join(temporaryDirectory(t), 'other.sqlite');
  const unrelated = new DatabaseSync(filename);
  unrelated.exec('CREATE TABLE sqliteXotro (id INTEGER); INSERT INTO sqliteXotro VALUES (7);');
  unrelated.close();

  assert.throws(() => openDatabase(filename), /no corresponde/);
  const reopened = new DatabaseSync(filename);
  try {
    assert.equal(reopened.prepare('SELECT id FROM sqliteXotro').get().id, 7);
    assert.equal(reopened.prepare('PRAGMA application_id').get().application_id, 0);
  } finally {
    reopened.close();
  }
});

test('rechaza un historial con migraciones de una versión posterior', (t) => {
  const filename = join(temporaryDirectory(t), 'future.sqlite');
  const database = openDatabase(filename);
  database.prepare('INSERT INTO schema_migrations VALUES (?, ?, ?)').run(2, '002_future.sql', '2026-12-18');
  database.close();

  assert.throws(() => openDatabase(filename), /historial de migraciones incompatible/);
});
