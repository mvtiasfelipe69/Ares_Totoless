# Endpoints para agregar y quitar canciones de una playlist y montaje en app.js
**Fecha:** 2026-12-18
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** Gemini
**Archivos afectados:** backend/src/controladores/playlistsControlador.js, backend/src/rutas/playlistsRutas.js, backend/src/app.js

## Objetivo
Implementar los endpoints `POST` y `DELETE` para asociar y desasociar canciones en una playlist (`/api/playlists/:id/canciones/:cancionId`) protegidos por `autenticar` y `soloAutorOAdmin`, y montar el enrutador en `backend/src/app.js`.

## Conversación (texto completo, sin editar)
### Prompt 1 
(Este chat es la continuacion directa del chat en el cual se hizo la consulta sobre soloAutorOAdmin)
okey y siguiendo con la api de listas de reproduccion en node y express, necesito dos rutas mas para meter y sacar una cancion puntual de una lista usando el id de la lista y el de la cancion , cuidando que solo pueda hacerlo el admin o el dueño , y tambien como dejar conectadas todas estas rutas en el archivo principal del servidor

### Respuesta 1
Para agregar y quitar una canción puntual reutilizando `authorizePlaylistAccess`, conviene usar `:id` para la lista y `:songId` para la canción. Así el middleware sigue leyendo `req.params.id` sin tocar su lógica, y ambas operaciones quedan protegidas por autenticación + `admin` o dueño.

### 1. Métodos en el repositorio (`repositories/playlistRepository.js`)

Agrega estos dos métodos a `PlaylistRepository`:

```javascript
  async addSong(playlistId, songId, position = null) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      // Verifica que la canción exista (evita 500 por FK)
      const songCheck = await client.query(
        `SELECT id FROM songs WHERE id = $1`,
        [songId]
      );
      if (songCheck.rowCount === 0) {
        return { status: "song_not_found" };
      }

      // Evita duplicados en la misma lista
      const existsCheck = await client.query(
        `SELECT 1 FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2`,
        [playlistId, songId]
      );
      if (existsCheck.rowCount > 0) {
        await client.query("COMMIT");
        return { status: "already_exists" };
      }

      let targetPosition = position;
      if (!targetPosition) {
        const { rows } = await client.query(
          `SELECT COALESCE(MAX(position), 0) + 1 AS next_pos
           FROM playlist_songs
           WHERE playlist_id = $1`,
          [playlistId]
        );
        targetPosition = rows[0].next_pos;
      }

      await client.query(
        `INSERT INTO playlist_songs (playlist_id, song_id, position)
         VALUES ($1, $2, $3)`,
        [playlistId, songId, targetPosition]
      );

      await client.query("COMMIT");
      const playlist = await this.findByIdWithAuthorAndSongs(playlistId);
      return { status: "added", playlist };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async removeSong(playlistId, songId) {
    const { rowCount } = await this.pool.query(
      `DELETE FROM playlist_songs
       WHERE playlist_id = $1 AND song_id = $2`,
      [playlistId, songId]
    );

    if (rowCount === 0) {
      return null;
    }

    return this.findByIdWithAuthorAndSongs(playlistId);
  }

```

### 2. Métodos en el controlador (`controllers/playlistController.js`)

```javascript
    // POST /playlists/:id/songs/:songId
    async addSong(req, res, next) {
      try {
        const { id, songId } = req.params;
        const position = req.body?.position ?? null;

        const result = await playlistRepository.addSong(id, songId, position);

        if (result.status === "song_not_found") {
          return res.status(404).json({
            error: "No encontrado",
            message: "La canción no existe."
          });
        }

        if (result.status === "already_exists") {
          return res.status(409).json({
            error: "Conflicto",
            message: "La canción ya está en la lista de reproducción."
          });
        }

        return res.status(200).json({
          message: "Canción agregada a la lista.",
          data: result.playlist
        });
      } catch (err) {
        return next(err);
      }
    },

    // DELETE /playlists/:id/songs/:songId
    async removeSong(req, res, next) {
      try {
        const { id, songId } = req.params;
        const updated = await playlistRepository.removeSong(id, songId);

        if (!updated) {
          return res.status(404).json({
            error: "No encontrado",
            message: "La canción no pertenece a esta lista de reproducción."
          });
        }

        return res.status(200).json({
          message: "Canción quitada de la lista.",
          data: updated
        });
      } catch (err) {
        return next(err);
      }
    }

```

### 3. Rutas actualizadas (`routes/playlistRoutes.js`)

```javascript
// CRUD principal
router.get("/", playlistController.list);
router.get("/:id", playlistController.getById);
router.post("/", authenticate, playlistController.create);
router.put("/:id", authenticate, authorizePlaylistAccess, playlistController.update);
router.patch("/:id", authenticate, authorizePlaylistAccess, playlistController.update);
router.delete("/:id", authenticate, authorizePlaylistAccess, playlistController.remove);

// Canciones dentro de una lista (solo admin o dueño)
router.post("/:id/songs/:songId", authenticate, authorizePlaylistAccess, playlistController.addSong);
router.delete("/:id/songs/:songId", authenticate, authorizePlaylistAccess, playlistController.removeSong);

```

### 4. Conexión en el archivo principal (`server.js` o `app.js`)

```javascript
const express = require("express");
const { Pool } = require("pg");

const { PlaylistRepository } = require("./repositories/playlistRepository");
const { createPlaylistAccessMiddleware } = require("./middlewares/playlistAuth");
const { createPlaylistController } = require("./controllers/playlistController");

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const playlistRepo = new PlaylistRepository(pool);
const authorizePlaylistAccess = createPlaylistAccessMiddleware(playlistRepo);
const playlistController = createPlaylistController(playlistRepo);

const playlistRouter = express.Router();
const { authenticate } = require("./middlewares/authenticate");

playlistRouter.get("/", playlistController.list);
playlistRouter.get("/:id", playlistController.getById);
playlistRouter.post("/", authenticate, playlistController.create);
playlistRouter.put("/:id", authenticate, authorizePlaylistAccess, playlistController.update);
playlistRouter.patch("/:id", authenticate, authorizePlaylistAccess, playlistController.update);
playlistRouter.delete("/:id", authenticate, authorizePlaylistAccess, playlistController.remove);
playlistRouter.post("/:id/songs/:songId", authenticate, authorizePlaylistAccess, playlistController.addSong);
playlistRouter.delete("/:id/songs/:songId", authenticate, authorizePlaylistAccess, playlistController.removeSong);

// Montaje principal
app.use("/api/playlists", playlistRouter);

// Manejo centralizado de errores (incluye errores típicos de Postgres)
app.use((err, req, res, next) => {
  if (err.code === "22P02") {
    return res.status(400).json({
      error: "ID inválido",
      message: "El formato del identificador no es válido."
    });
  }

  if (err.code === "23505") {
    return res.status(409).json({
      error: "Conflicto",
      message: "El registro ya existe."
    });
  }

  console.error(err);
  return res.status(500).json({
    error: "Error interno",
    message: "Ocurrió un error inesperado en el servidor."
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

```

### Detalles útiles para evitar bugs

* **Restricción única en SQL:** Agrega `UNIQUE (playlist_id, song_id)` en `playlist_songs` para blindar la base contra condiciones de carrera si dos peticiones iguales llegan al mismo tiempo.
* **Orden de rutas:** Si más adelante agregas rutas estáticas como `GET /api/playlists/mine`, decláralas **antes** de `GET /:id` para que Express no tome `"mine"` como un ID.
* **Validación de `position`:** Si permites enviar `position` en el body al agregar una canción, valida que sea entero positivo antes de insertarlo.

## Qué se incorporó al proyecto
Se agregaron los controladores y rutas para asociar y desasociar canciones en una playlist (`POST` y `DELETE` en `/api/playlists/:id/canciones/:cancionId`) protegidas por `autenticar` y `soloAutorOAdmin`. Además, se creó un `backend/src/app.js` mínimo en ESM (ya que no existía en el repositorio ni en la rama consultada) para montar `/api/playlists` y manejar errores en JSON[cite: 2].

## Verificación
Se revisó el manejo de errores (`404`, `409`), el uso de la tabla intermedia `playlistcancion` y el montaje en `/api/playlists`.