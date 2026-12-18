import express from 'express';
import playlistsRutas from './rutas/playlistsRutas.js';
// [IA] inicio
// ia/2026-12-18_carlitos1009-udp_endpoints-canciones-playlist.md
const app = express();
app.use(express.json());
app.use('/api/playlists', playlistsRutas);
app.use((err, req, res, next) => 
{
  console.error(err);
  return res.status(500).json({
    error: 'Error interno',
    message: 'Ocurrió un error inesperado en el servidor.'
  });
});
export default app;
// [IA] fin