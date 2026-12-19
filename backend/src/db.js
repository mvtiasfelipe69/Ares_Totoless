// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Sequelize } from 'sequelize';
import { config } from './config.js';

// La ruta es relativa a backend/, sin importar desde dónde se ejecute node.
const archivo = resolve(import.meta.dirname, '..', config.dbArchivo);
mkdirSync(dirname(archivo), { recursive: true });

export const db = new Sequelize({
  dialect: 'sqlite',
  storage: archivo,
  logging: false,
});
// [IA] fin