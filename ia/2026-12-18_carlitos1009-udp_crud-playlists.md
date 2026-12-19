# Controlador y rutas CRUD de playlists
**Fecha:** 2026-12-18
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** Gemini
**Archivos afectados:** backend/src/controladores/playlistsControlador.js, backend/src/rutas/playlistsRutas.js

## Objetivo
Implementar el controlador y las rutas CRUD de `/api/playlists` (incluyendo `GET` con canciones y autor en una sola consulta, y protección con `soloAutorOAdmin` en edición/eliminación).

## Conversación (texto completo, sin editar)
### Prompt 1
estoy armando el crud de listas de reproduccion en node con express y base de datos relacional , necesito las rutas y funciones para listar todas las listas con su respectivo autor y canciones , ver una por id , crear una nueva , editarla y borrarla , usando el middleware de permisos que ya tengo para editar y borrar

### Respuesta 1
Para un CRUD con **base de datos relacional** (SQL / Prisma / Sequelize / Knex), conviene separar el código en **controlador** (validación HTTP y respuestas) y **rutas** (conexión de middlewares), manteniendo la misma interfaz de repositorio (`playlistRepository`) que ya usa tu middleware.

Un detalle importante en SQL: para listar todas las listas con su autor y canciones sin reventar la memoria ni generar duplicados mal paginados, lo más limpio es traer las listas (o paginarlas), consultar sus canciones en lote con `WHERE playlist_id IN (...)` y agruparlas en memoria (o usar el `include`/join de tu ORM).

### 1. Controlador (`controllers/playlistController.js`)

```javascript
// controllers/playlistController.js
function createPlaylistController(playlistRepository) {
  return {
    // GET /playlists
    async list(req, res, next) {
      try {
        const playlists = await playlistRepository.findAllWithAuthorAndSongs();
        return res.status(200).json({ data: playlists });
      } catch (err) {
        return next(err);
      }
    },

    // GET /playlists/:id
    async getById(req, res, next) {
      try {
        const playlist = await playlistRepository.findByIdWithAuthorAndSongs(req.params.id);

        if (!playlist) {
          return res.status(404).json({
            error: "No encontrado",
            message: "La lista de reproducción no existe."
          });
        }

        return res.status(200).json({ data: playlist });
      } catch (err) {
        return next(err);
      }
    },

    // POST /playlists
    async create(req, res, next) {
      try {
        const { name, description, songIds = [] } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
          return res.status(400).json({
            error: "Datos inválidos",
            message: "El campo 'name' es obligatorio."
          });
        }

        const ownerId = req.user.id ?? req.user._id;
        const created = await playlistRepository.create({
          name: name.trim(),
          description: description ?? null,
          ownerId,
          songIds
        });

        return res.status(201).json({ data: created });
      } catch (err) {
        return next(err);
      }
    },

    // PUT /playlists/:id (o PATCH)
    async update(req, res, next) {
      try {
        const { name, description, songIds } = req.body;
        const payload = {};

        if (name !== undefined) {
          if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
              error: "Datos inválidos",
              message: "El campo 'name' no puede estar vacío."
            });
          }
          payload.name = name.trim();
        }

        if (description !== undefined) {
          payload.description = description;
        }

        if (songIds !== undefined) {
          payload.songIds = songIds;
        }

        // req.playlist ya fue validado por authorizePlaylistAccess
        const updated = await playlistRepository.update(req.playlist.id, payload);
        return res.status(200).json({ data: updated });
      } catch (err) {
        return next(err);
      }
    },

    // DELETE /playlists/:id
    async remove(req, res, next) {
      try {
        await playlistRepository.delete(req.playlist.id);
        return res.status(200).json({
          message: "Lista de reproducción eliminada.",
          deletedId: req.playlist.id
        });
      } catch (err) {
        return next(err);
      }
    }
  };
}

module.exports = { createPlaylistController };

```

### 2. Rutas (`routes/playlistRoutes.js`)

```javascript
// routes/playlistRoutes.js
const express = require("express");
const router = express.Router();

const { authenticate } = require("../middlewares/authenticate");
const { createPlaylistAccessMiddleware } = require("../middlewares/playlistAuth");
const { createPlaylistController } = require("../controllers/playlistController");
const playlistRepo = require("../repositories/playlistRepository");

const authorizePlaylistAccess = createPlaylistAccessMiddleware(playlistRepo);
const playlistController = createPlaylistController(playlistRepo);

// Públicas (o agrega authenticate si requieren sesión)
router.get("/", playlistController.list);
router.get("/:id", playlistController.getById);

// Protegidas por autenticación
router.post("/", authenticate, playlistController.create);

// Protegidas por autenticación + admin o dueño
router.put("/:id", authenticate, authorizePlaylistAccess, playlistController.update);
router.patch("/:id", authenticate, authorizePlaylistAccess, playlistController.update);
router.delete("/:id", authenticate, authorizePlaylistAccess, playlistController.remove);

module.exports = router;

```

### 3. Ejemplo de repositorio relacional con `pg` (SQL puro + transacción)

Asumiendo tablas `playlists`, `users` y una tabla pivote `playlist_songs (playlist_id, song_id, position)` unida a `songs`:

```javascript
// repositories/playlistRepository.js
class PlaylistRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findById(id) {
    const { rows } = await this.pool.query(
      `SELECT id, name, description, owner_id AS "ownerId", created_at
       FROM playlists
       WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  async findAllWithAuthorAndSongs() {
    const { rows } = await this.pool.query(`
      SELECT
        p.id,
        p.name,
        p.description,
        p.created_at AS "createdAt",
        json_build_object(
          'id', u.id,
          'name', u.name
        ) AS author,
        COALESCE(
          json_agg(
            json_build_object(
              'id', s.id,
              'title', s.title,
              'artist', s.artist,
              'position', ps.position
            ) ORDER BY ps.position ASC
          ) FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS songs
      FROM playlists p
      JOIN users u ON u.id = p.owner_id
      LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
      LEFT JOIN songs s ON s.id = ps.song_id
      GROUP BY p.id, u.id, u.name
      ORDER BY p.created_at DESC
    `);
    return rows;
  }

  async findByIdWithAuthorAndSongs(id) {
    const { rows } = await this.pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.description,
        p.owner_id AS "ownerId",
        p.created_at AS "createdAt",
        json_build_object(
          'id', u.id,
          'name', u.name
        ) AS author,
        COALESCE(
          json_agg(
            json_build_object(
              'id', s.id,
              'title', s.title,
              'artist', s.artist,
              'position', ps.position
            ) ORDER BY ps.position ASC
          ) FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS songs
      FROM playlists p
      JOIN users u ON u.id = p.owner_id
      LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
      LEFT JOIN songs s ON s.id = ps.song_id
      WHERE p.id = $1
      GROUP BY p.id, u.id, u.name
      `,
      [id]
    );
    return rows[0] || null;
  }

  async create({ name, description, ownerId, songIds }) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        `INSERT INTO playlists (name, description, owner_id)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [name, description, ownerId]
      );
      const playlistId = rows[0].id;

      for (let i = 0; i < songIds.length; i++) {
        await client.query(
          `INSERT INTO playlist_songs (playlist_id, song_id, position)
           VALUES ($1, $2, $3)`,
          [playlistId, songIds[i], i + 1]
        );
      }

      await client.query("COMMIT");
      return this.findByIdWithAuthorAndSongs(playlistId);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async update(id, { name, description, songIds }) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      await client.query(
        `UPDATE playlists
         SET
           name = COALESCE($1, name),
           description = COALESCE($2, description),
           updated_at = NOW()
         WHERE id = $3`,
        [name ?? null, description ?? null, id]
      );

      if (Array.isArray(songIds)) {
        await client.query(`DELETE FROM playlist_songs WHERE playlist_id = $1`, [id]);
        for (let i = 0; i < songIds.length; i++) {
          await client.query(
            `INSERT INTO playlist_songs (playlist_id, song_id, position)
             VALUES ($1, $2, $3)`,
            [id, songIds[i], i + 1]
          );
        }
      }

      await client.query("COMMIT");
      return this.findByIdWithAuthorAndSongs(id);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async delete(id) {
    await this.pool.query(`DELETE FROM playlists WHERE id = $1`, [id]);
  }
}

module.exports = { PlaylistRepository };

```

### Ajustes que te conviene revisar en tu app

* **Clave foránea en SQL:** Configura `ON DELETE CASCADE` en `playlist_songs.playlist_id` (o borra la pivote dentro de `delete()` en transacción) para evitar errores de integridad referencial.
* **Validación de `id`:** Si usas IDs numéricos o UUIDs, valida el formato antes de consultar (o atrapa códigos como `22P02` en Postgres en tu middleware de errores para devolver `400`/`404`).
* **Listas privadas:** Si más adelante agregas `is_public`, en `GET /` y `GET /:id` deberás filtrar por `is_public = true` o por `owner_id = req.user.id` / `admin`.

## Qué se incorporó al proyecto
Se agregaron el controlador y las rutas CRUD para playlists en `backend/src/controladores/` y `backend/src/rutas/`.

## Verificación
Se revisaron los códigos HTTP esperados, la carga de relaciones en una sola consulta y la integración con `soloAutorOAdmin`.