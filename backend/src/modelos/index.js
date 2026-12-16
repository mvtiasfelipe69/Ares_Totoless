import { Playlist } from './Playlist.js';
import { playlistcancion } from './playlistcancion.js';
// [IA] inicio
// ia/2026-12-15_carlitos1009-udp_asociaciones-playlist.md
export function configasociacionesplaylists(Usuario, Cancion) 
{
Usuario.hasMany(Playlist,
 {
    foreignKey: 'usuarioId',
    as: 'playlists'
  });
  Playlist.belongsTo(Usuario,
  {
    foreignKey: 'usuarioId',
    as: 'usuario'
  });
  Playlist.belongsToMany(Cancion,
 {
    through: playlistcancion,
    foreignKey: 'playlist_id',
    otherKey: 'cancion_id',
    as: 'canciones'
  });
  Cancion.belongsToMany(Playlist,
  {
    through: playlistcancion,
    foreignKey: 'cancion_id',
    otherKey: 'playlist_id',
    as: 'playlists'
  });
}
// [IA] fin