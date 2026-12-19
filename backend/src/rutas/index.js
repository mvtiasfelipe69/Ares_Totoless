// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import { Router } from 'express';
import { rutasCanciones } from './canciones.js';
import { rutasArtistas } from './artistas.js';
import { rutasGeneros } from './generos.js';

export const rutas = Router();

rutas.use('/canciones', rutasCanciones);
rutas.use('/artistas', rutasArtistas);
rutas.use('/generos', rutasGeneros);

// Activar cuando se integren las ramas correspondientes:
// rutas.use('/auth', rutasAuth);           (Yisus)
// rutas.use('/usuarios', rutasUsuarios);   (Yisus)
// rutas.use('/playlists', rutasPlaylists); (Carlos)
// [IA] fin