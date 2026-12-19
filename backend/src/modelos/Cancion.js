// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Cancion = db.define(
  'Cancion',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    titulo: { type: DataTypes.STRING(100), allowNull: false, validate: { len: [1, 100] } },
    album: { type: DataTypes.STRING(120), allowNull: false },
    duracion: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 3600 } },
    anio: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1900, max: 2100 } },
    color: { type: DataTypes.STRING(9), allowNull: false },
  },
  { tableName: 'canciones', timestamps: false },
);
// [IA] fin