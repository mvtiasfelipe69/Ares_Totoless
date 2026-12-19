// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Router } from 'express';
import * as artistas from '../controladores/artistas.js';

export const rutasArtistas = Router();

rutasArtistas.get('/', artistas.listarArtistas);
rutasArtistas.get('/:id', artistas.obtenerArtista);
rutasArtistas.get('/:id/canciones', artistas.cancionesDeArtista);
// [IA] fin