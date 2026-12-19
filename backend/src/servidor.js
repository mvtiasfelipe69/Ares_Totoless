// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import { app } from './app.js';
import { db } from './db.js';
import { config } from './config.js';
import './modelos/index.js';

try {
  await db.authenticate();
} catch (error) {
  console.error('No se pudo abrir la base de datos:', error.message);
  process.exit(1);
}

app.listen(config.puerto, () => {
  console.log(`API en http://localhost:${config.puerto}/api`);
});
// [IA] fin