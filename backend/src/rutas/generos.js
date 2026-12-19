// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Router } from 'express';
import * as artistas from '../controladores/artistas.js';

export const rutasGeneros = Router();

rutasGeneros.get('/', artistas.listarGeneros);
// [IA] fin