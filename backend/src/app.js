// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { rutas } from './rutas/index.js';
import { rutaNoEncontrada, manejarErrores } from './middlewares/errores.js';
// [IA] fin

// [IA] inicio · ia/2026-12-18_carlitos1009-udp_endpoints-canciones-playlist.md
import playlistsRutas from './rutas/playlistsRutas.js';
// [IA] fin

export const app = express();

app.use(cors({ origin: config.origenes }));
app.use(express.json({ limit: '100kb' }));

app.use('/api/playlists', playlistsRutas);
app.use('/api', rutas);

app.use(rutaNoEncontrada); // después de todas las rutas
app.use(manejarErrores);   // al final

export default app;