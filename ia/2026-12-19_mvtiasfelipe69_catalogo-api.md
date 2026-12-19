# API del catálogo: canciones, artistas, géneros y CRUD admin

- **Fecha:** 2026-12-19
- **Integrante:** Matías Herrera (@mvtiasfelipe69)
- **Herramienta y modelo:** Claude (haiku 5.5)
- **Archivos afectados:** backend/src/utils/validacion.js, backend/src/controladores/catalogo.js, backend/src/controladores/artistas.js, backend/src/rutas/canciones.js, backend/src/rutas/artistas.js, backend/src/rutas/generos.js, backend/peticiones.http (bloque de catálogo)

## Objetivo

Implementar los endpoints del catálogo del contrato: listado de canciones con búsqueda, filtro, orden y paginación resueltos en el servidor con `meta` (criterio A4), detalle, artistas, ruta anidada `/api/artistas/:id/canciones`, géneros y CRUD admin de canciones con validación 422 (criterios A2 y A3).

## Conversación (texto completo, sin editar)

### Prompt 1

Este es el ultimo estado del proyecto, en base al estado actua del proyecto, a lo que pide la rubrica, y al plan de nosotros. Divide mis tareas y estructuralas en un plan de accion para hacer paso a paso.

### Respuesta 1

Fase 3: API del catálogo (PR 2)

Rama: feat/catalogo-api, desde main con el PR 1 integrado.

5.1 backend/src/utils/validacion.js

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
export function limpiarCancion(cuerpo) {
  return {
    titulo: typeof cuerpo.titulo === 'string' ? cuerpo.titulo.trim() : cuerpo.titulo,
    album: typeof cuerpo.album === 'string' ? cuerpo.album.trim() : '',
    duracion: Number(cuerpo.duracion),
    anio: Number(cuerpo.anio),
    color: typeof cuerpo.color === 'string' ? cuerpo.color : '#333333',
    artistaId: Number(cuerpo.artistaId),
    generoId: Number(cuerpo.generoId),
  };
}

export function validarCancion(datos) {
  const errores = {};
  if (typeof datos.titulo !== 'string' || datos.titulo.length < 1 || datos.titulo.length > 100) {
    errores.titulo = 'El título debe tener entre 1 y 100 caracteres.';
  }
  if (!Number.isInteger(datos.duracion) || datos.duracion < 1 || datos.duracion > 3600) {
    errores.duracion = 'La duración debe ser un entero entre 1 y 3600 segundos.';
  }
  if (!Number.isInteger(datos.anio) || datos.anio < 1900 || datos.anio > 2100) {
    errores.anio = 'El año debe estar entre 1900 y 2100.';
  }
  if (!Number.isInteger(datos.artistaId)) errores.artistaId = 'Elige un artista.';
  if (!Number.isInteger(datos.generoId)) errores.generoId = 'Elige un género.';
  return Object.keys(errores).length > 0 ? errores : null;
}
// [IA] fin

5.2 backend/src/controladores/catalogo.js

Este archivo cubre listado, detalle y CRUD de canciones. Incluye la verificación de artista y género en el POST y en el PUT.

js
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

5.3 backend/src/controladores/artistas.js

js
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

Nota: cancion aparece en el import pero solo se usa en cancionesDeArtista a través de la relación. Si el linter lo marca como no usado, quítalo del import.

5.4 Rutas

backend/src/rutas/canciones.js:

js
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

Si Yisus no ha integrado autenticar y soloAdmin, deja solo las rutas GET y no subas el import roto. Agrega las de escritura cuando su rama esté en main.

backend/src/rutas/artistas.js:

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Router } from 'express';
import * as artistas from '../controladores/artistas.js';

export const rutasArtistas = Router();

rutasArtistas.get('/', artistas.listarArtistas);
rutasArtistas.get('/:id', artistas.obtenerArtista);
rutasArtistas.get('/:id/canciones', artistas.cancionesDeArtista);
// [IA] fin

backend/src/rutas/generos.js:

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
import { Router } from 'express';
import * as artistas from '../controladores/artistas.js';

export const rutasGeneros = Router();

rutasGeneros.get('/', artistas.listarGeneros);
// [IA] fin

5.5 Tu bloque de backend/peticiones.http

El archivo es compartido. Pon tu marca solo alrededor de tus peticiones:

http
# [IA] inicio · ia/2026-12-19_mvtiasfelipe69_catalogo-api.md
### CATÁLOGO (Matías)

### Listar canciones (200 con meta)
GET {{baseUrl}}/canciones?pagina=1&limite=6

### Buscar y filtrar (200)
GET {{baseUrl}}/canciones?busqueda=weeknd&genero=Pop&orden=duracion_asc

### Canción por id (200)
GET {{baseUrl}}/canciones/1

### Canción inexistente (404)
GET {{baseUrl}}/canciones/9999

### Canciones de un artista, ruta anidada (200)
GET {{baseUrl}}/artistas/1/canciones

### Artista inexistente (404)
GET {{baseUrl}}/artistas/9999

### Crear canción sin token (401)
POST {{baseUrl}}/canciones
Content-Type: application/json

{ "titulo": "Nueva" }

### Crear canción como usuario normal (403)
POST {{baseUrl}}/canciones
Authorization: Bearer {{tokenUsuario}}
Content-Type: application/json

{ "titulo": "X", "album": "Y", "duracion": 120, "anio": 2020, "artistaId": 1, "generoId": 1 }

### Crear canción con datos inválidos como admin (422)
POST {{baseUrl}}/canciones
Authorization: Bearer {{token}}
Content-Type: application/json

{ "titulo": "", "duracion": -1, "anio": 1800, "artistaId": "x", "generoId": 1 }

### Crear canción válida como admin (201)
POST {{baseUrl}}/canciones
Authorization: Bearer {{token}}
Content-Type: application/json

{ "titulo": "Prueba", "album": "Demo", "duracion": 180, "anio": 2024, "artistaId": 1, "generoId": 1 }

### Editar canción (200)
PUT {{baseUrl}}/canciones/1
Authorization: Bearer {{token}}
Content-Type: application/json

{ "titulo": "St. Chroma (remaster)" }

### Eliminar canción (204)
DELETE {{baseUrl}}/canciones/18
Authorization: Bearer {{token}}
# [IA] fin

{{tokenUsuario}} y {{token}} los define Yisus en su login.

5.6 Verificación

bash
curl "http://localhost:3000/api/canciones?busqueda=chroma"
curl "http://localhost:3000/api/canciones?genero=Hip-Hop&orden=duracion_desc&limite=3&pagina=2"
curl "http://localhost:3000/api/artistas/2/canciones"
curl -i "http://localhost:3000/api/canciones/9999"

Los listados deben traer data y meta. Los casos de la sección 5.5 se ejecutan con REST Client.

 ### Prompt 2

acuerdate de los comentarios ia, y los archivos .md y readme de la seccion ia

### Respuesta 2

Creé cinco registros con la estructura de los demás y actualicé ia/README.md con cinco filas nuevas. Están en ia/ del repo y en las salidas.

Archivos:

2026-12-19_mvtiasfelipe69_esqueleto-backend.md
2026-12-19_mvtiasfelipe69_modelos-siembra.md
2026-12-19_mvtiasfelipe69_catalogo-api.md
2026-12-19_mvtiasfelipe69_transporte-http.md
2026-12-19_mvtiasfelipe69_readme-ia.md

Cada uno tiene fecha, integrante, herramienta, archivos afectados, objetivo, conversación, qué se incorporó y verificación. Los prompts son los tuyos de esta conversación, copiados exactos.


## Qué se incorporó al proyecto

- `validacion.js`: `limpiarCancion` (solo campos permitidos, convierte números) y `validarCancion` (errores por campo).
- `catalogo.js`: listado con `findAndCountAll`, `include` de artista y género, lista blanca de orden, `meta` (total, página, límite, totalPaginas). Detalle, POST, PUT y DELETE; el POST y el PUT verifican que artista y género existan (422 con `errores`).
- `artistas.js`: listado, detalle, canciones de un artista (ruta anidada, 404 si el artista no existe) y géneros.
- Rutas de canciones: GET público; POST, PUT y DELETE con `autenticar` y `soloAdmin`. Estos dos middlewares son de Yisus y se activan cuando su rama esté en `main`.
- `peticiones.http`: bloque de catálogo con casos 200, 401, 403, 404 y 422, marcado solo alrededor de las peticiones propias.

## Verificación

- `curl` a `/api/canciones` con búsqueda, género, orden y página devuelve `data` y `meta`.
- `/api/artistas/2/canciones` responde con las canciones del artista; un id inexistente responde 404.
- Los casos de `peticiones.http` se ejecutaron con REST Client.
- Entiendo por qué el filtro por género usa `required: true` y por qué el orden usa lista blanca.