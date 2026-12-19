import { Router } from 'express';
import 
{
  listarPlaylists,
  obtenerPlaylistPorId,
  crearPlaylist,
  actualizarPlaylist,
  eliminarPlaylist,
  agregarCancionAPlaylist,
  quitarCancionDePlaylist,
} from '../controladores/playlistsControlador.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAutorOAdmin } from '../middlewares/soloAutorOAdmin.js';
// [IA] inicio
// ia/2026-12-18_carlitos1009-udp_crud-playlists.md
const router = Router();

router.get('/', listarPlaylists);
router.get('/:id', obtenerPlaylistPorId);
router.post('/', autenticar, crearPlaylist);
router.put('/:id', autenticar, soloAutorOAdmin, actualizarPlaylist);
router.patch('/:id', autenticar, soloAutorOAdmin, actualizarPlaylist);
router.delete('/:id', autenticar, soloAutorOAdmin, eliminarPlaylist);
// [IA] fin
// [IA] inicio
// ia/2026-12-18_carlitos1009-udp_endpoints-canciones-playlist.md
router.post('/:id/canciones/:cancionId', autenticar, soloAutorOAdmin, agregarCancionAPlaylist);
router.delete('/:id/canciones/:cancionId', autenticar, soloAutorOAdmin, quitarCancionDePlaylist);
// [IA] fin
export default router;
