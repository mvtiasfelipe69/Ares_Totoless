# Tabla intermedia playlistcancion con Sequelize para la primera parte
**Fecha:** 2026-12-15
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** Gemini
**Archivos afectados:** backend/src/modelos/playlistcancion.js (líneas 4-28)

## Objetivo
Definir la tabla intermedia `playlistcancion` (`id`, `playlistId` y `cancionId`) en Sequelize para vincular playlists y canciones en la primera parte.

## Conversación (texto completo, sin editar)
### Prompt 1
En un proyecto con sequelize necesito crear una tabla que me permita relacionar playlists con canciones , podrias mostrarme un ejemplo sencillo de como hacerlo usando `db.define` ? para entender como es su estructura

### Respuesta 1
Para relacionar **playlists** y **canciones** en una relación muchos a muchos (`N:M`), se crea una tabla intermedia (o *join table*) con `db.define` que almacene las claves foráneas de ambos modelos.

### Ejemplo de tabla intermedia con `db.define`

```javascript
const { DataTypes } = require('sequelize');

module.exports = (db) => {
  const PlaylistCancion = db.define(
    'PlaylistCancion',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      playlistId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'playlists', // Nombre de la tabla (tableName)
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      cancionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'canciones', // Nombre de la tabla de canciones
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
    },
    {
      tableName: 'playlist_canciones',
      underscored: true, // Convierte playlistId -> playlist_id y cancionId -> cancion_id en la BD
      indexes: [
        {
          unique: true,
          fields: ['playlist_id', 'cancion_id'], // Evita duplicar la misma canción en la misma playlist
        },
      ],
    }
  );

  return PlaylistCancion;
};

```

### Cómo se conecta con `Playlist` y `Cancion`

Definir el modelo no basta por sí solo: hay que vincularlo con `belongsToMany` para que Sequelize sepa cómo consultar y asociar registros:

```javascript
// Relación N:M usando la tabla intermedia definida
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

```

### Estructura clave de esta tabla

* **Claves foráneas (`playlistId` y `cancionId`):** Apuntan a `playlists.id` y `canciones.id`. Con `underscored: true`, Sequelize crea las columnas en la base de datos como `playlist_id` y `cancion_id`.
* **`onDelete: 'CASCADE'`:** Si se elimina una playlist o una canción, se borran automáticamente sus filas vinculadas en `playlist_canciones`.
* **Índice único compuesto:** Evita que una misma canción se agregue dos veces a la misma playlist. Si en tu app sí permites canciones repetidas (por ejemplo, en playlists ordenadas), puedes quitar ese `unique: true` y agregar un campo `orden` (`DataTypes.INTEGER`).

## Qué se incorporó al proyecto
Se creó `backend/src/modelos/playlistcancion.js` con la definición del modelo de unión entre playlists y canciones.

## Verificación
Se verificaron los nombres de campos en camelCase (`playlistId`, `cancionId`), los nombres de columna en snake_case (`playlist_id`, `cancion_id`) y la importación de `db`.