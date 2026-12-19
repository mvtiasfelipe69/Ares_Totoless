// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Artista = db.define(
  'Artista',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(80), allowNull: false },
    pais: { type: DataTypes.STRING(60), allowNull: false },
    bio: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    oyentes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    color: { type: DataTypes.STRING(9), allowNull: false },
  },
  { tableName: 'artistas', timestamps: false },
);
// [IA] fin