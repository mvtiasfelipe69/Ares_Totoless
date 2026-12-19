// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Genero = db.define(
  'Genero',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    color: { type: DataTypes.STRING(9), allowNull: false },
  },
  { tableName: 'generos', timestamps: false },
);
// [IA] fin