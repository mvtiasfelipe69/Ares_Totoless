# Asociaciones de Playlist con Sequelize para la primera parte
**Fecha:** 2026-12-15
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** Gemini
**Archivos afectados:** backend/src/modelos/index.js
## Objetivo
Configurar las asociaciones de `Playlist` (`Usuario.hasMany(Playlist)`, `Playlist.belongsTo(Usuario)` y `Playlist.belongsToMany(Cancion)` mediante `playlistcancion`) en la primera parte.
## Conversación (texto completo, sin editar)
### Prompt 1
En la parte de playlist de un proyecto necesito conectar los modelos entre sí usando sequelize , quiero que cada usuario pueda tener varias playlists y que cada playlist pueda tener varias canciones , podrias mostrarme un ejemplo sencillo en JavaScript de como hacer esas relaciones en index.js

### Respuesta 1
Aquí tienes un ejemplo sencillo de cómo conectar los modelos (`Usuario`, `Playlist`, `Cancion` y `PlaylistCancion`) en `index.js` usando Sequelize:

```javascript
const { DataTypes } = require('sequelize');
const db = require('./database'); // Tu instancia de Sequelize

const Usuario = require('./usuario')(db, DataTypes);
const Playlist = require('./playlist')(db, DataTypes);
const Cancion = require('./cancion')(db, DataTypes);
const PlaylistCancion = require('./playlistCancion')(db, DataTypes);

// 1. Relación 1:N -> Un usuario tiene varias playlists
Usuario.hasMany(Playlist, {
  foreignKey: 'usuarioId',
  as: 'playlists',
  onDelete: 'CASCADE',
});

Playlist.belongsTo(Usuario, {
  foreignKey: 'usuarioId',
  as: 'usuario',
});

// 2. Relación N:M -> Una playlist tiene varias canciones (y viceversa)
Playlist.belongsToMany(Cancion, {
  through: PlaylistCancion,
  foreignKey: 'playlistId',
  otherKey: 'cancionId',
  as: 'canciones',
});

Cancion.belongsToMany(Playlist, {
  through: PlaylistCancion,
  foreignKey: 'cancionId',
  otherKey: 'playlistId',
  as: 'playlists',
});

module.exports = {
  db,
  Usuario,
  Playlist,
  Cancion,
  PlaylistCancion,
};

```

### Qué hace cada relación

* **Usuario ↔ Playlist (`1:N`):** `Usuario.hasMany(Playlist)` y `Playlist.belongsTo(Usuario)` crean la clave foránea `usuarioId` (o `usuario_id` en la tabla si usas `underscored: true`) en `playlists`. Al consultar un usuario puedes incluir `as: 'playlists'`, y al consultar una playlist puedes incluir `as: 'usuario'`.
* **Playlist ↔ Cancion (`N:M`):** `belongsToMany` usa `PlaylistCancion` como tabla intermedia con `foreignKey: 'playlistId'` y `otherKey: 'cancionId'`, habilitando métodos como `playlist.addCancion(...)`, `playlist.getCanciones()` y consultas con `include: { association: 'canciones' }`.

### Detalles a tener en cuenta

* **Orden de carga:** Importa y define todos los modelos antes de ejecutar `hasMany`, `belongsTo` y `belongsToMany` para evitar referencias circulares o modelos no inicializados.
* **Alias (`as`):** Mantén consistentes los alias (`playlists`, `usuario`, `canciones`) cuando uses `include` en tus consultas (`Model.findAll({ include: ... })`).

## Qué se incorporó al proyecto
Se agregó la configuración de asociaciones para `Playlist` y `playlistcancion` en `backend/src/modelos/index.js`.

## Verificación
Se revisaron las claves foráneas (`usuarioId`, `playlist_id`, `cancion_id`), los alias (`playlists`, `usuario`, `canciones`) y el uso del modelo `playlistcancion`.