# Modelos del catálogo, asociaciones y siembra desde mocks

- **Fecha:** 2026-12-19
- **Integrante:** Matías Herrera (@mvtiasfelipe69)
- **Herramienta y modelo:** Claude (haiku 5.5)
- **Archivos afectados:** backend/src/modelos/Genero.js, backend/src/modelos/Artista.js, backend/src/modelos/Cancion.js, backend/src/modelos/index.js (asociaciones del catálogo), backend/scripts/sembrar.js

## Objetivo

Definir los modelos `Genero`, `Artista` y `Cancion` con sus restricciones y relaciones (criterio B1), y sembrar la base desde los mocks del catálogo con los mismos ids para que las `cancionIds` de las playlists sigan siendo válidas (criterio B2).

## Conversación (texto completo, sin editar)

### Prompt 1

Este es el ultimo estado del proyecto, en base al estado actua del proyecto, a lo que pide la rubrica, y al plan de nosotros. Divide mis tareas y estructuralas en un plan de accion para hacer paso a paso.

### Respuesta 1

4. Fase 2: modelos y siembra (mismo PR 1)

4.1 backend/src/modelos/Genero.js

js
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

4.2 backend/src/modelos/Artista.js

js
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

4.3 backend/src/modelos/Cancion.js

js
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

4.4 backend/src/modelos/index.js

Las asociaciones van en un solo archivo. Carlos y Yisus agregan las suyas dentro de sus propias marcas.

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
import { Genero } from './Genero.js';
import { Artista } from './Artista.js';
import { Cancion } from './Cancion.js';

// Un género tiene muchos artistas y muchas canciones.
Genero.hasMany(Artista, { foreignKey: { name: 'generoId', allowNull: false }, as: 'artistas' });
Artista.belongsTo(Genero, { foreignKey: { name: 'generoId', allowNull: false }, as: 'genero' });

Genero.hasMany(Cancion, { foreignKey: { name: 'generoId', allowNull: false }, as: 'canciones' });
Cancion.belongsTo(Genero, { foreignKey: { name: 'generoId', allowNull: false }, as: 'genero' });

// Un artista tiene muchas canciones. Si se borra el artista, se borran sus canciones.
Artista.hasMany(Cancion, { foreignKey: { name: 'artistaId', allowNull: false }, as: 'canciones', onDelete: 'CASCADE' });
Cancion.belongsTo(Artista, { foreignKey: { name: 'artistaId', allowNull: false }, as: 'artista' });

export { Genero, Artista, Cancion };
// [IA] fin

4.5 backend/scripts/sembrar.js

Los id del mock se conservan para que las cancionIds de playlists.json sigan apuntando a las canciones correctas.

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { db } from '../src/db.js';
import { Genero, Artista, Cancion } from '../src/modelos/index.js';

const CARPETA_MOCKS = resolve(import.meta.dirname, '..', '..', 'mocks');
const leer = async (nombre) => JSON.parse(await readFile(resolve(CARPETA_MOCKS, `${nombre}.json`), 'utf8'));

try {
  await db.sync({ force: true });

  const [generos, artistas, canciones] = await Promise.all(['generos', 'artistas', 'canciones'].map(leer));

  await Genero.bulkCreate(generos.map((g) => ({ id: Number(g.id), nombre: g.nombre, color: g.color })));

  // Los mocks guardan el género como texto: se busca su id por nombre.
  const generoId = Object.fromEntries(generos.map((g) => [g.nombre, Number(g.id)]));

  await Artista.bulkCreate(
    artistas.map((a) => ({
      id: Number(a.id),
      nombre: a.nombre,
      pais: a.pais,
      bio: a.bio ?? '',
      oyentes: a.oyentes,
      color: a.color,
      generoId: generoId[a.genero],
    })),
  );

  await Cancion.bulkCreate(
    canciones.map((c) => ({
      id: Number(c.id),
      titulo: c.titulo,
      album: c.album,
      duracion: c.duracion,
      anio: c.anio,
      color: c.color,
      artistaId: Number(c.artistaId),
      generoId: generoId[c.genero],
    })),
  );

  console.log(`Sembrado: ${generos.length} géneros, ${artistas.length} artistas, ${canciones.length} canciones.`);
} finally {
  await db.close();
}
// [IA] fin

Yisus agrega la siembra de usuarios después de esta, en su propia marca. Usuarios va después de db.sync, para que las tablas existan.

4.6 Verificación

bash
npm run sembrar

Debe imprimir Sembrado: 6 géneros, 10 artistas, 18 canciones. Revisa datos/app.sqlite con la extensión SQLite de VS Code.

4.7 backend/README.md

Cuando terminas la fase, escribe el README de backend:

markdown
<!-- [IA] inicio · ia/2026-12-19_mvtiasfelipe69_esqueleto-backend.md -->
# Backend AresTotoless

API REST del proyecto. Node 22.12+, Express 5, Sequelize 6 y SQLite.

## Instalación desde un clon limpio

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run sembrar
npm run dev                 # API en http://localhost:3000/api
```

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `PUERTO` | Puerto de la API (3000 por defecto). |
| `JWT_SECRETO` | Firma de los tokens. Obligatoria. |
| `JWT_EXPIRA` | Duración de la sesión (`2h`, `30m`). |
| `ORIGEN_FRONTEND` | Orígenes que CORS acepta, separados por comas. Live Server usa el puerto 5500. |
| `DB_ARCHIVO` | Ruta de la base SQLite, relativa a `backend/`. |

Credenciales de prueba y tabla de endpoints: ver el README raíz.
<!-- [IA] fin -->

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

- `Genero`: id entero autoincremental, nombre único y color.
- `Artista`: nombre, país, biografía, oyentes (mínimo 0) y color.
- `Cancion`: título (1 a 100 caracteres), álbum, duración (1 a 3600 segundos), año (1900 a 2100) y color.
- `index.js`: `Genero` 1:N `Artista` y `Cancion`; `Artista` 1:N `Cancion` con borrado en cascada.
- `sembrar.js`: `sync({ force: true })`, carga de géneros, artistas y canciones con sus ids del mock. El género de cada artista y canción se resuelve por nombre, porque en los mocks es texto. Usa `bulkCreate`, no bucles con `await`.

## Verificación

- `npm run sembrar` imprime 6 géneros, 10 artistas y 18 canciones.
- Revisé `datos/app.sqlite` con la extensión SQLite de VS Code.
- Entiendo cómo se resuelve `generoId` a partir del nombre y por qué se conservan los ids del mock.