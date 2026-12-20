import { once } from 'node:events';
import { createApp } from './app.js';
import { readConfig } from './config.js';
import { openDatabase } from './database.js';

const { databasePath, host, port, webDirectory } = readConfig();
const database = openDatabase(databasePath);
const server = createApp(database, { webDirectory }).listen(port, host);
try {
  await once(server, 'listening');
} catch (error) {
  database.close();
  throw error;
}

const urlHost = host.includes(':') ? `[${host}]` : host;
console.log(`PcLabTracker disponible en http://${urlHost}:${port}`);

function shutdown() {
  server.close((error) => {
    database.close();
    if (error) {
      console.error('No se pudo cerrar el servidor de forma ordenada.');
      process.exitCode = 1;
    }
  });
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
