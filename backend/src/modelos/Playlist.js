import { DataTypes } from 'sequelize';
import { db } from '../db.js';
// [IA] inicio
// ia/2026-12-15_carlitos1009-udp_modelo-playlist.md
export const Playlist = db.define('Playlist', 
{id:
{
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
},
  nombre: 
 {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: 
  {
    notEmpty: true,
    len: [2, 100]
  }
 },
  descripcion: 
  {
    type: DataTypes.TEXT,
    defaultValue: ''
  }
}, 
  {
  tableName: 'playlists',
  underscored: true
  });
// [IA] fin