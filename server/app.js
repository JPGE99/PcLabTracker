import express from 'express';
import { getSchemaVersion } from './database.js';

export function createApp(database, { webDirectory } = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/v1/health', (_request, response) => {
    response.set('Cache-Control', 'no-store');
    try {
      const schemaVersion = getSchemaVersion(database);
      if (!Number.isInteger(schemaVersion) || schemaVersion < 1) {
        return response.status(503).json({ status: 'unavailable', database: 'unavailable' });
      }
      return response.json({ status: 'ok', database: 'ready', schemaVersion });
    } catch {
      return response.status(503).json({ status: 'unavailable', database: 'unavailable' });
    }
  });

  app.use('/api', (_request, response) => {
    response.status(404).json({ error: { codigo: 'NO_ENCONTRADO', mensaje: 'Ruta no encontrada.' } });
  });
  if (webDirectory) {
    app.use(express.static(webDirectory));
  }
  return app;
}
