// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Op } from 'sequelize';
import { Cancion, Artista, Genero } from '../modelos/index.js';
import { validarCancion, limpiarCancion } from '../utils/validacion.js';

const ORDENES = {
  titulo_asc: [['titulo', 'ASC']],
  titulo_desc: [['titulo', 'DESC']],
  duracion_asc: [['duracion', 'ASC']],
  duracion_desc: [['duracion', 'DESC']],
};

const INCLUIR = [
  { model: Artista, as: 'artista', attributes: ['id', 'nombre'] },
  { model: Genero, as: 'genero', attributes: ['id', 'nombre'] },
];

// Devuelve los errores de referencia (artista o género inexistente).
async function revisarReferencias(datos, errores) {
  if (!errores.artistaId && !(await Artista.findByPk(datos.artistaId))) errores.artistaId = 'El artista no existe.';
  if (!errores.generoId && !(await Genero.findByPk(datos.generoId))) errores.generoId = 'El género no existe.';
  return errores;
}

// GET /api/canciones?busqueda=&genero=&orden=&pagina=&limite=
export async function listarCanciones(req, res) {
  const busqueda = String(req.query.busqueda ?? '').trim();
  const genero = String(req.query.genero ?? '').trim();
  const orden = Object.hasOwn(ORDENES, req.query.orden) ? req.query.orden : 'titulo_asc';
  const pagina = Math.max(1, Number.parseInt(req.query.pagina, 10) || 1);
  const limite = Math.min(50, Math.max(1, Number.parseInt(req.query.limite, 10) || 6));

  const where = busqueda
    ? {
        [Op.or]: [
          { titulo: { [Op.like]: `%${busqueda}%` } },
          { '$artista.nombre$': { [Op.like]: `%${busqueda}%` } },
        ],
      }
    : {};

  const { rows, count } = await Cancion.findAndCountAll({
    where,
    include: [
      { model: Artista, as: 'artista', attributes: ['id', 'nombre'] },
      {
        model: Genero,
        as: 'genero',
        attributes: ['id', 'nombre'],
        ...(genero && { where: { nombre: genero }, required: true }),
      },
    ],
    order: ORDENES[orden],
    limit: limite,
    offset: (pagina - 1) * limite,
    distinct: true,
    subQuery: false,
  });

  res.json({
    data: rows,
    meta: { total: count, pagina, limite, totalPaginas: Math.max(1, Math.ceil(count / limite)) },
  });
}

// GET /api/canciones/:id
export async function obtenerCancion(req, res) {
  const cancion = await Cancion.findByPk(req.params.id, { include: INCLUIR });
  if (!cancion) return res.status(404).json({ error: 'La canción no existe.' });
  res.json({ data: cancion });
}

// POST /api/canciones (admin)
export async function crearCancion(req, res) {
  const datos = limpiarCancion(req.body ?? {});
  const errores = await revisarReferencias(datos, validarCancion(datos) ?? {});
  if (Object.keys(errores).length > 0) {
    return res.status(422).json({ error: 'Revisa los datos de la canción.', errores });
  }
  const cancion = await Cancion.create(datos);
  await cancion.reload({ include: INCLUIR });
  res.status(201).json({ data: cancion });
}

// PUT /api/canciones/:id (admin)
export async function actualizarCancion(req, res) {
  const cancion = await Cancion.findByPk(req.params.id);
  if (!cancion) return res.status(404).json({ error: 'La canción no existe.' });

  const actual = cancion.get({ plain: true });
  const datos = { ...actual, ...limpiarCancion({ ...actual, ...req.body }) };
  const errores = await revisarReferencias(datos, validarCancion(datos) ?? {});
  if (Object.keys(errores).length > 0) {
    return res.status(422).json({ error: 'Revisa los datos de la canción.', errores });
  }
  await cancion.update(datos);
  await cancion.reload({ include: INCLUIR });
  res.json({ data: cancion });
}

// DELETE /api/canciones/:id (admin)
export async function eliminarCancion(req, res) {
  const cancion = await Cancion.findByPk(req.params.id);
  if (!cancion) return res.status(404).json({ error: 'La canción no existe.' });
  await cancion.destroy();
  res.status(204).end();
}
// [IA] fin