import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const migrationsDirectory = new URL('./migrations/', import.meta.url);
const applicationId = 0x50434C54;

function readMigrations(directory) {
  const filenames = readdirSync(directory).filter((name) => name.endsWith('.sql')).sort();
  if (filenames.length === 0) {
    throw new Error('Se requiere al menos una migración.');
  }
  return filenames.map((filename, index) => {
    const match = /^(\d{3})_[a-z0-9_]+\.sql$/.exec(filename);
    const version = Number(match?.[1]);
    if (version !== index + 1) {
      throw new Error(`Numeración o nombre de migración inválido: ${filename}`);
    }
    return { filename, version, sql: readFileSync(new URL(filename, directory), 'utf8') };
  });
}

function migrate(database, migrations) {
  database.exec('BEGIN IMMEDIATE');
  try {
    const currentId = database.prepare('PRAGMA application_id').get().application_id;
    if (currentId !== applicationId) {
      const userObjects = database.prepare(
        "SELECT count(*) AS total FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*'",
      ).get().total;
      if (currentId !== 0 || userObjects !== 0) {
        throw new Error('El archivo no corresponde a una base de PcLabTracker.');
      }
    }

    database.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        filename TEXT NOT NULL UNIQUE,
        applied_at TEXT NOT NULL
      ) STRICT
    `);
    const applied = database.prepare(
      'SELECT version, filename FROM schema_migrations ORDER BY version',
    ).all();
    if (applied.some(({ version, filename }, index) => (
      migrations[index]?.version !== version || migrations[index]?.filename !== filename
    ))) {
      throw new Error('La base tiene un historial de migraciones incompatible.');
    }

    const record = database.prepare(
      'INSERT INTO schema_migrations (version, filename, applied_at) VALUES (?, ?, ?)',
    );
    for (const { version, filename, sql } of migrations.slice(applied.length)) {
      database.exec(sql);
      record.run(version, filename, new Date().toISOString());
    }
    const migratedId = database.prepare('PRAGMA application_id').get().application_id;
    if (migratedId !== applicationId) {
      throw new Error('La migración inicial no identificó el archivo de PcLabTracker.');
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}

export function openDatabase(filename, directory = migrationsDirectory) {
  const migrations = readMigrations(directory);
  if (filename !== ':memory:') {
    mkdirSync(dirname(filename), { recursive: true });
  }
  const database = new DatabaseSync(filename, {
    enableForeignKeyConstraints: true,
    timeout: 250,
  });
  try {
    migrate(database, migrations);
    if (filename !== ':memory:') {
      const { journal_mode: journalMode } = database.prepare('PRAGMA journal_mode = WAL').get();
      if (journalMode !== 'wal') {
        throw new Error('No se pudo habilitar WAL en el archivo local.');
      }
    }
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

export function getSchemaVersion(database) {
  return database.prepare('SELECT max(version) AS version FROM schema_migrations').get().version;
}
