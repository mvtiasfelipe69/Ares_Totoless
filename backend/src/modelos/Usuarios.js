import { DataTypes } from 'sequelize';
import { db } from '../db.js';

// [IA] inicio · ia/2026-12-15_yisuscrist67_modelo-usuario.md
export const Usuario = db.define('Usuario', {
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { len: [2, 40] },
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: { msg: 'ingresa un correo valido' },
    },
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  rol: {
    type: DataTypes.ENUM('usuario', 'admin'),
    defaultValue: 'usuario',
  },
  plan: {
    type: DataTypes.ENUM('gratis', 'premium'),
    defaultValue: 'gratis',
  },
}, {
  // aquí van el defaultScope y el scope conPassword (los vemos después)
});
// [IA] fin