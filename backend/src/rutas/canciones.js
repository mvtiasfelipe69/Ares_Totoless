// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Router } from 'express';
import * as catalogo from '../controladores/catalogo.js';
import { autenticar, soloAdmin } from '../middlewares/autenticar.js'; // de Yisus

export const rutasCanciones = Router();

rutasCanciones.get('/', catalogo.listarCanciones);
rutasCanciones.get('/:id', catalogo.obtenerCancion);
rutasCanciones.post('/', autenticar, soloAdmin, catalogo.crearCancion);
rutasCanciones.put('/:id', autenticar, soloAdmin, catalogo.actualizarCancion);
rutasCanciones.delete('/:id', autenticar, soloAdmin, catalogo.eliminarCancion);
// [IA] fin