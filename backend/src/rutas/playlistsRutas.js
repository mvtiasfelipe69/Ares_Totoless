import { Router } from 'express';
import 
{
  listarPlaylists,
  obtenerPlaylistPorId,
  crearPlaylist,
  actualizarPlaylist,
  eliminarPlaylist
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

export default router;
// [IA] fin