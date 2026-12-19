# Modelo Playlist con Sequelize para la primera parte
**Fecha:** 2026-12-15
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** Gemini
**Archivos afectados:** backend/src/modelos/Playlist.js (líneas 4-28)

## Objetivo
Definir el modelo Sequelize de `Playlist` (`nombre`, `descripcion` y clave primaria/timestamps configurados) para la base de datos del backend en la primera parte.

## Conversación (texto completo, sin editar)
### Prompt 1
necesito definir el modelo playlist en sequelize con db.define , incluyendo id autoincremental , nombre obligatorio (entre 2 y 100 caracteres) y descripcion opcional con valor por defecto vacio , usando tableName: 'playlists' y underscored: true

### Respuesta 1
Aquí tienes la definición del modelo Playlist con db.define en Sequelize cumpliendo todos los requisitos solicitados:

JavaScript
const { DataTypes } = require('sequelize');

module.exports = (db) => {
  const Playlist = db.define(
    'Playlist',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'El nombre de la playlist no puede estar vacío.',
          },
          len: {
            args: [2, 100],
            msg: 'El nombre de la playlist debe tener entre 2 y 100 caracteres.',
          },
        },
      },
      descripcion: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: '',
      },
    },
    {
      tableName: 'playlists',
      underscored: true,
      timestamps: true, // Genera created_at y updated_at por underscored: true
    }
  );

  return Playlist;
};
Puntos clave de la configuración
id autoincremental: Definido como DataTypes.INTEGER con primaryKey: true y autoIncrement: true.

nombre obligatorio (2 a 100 caracteres): Usa allowNull: false a nivel de esquema/BD y las validaciones notEmpty y len: [2, 100] en Sequelize para rechazar cadenas vacías o fuera de rango antes de insertar.

descripcion opcional por defecto vacía: Usa allowNull: true y defaultValue: '', asegurando que si no envías el campo, se guarde "" en lugar de null.

tableName y underscored: Fija el nombre exacto de la tabla en 'playlists' y convierte automáticamente nombres de campos generados por Sequelize (como createdAt y updatedAt) a snake_case (created_at, updated_at).

## Qué se incorporó al proyecto
Se creó `backend/src/modelos/Playlist.js` con la definición del modelo `Playlist` y sus validaciones de `nombre` y `descripcion`.

## Verificación
Se revisó la sintaxis de `db.define` con `DataTypes` y la importación de `db` desde `../db.js`, dejando la asociación `usuarioId` lista para declararse en `modelos/index.js`.