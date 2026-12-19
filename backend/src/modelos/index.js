// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
// [IA] inicio · ia/2026-12-19_yisuscrist67_arreglo-modelos-index.md
import { Usuario } from './Usuarios.js';
// [IA] fin yisus,end
import { Genero } from './Genero.js';
import { Artista } from './Artista.js';
import { Cancion } from './Cancion.js';
// [IA] fin

// [IA] inicio · ia/2026-12-15_carlitos1009-udp_asociaciones-playlist.md
import { Playlist } from './Playlist.js';
import { playlistcancion } from './playlistcancion.js';
// [IA] fin

// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
// Un género tiene muchos artistas y muchas canciones.
Genero.hasMany(Artista, { foreignKey: { name: 'generoId', allowNull: false }, as: 'artistas' });
Artista.belongsTo(Genero, { foreignKey: { name: 'generoId', allowNull: false }, as: 'genero' });

Genero.hasMany(Cancion, { foreignKey: { name: 'generoId', allowNull: false }, as: 'canciones' });
Cancion.belongsTo(Genero, { foreignKey: { name: 'generoId', allowNull: false }, as: 'genero' });

// Un artista tiene muchas canciones. Si se borra el artista, se borran sus canciones.
Artista.hasMany(Cancion, { foreignKey: { name: 'artistaId', allowNull: false }, as: 'canciones', onDelete: 'CASCADE' });
Cancion.belongsTo(Artista, { foreignKey: { name: 'artistaId', allowNull: false }, as: 'artista' });
// [IA] fin

// [IA] inicio · ia/2026-12-15_carlitos1009-udp_asociaciones-playlist.md
export function configasociacionesplaylists(Usuario, Cancion) {
  Usuario.hasMany(Playlist, {
    foreignKey: 'usuarioId',
    as: 'playlists'
  });
  Playlist.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
  });
  Playlist.belongsToMany(Cancion, {
    through: playlistcancion,
    foreignKey: 'playlist_id',
    otherKey: 'cancion_id',
    as: 'canciones'
  });
  Cancion.belongsToMany(Playlist, {
    through: playlistcancion,
    foreignKey: 'cancion_id',
    otherKey: 'playlist_id',
    as: 'playlists'
  });
}
// [IA] fin

// [IA] inicio · ia/2026-12-19_yisuscrist67_arreglo-modelos-index.md
configasociacionesplaylists(Usuario, Cancion);

export { Genero, Artista, Cancion, Playlist, playlistcancion, Usuario };
// [IA] fin