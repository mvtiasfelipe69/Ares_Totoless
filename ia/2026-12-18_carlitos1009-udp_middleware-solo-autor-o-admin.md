# Middleware soloAutorOAdmin para autorización en playlists
**Fecha:** 2026-12-17
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** Gemini
**Archivos afectados:** backend/src/middlewares/soloAutorOAdmin.js

## Objetivo
Implementar el middleware `soloAutorOAdmin` para permitir el acceso solo al autor del recurso o a un administrador, respondiendo `403` en caso contrario.

## Conversación (texto completo, sin editar)
### Prompt 1
broder estoy haciendo una api en node con express y necesito una funcion intermedia para proteger algunas rutas de listas de reproduccion , la idea es que solo deje pasar si la peticion es del admin o el dueño de la lista , y si no es ninguno de los dos que devuelva un error de acceso denegado en formato json
### Respuesta 1
Para proteger rutas de listas de reproducción en Express, lo ideal es un **middleware** que asuma que ya pasó por tu middleware de autenticación (por ejemplo, JWT/sesión) para tener `req.user`, busque la lista por `req.params.id`, valide si es `admin` o `owner`, y además guarde la lista en `req.playlist` para no consultarla dos veces en el controlador.

### Middleware listo para usar

```javascript
// middlewares/playlistAuth.js
function createPlaylistAccessMiddleware(playlistRepository) {
  return async function authorizePlaylistAccess(req, res, next) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({
          error: "No autenticado",
          message: "Debes iniciar sesión para acceder a este recurso."
        });
      }

      const playlistId = req.params.id;
      const playlist = await playlistRepository.findById(playlistId);

      if (!playlist) {
        return res.status(404).json({
          error: "No encontrado",
          message: "La lista de reproducción no existe."
        });
      }

      const isAdmin = user.role === "admin";
      const ownerId = playlist.ownerId ?? playlist.userId; // adapta al nombre de tu campo
      const isOwner = String(ownerId) === String(user.id ?? user._id);

      if (!isAdmin && !isOwner) {
        return res.status(403).json({
          error: "Acceso denegado",
          message: "No tienes permisos para administrar esta lista de reproducción."
        });
      }

      // Reutilizable en el siguiente controlador
      req.playlist = playlist;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = { createPlaylistAccessMiddleware };

```

### Cómo conectarlo en tus rutas

```javascript
const express = require("express");
const router = express.Router();

const { authenticate } = require("../middlewares/authenticate");
const { createPlaylistAccessMiddleware } = require("../middlewares/playlistAuth");
const playlistRepo = require("../repositories/playlistRepository");

const authorizePlaylistAccess = createPlaylistAccessMiddleware(playlistRepo);

router.put("/:id", authenticate, authorizePlaylistAccess, (req, res) => {
  // Aquí ya tienes req.playlist validada
  res.json({ ok: true, playlist: req.playlist });
});

router.delete("/:id", authenticate, authorizePlaylistAccess, (req, res) => {
  res.json({ ok: true, deletedId: req.playlist.id });
});

module.exports = router;

```

### Detalles clave que suelen dar problemas

* **401 vs 403:** Si no hay usuario autenticado responde `401`; si está autenticado pero no es admin ni dueño responde `403`.
* **Comparación de IDs:** Si usas MongoDB/Mongoose, `String(ownerId) === String(user._id)` evita falsos negativos por comparar `ObjectId` con `string` (o usa `ownerId.equals(user._id)` si sabes que ambos son `ObjectId`).
* **IDs en rutas anidadas:** Si tu parámetro no se llama `id` (por ejemplo `playlistId`), cambia `req.params.id` por `req.params.playlistId`.
## Qué se incorporó al proyecto
Se creó el middleware `soloAutorOAdmin` en `backend/src/middlewares/soloAutorOAdmin.js` para validar permisos (`403`) sobre playlists.

## Verificación
Se revisó el manejo de roles (`admin`), la comparación con el autor del recurso y el código de estado HTTP `403`.