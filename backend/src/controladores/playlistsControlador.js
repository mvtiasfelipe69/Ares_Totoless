import { Playlist, Usuario, Cancion } from '../modelos/index.js';
// [IA] inicio
// ia/2026-12-18_carlitos1009-udp_crud-playlists.md
export async function listarPlaylists(req, res, next)
{
  try 
  {
    const playlists = await Playlist.findAll(
     {
        include: [
          { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'email'] },
          { model: Cancion, as: 'canciones' }
        ]
      });
    return res.status(200).json({ data: playlists });
  } catch (err) {
    return next(err);
  }
}
export async function obtenerPlaylistPorId(req, res, next)
{
  try 
  {
    const playlist = await Playlist.findByPk(req.params.id,
     {
        include: [
          { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'email'] },
          { model: Cancion, as: 'canciones' }
        ]
      });
    if(!playlist)
    {
      return res.status(404).json({
        error: 'No encontrado',
        message: 'La lista de reproducción no existe.'
      });
    }
    return res.status(200).json({ data: playlist });
  } catch (err) {
    return next(err);
  }
}
export async function crearPlaylist(req, res, next)
{
  try 
  {
    const { nombre, descripcion = '', cancionesIds = [] } = req.body;
    if(!nombre || typeof nombre !== 'string' || !nombre.trim())
    {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'El campo nombre es obligatorio.'
      });
    }
    const usuario = req.usuario || req.user;
    const creada = await Playlist.create(
     {
        nombre: nombre.trim(),
        descripcion: descripcion ?? '',
        usuarioId: usuario.id
      });
    if(Array.isArray(cancionesIds) && cancionesIds.length > 0)
    {
      await creada.setCanciones(cancionesIds);
    }
    return res.status(201).json({ data: creada });
  } catch (err) {
    return next(err);
  }
}
export async function actualizarPlaylist(req, res, next)
{
  try 
  {
    const { nombre, descripcion, cancionesIds } = req.body;
    const playlist = req.playlist;
    if(nombre !== undefined)
    {
      if(typeof nombre !== 'string' || !nombre.trim())
      {
        return res.status(400).json({
          error: 'Datos inválidos',
          message: 'El campo nombre no puede estar vacío.'
        });
      }
      playlist.nombre = nombre.trim();
    }
    if(descripcion !== undefined)
    {
      playlist.descripcion = descripcion;
    }
    await playlist.save();
    if(Array.isArray(cancionesIds))
    {
      await playlist.setCanciones(cancionesIds);
    }
    return res.status(200).json({ data: playlist });
  } catch (err) {
    return next(err);
  }
}
export async function eliminarPlaylist(req, res, next)
{
  try {
    const idEliminado = req.playlist.id;
    await req.playlist.destroy();
    return res.status(200).json({
      message: 'Lista de reproducción eliminada.',
      deletedId: idEliminado
    });
  } catch (err) {
    return next(err);
  }
}
// [IA] fin