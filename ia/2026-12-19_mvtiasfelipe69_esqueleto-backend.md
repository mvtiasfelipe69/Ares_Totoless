# Esqueleto del backend: Express, configuración por .env, SQLite, CORS y errores

- **Fecha:** 2026-12-19
- **Integrante:** Matías Herrera (@mvtiasfelipe69)
- **Herramienta y modelo:** Claude (haiku 5.5)
- **Archivos afectados:** backend/package.json, backend/.env.example, backend/README.md, backend/src/config.js, backend/src/db.js, backend/src/app.js, backend/src/servidor.js, backend/src/middlewares/errores.js, backend/src/rutas/index.js, backend/src/controladores/playlistsControlador.js (corrección de imports), backend/src/rutas/playlistsRutas.js (corrección de coma en el import), mocks/playlists.json (corrección de comas), .gitignore

## Objetivo

Crear el esqueleto del backend (Hito 1, criterio A1) para que el resto del equipo pueda montar sus módulos sobre él: servidor Express, configuración desde variables de entorno, conexión a SQLite con Sequelize, CORS limitado al origen del frontend, 404 y errores en JSON. Además, corregir los errores de sintaxis que dejó el código de playlists en `main` para que el servidor arranque.

## Conversación (texto completo, sin editar)

### Prompt 1

Este es el ultimo estado del proyecto, en base al estado actua del proyecto, a lo que pide la rubrica, y al plan de nosotros. Divide mis tareas y estructuralas en un plan de accion para hacer paso a paso.

### Respuesta 1

Fase 1: esqueleto del backend (PR 1)

Rama: feat/backend-esqueleto.

Estructura objetivo:

backend/
├── package.json
├── package-lock.json
├── .env.example
├── README.md
├── peticiones.http         (compartido)
├── datos/                  (generado, no se sube)
├── scripts/sembrar.js
└── src/
    ├── config.js
    ├── db.js
    ├── app.js
    ├── servidor.js
    ├── middlewares/errores.js
    ├── modelos/ (Genero, Artista, Cancion, index)
    ├── controladores/ (catalogo, artistas)
    ├── rutas/ (index, canciones, artistas, generos)
    └── utils/validacion.js

3.1 backend/package.json

json
{
  "name": "aresTotoless-backend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "engines": { "node": ">=22.12" },
  "scripts": {
    "dev": "node --env-file=.env --watch src/servidor.js",
    "start": "node --env-file=.env src/servidor.js",
    "sembrar": "node --env-file=.env scripts/sembrar.js"
  }
}
bash
cd backend
npm install express cors sequelize sqlite3

No se marca: es configuración generada por npm. Si lo editas a mano, la marca no aplica porque no es código de IA.

3.2 backend/.env.example

bash
# [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
PUERTO=3000
JWT_SECRETO=cambia-por-un-texto-largo-y-al-azar
JWT_EXPIRA=2h
ORIGEN_FRONTEND=http://127.0.0.1:5500,http://localhost:5500
DB_ARCHIVO=datos/app.sqlite
# [IA] fin

El puerto 5500 es el de Live Server. Justifícalo en el README: sin él, el navegador bloquea las peticiones por CORS.

bash
cp .env.example .env     # nunca se sube

3.3 backend/src/config.js

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
const obligatorias = ['JWT_SECRETO', 'ORIGEN_FRONTEND'];
const faltan = obligatorias.filter((nombre) => !process.env[nombre]);

if (faltan.length > 0) {
  console.error(`Faltan variables de entorno: ${faltan.join(', ')}.`);
  console.error('¿Copiaste .env.example como .env?');
  process.exit(1);
}

export const config = {
  puerto: Number(process.env.PUERTO) || 3000,
  jwtSecreto: process.env.JWT_SECRETO,
  jwtExpira: process.env.JWT_EXPIRA || '2h',
  origenes: process.env.ORIGEN_FRONTEND.split(',').map((o) => o.trim()),
  dbArchivo: process.env.DB_ARCHIVO || 'datos/app.sqlite',
};
// [IA] fin

3.4 backend/src/db.js

Todos dependen de este archivo. Súbelo primero dentro del PR.

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Sequelize } from 'sequelize';
import { config } from './config.js';

// La ruta es relativa a backend/, sin importar desde dónde se ejecute node.
const archivo = resolve(import.meta.dirname, '..', config.dbArchivo);
mkdirSync(dirname(archivo), { recursive: true });

export const db = new Sequelize({
  dialect: 'sqlite',
  storage: archivo,
  logging: false,
});
// [IA] fin

3.5 backend/src/middlewares/errores.js

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
export function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.path}.` });
}

// Los 4 parámetros son obligatorios aunque no se use next.
export function manejarErrores(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Ya existe un registro con esos datos.' });
  }
  if (err.name === 'SequelizeValidationError') {
    const errores = Object.fromEntries(err.errors.map((e) => [e.path, e.message]));
    return res.status(422).json({ error: 'Revisa los datos.', errores });
  }
  console.error(err);
  res.status(500).json({ error: 'Ocurrió un error inesperado.' });
}
// [IA] fin

3.6 backend/src/app.js

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { rutas } from './rutas/index.js';
import { rutaNoEncontrada, manejarErrores } from './middlewares/errores.js';

export const app = express();

app.use(cors({ origin: config.origenes }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', rutas);
app.use(rutaNoEncontrada);  // después de las rutas
app.use(manejarErrores);    // al final
// [IA] fin

3.7 backend/src/servidor.js

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import { app } from './app.js';
import { db } from './db.js';
import { config } from './config.js';
import './modelos/index.js';

try {
  await db.authenticate();
} catch (error) {
  console.error('No se pudo abrir la base de datos:', error.message);
  process.exit(1);
}

app.listen(config.puerto, () => {
  console.log(`API en http://localhost:${config.puerto}/api`);
});
// [IA] fin

3.8 backend/src/rutas/index.js

Las rutas de auth, usuarios y playlists se activan cuando Yisus y Carlos integren sus ramas. Antes no existen en main, así que dejarlas activas rompe el arranque.

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
import { Router } from 'express';
import { rutasCanciones } from './canciones.js';
import { rutasArtistas } from './artistas.js';
import { rutasGeneros } from './generos.js';

export const rutas = Router();

rutas.use('/canciones', rutasCanciones);
rutas.use('/artistas', rutasArtistas);
rutas.use('/generos', rutasGeneros);

// Activar cuando se integren las ramas correspondientes:
// rutas.use('/auth', rutasAuth);           (Yisus)
// rutas.use('/usuarios', rutasUsuarios);   (Yisus)
// rutas.use('/playlists', rutasPlaylists); (Carlos)
// [IA] fin

3.9 Correcciones sobre el código de Carlos

En backend/src/controladores/playlistsControlador.js elimina la línea duplicada:

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md
// (corrección: se eliminó el import duplicado de Playlist, Usuario y Cancion)
// [IA] fin

En backend/src/rutas/playlistsRutas.js agrega la coma faltante tras eliminarPlaylist en el import, dentro de su marca.

En mocks/playlists.json agrega las comas faltantes en los objetos de las líneas 5 a 9 y revisa que el arreglo cierre con ]. Valida:

bash
node -e "JSON.parse(require('fs').readFileSync('mocks/playlists.json','utf8')); console.log('ok')"

El JSON no admite comentarios. Explícalo en "Qué se incorporó" del registro y en el mensaje del commit.

Ojo: las marcas de Carlos (ia/2026-12-18_carlitos1009-udp_...) siguen. Tu corrección va en su propio bloque, sin borrar las suyas.

3.10 .gitignore de la raíz

Agrega tres líneas:

.env
backend/datos/
*.sqlite

No se marca: no es código. Verifica con git status que no aparece .env.

3.11 Verificación de la fase 1

bash
npm run dev
curl -i http://localhost:3000/api/no-existe

Debe responder 404 con JSON. Si npm run dev falla por imports que aún no existen (por ejemplo, rutas/canciones.js), termina primero la fase 2 de modelos, o crea los routers vacíos y márcalos.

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

- `backend/package.json`: `"type": "module"`, `engines` Node >= 22.12 y scripts `dev`, `start` y `sembrar`. Dependencias: express, cors, sequelize, sqlite3.
- `config.js`: lectura de variables de entorno con salida controlada si faltan `JWT_SECRETO` u `ORIGEN_FRONTEND`.
- `db.js`: instancia de Sequelize con SQLite; la ruta de la base es relativa a `backend/`.
- `app.js`: CORS, `express.json`, montaje de `/api`, 404 en JSON y manejador de errores al final.
- `servidor.js`: verifica la conexión a la base antes de `app.listen`.
- `middlewares/errores.js`: 404, 400 (JSON inválido), 409 (restricción única), 422 (validación de modelo) y 500 sin detalles.
- `rutas/index.js`: montaje de catálogo. Las rutas de auth, usuarios y playlists quedan comentadas hasta que sus ramas estén en `main`.
- Corrección de código de Carlos: import duplicado en `playlistsControlador.js`, coma faltante en `playlistsRutas.js` y comas faltantes en `mocks/playlists.json`. Los cambios manuales se indican en el commit. El JSON no admite comentarios, por lo que no lleva marca.
- `.gitignore`: se agregan `.env`, `backend/datos/` y `*.sqlite`.

## Verificación

- `npm run dev` arranca sin errores de sintaxis.
- `GET http://localhost:3000/api/no-existe` responde 404 en JSON.
- `mocks/playlists.json` se valida con `JSON.parse`.
- `git status` no muestra `.env` ni `datos/`.
- Entiendo el orden de los middlewares en `app.js`: las rutas van antes del 404 y el 404 antes del manejador de errores.