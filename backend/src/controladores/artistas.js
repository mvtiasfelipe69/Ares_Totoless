// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Artista, Cancion, Genero } from '../modelos/index.js';

const GENERO = { model: Genero, as: 'genero', attributes: ['id', 'nombre'] };

export async function listarArtistas(req, res) {
  const artistas = await Artista.findAll({ include: [GENERO], order: [['nombre', 'ASC']] });
  res.json({ data: artistas });
}

export async function obtenerArtista(req, res) {
  const artista = await Artista.findByPk(req.params.id, { include: [GENERO] });
  if (!artista) return res.status(404).json({ error: 'El artista no existe.' });
  res.json({ data: artista });
}

// GET /api/artistas/:id/canciones (ruta anidada, una sola consulta con include)
export async function cancionesDeArtista(req, res) {
  const artista = await Artista.findByPk(req.params.id, { attributes: ['id'] });
  if (!artista) return res.status(404).json({ error: 'El artista no existe.' });

  const canciones = await Cancion.findAll({
    where: { artistaId: artista.id },
    include: [GENERO],
    order: [['titulo', 'ASC']],
  });
  res.json({ data: canciones });
}

export async function listarGeneros(req, res) {
  const generos = await Genero.findAll({ order: [['nombre', 'ASC']] });
  res.json({ data: generos });
}
// [IA] fin