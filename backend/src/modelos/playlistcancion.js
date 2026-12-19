import { DataTypes } from 'sequelize';
import { db } from '../db.js';
// [IA] inicio
// ia/2026-12-15_carlitos1009-udp_tabla-playlistcancion.md
export const playlistcancion = db.define('playlistcancion',
{id:
{
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
},
  playlistId:
 {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'playlist_id'
  },
  cancionId:
  {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'cancion_id'
  }
},
  {
  tableName: 'playlist_canciones',
  underscored: true
  });
// [IA] fin