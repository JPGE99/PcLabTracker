import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

export function readConfig(environment = process.env) {
  const portInput = environment.PCLAB_PORT ?? '3000';
  const port = Number(portInput);
  if (!/^\d+$/.test(portInput) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PCLAB_PORT debe ser un entero de 1 a 65535.');
  }
  const host = environment.PCLAB_HOST ?? '127.0.0.1';
  if (host !== '127.0.0.1' && host !== '::1' && host !== 'localhost') {
    throw new Error('F03 requiere una dirección local de loopback.');
  }
  const dbPath = environment.PCLAB_DB_PATH ?? '.data/pclabtracker.sqlite';
  if (dbPath.trim() === '' || dbPath === ':memory:') {
    throw new Error('PCLAB_DB_PATH debe identificar un archivo SQLite persistente.');
  }

  return {
    port,
    host,
    databasePath: resolve(root, dbPath),
    webDirectory: resolve(root, 'dist/pclabtracker/browser'),
  };
}
