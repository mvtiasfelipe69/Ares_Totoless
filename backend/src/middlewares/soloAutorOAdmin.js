import { Playlist } from '../modelos/Playlist.js';
// [IA] inicio
// ia/2026-12-18_carlitos1009-udp_middleware-solo-autor-o-admin.md
export async function soloAutorOAdmin(req, res, next)
{
  try 
  {
    const usuario = req.usuario || req.user;
    if(!usuario)
    {
      return res.status(401).json({
        error: 'No autenticado',
        message: 'Debes iniciar sesión para acceder a este recurso.'
      });
    }
    const playlist = await Playlist.findByPk(req.params.id);
    if(!playlist)
    {
      return res.status(404).json({
        error: 'No encontrado',
        message: 'La playlist no existe.'
      });
    }
    const esAdmin = usuario.rol === 'admin' || usuario.role === 'admin';
    const esAutor = String(playlist.usuarioId) === String(usuario.id);
    if(!esAdmin && !esAutor)
    {
      return res.status(403).json({
        error: 'Acceso denegado',
        message: 'No tienes permisos para administrar esta playlist.'
      });
    }
    req.playlist = playlist;
    return next();
  } catch (err) {
    return next(err);
  }
}
// [IA] fin