// [IA] inicio · ia/2026-12-19_yisuscrist67_registro.md
import bcrypt from 'bcryptjs';
import { Usuario } from '../modelos/Usuarios.js';           
import { firmarToken } from '../utils/token.js';
import { limpiarRegistro, validarRegistro } from '../utils/validacion.js';
import { usuarioPrivado } from '../utils/serializar.js';

export const registrar = async (req, res) => {
  try {
    const datos = limpiarRegistro(req.body);
    const errores = validarRegistro(datos);

    if (Object.keys(errores).length > 0){
      return res.status(422).json({ error: 'Datos inválidos', errores });
    }

    const existe = await Usuario.findOne({ where : {correo: datos.correo}});
    if (existe) {
      return res.status(409).json({ error: 'el correo ya esta registrado' });
    }

    const passwordHash = await bcrypt.hash(datos.password,10);
    const usuario = await Usuario.create({ 
      nombre: datos.nombre,
      correo: datos.correo,
      passwordHash: passwordHash,
    });

    const token = firmarToken(usuario);
    return res.status(201).json({ token, usuario: usuarioPrivado(usuario) });
  } catch (e) {
    return res.status(500).json({ error: 'Error interno' });
  }
};
// [IA] fin