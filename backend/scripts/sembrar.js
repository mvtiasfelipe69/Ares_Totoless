// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { db } from '../src/db.js';
import { Genero, Artista, Cancion, Playlist, playlistcancion } from '../src/modelos/index.js';

const CARPETA_MOCKS = resolve(import.meta.dirname, '..', '..', 'mocks');
const leer = async (nombre) => JSON.parse(await readFile(resolve(CARPETA_MOCKS, `${nombre}.json`), 'utf8'));
// [IA] fin

// [IA] inicio
// ia/2026-12-17_carlitos1009-udp_siembra-playlists.md
async function sembrarPlaylists(db, Playlist, Cancion, playlistcancion) {
  const playlistsData = await leer('playlists');
  const t = await db.transaction();
  try {
    let creadas = 0;
    for (const item of playlistsData) {
      const [playlist, fueCreada] = await Playlist.findOrCreate({
        where: { nombre: item.nombre },
        defaults: {
          descripcion: item.descripcion ?? '',
          usuarioId: item.usuarioId,
        },
        transaction: t,
      });
      if (fueCreada) creadas++;

      const idsCanciones = item.cancionesIds ?? item.cancionIds;
      if (!Array.isArray(idsCanciones) || idsCanciones.length === 0) {
        continue;
      }

      for (const cancionId of idsCanciones) {
        const cancion = await Cancion.findByPk(cancionId, { transaction: t });
        if (!cancion) {
          continue;
        }
        await playlistcancion.findOrCreate({
          where: {
            playlistId: playlist.id,
            cancionId: cancion.id,
          },
          defaults: {
            playlistId: playlist.id,
            cancionId: cancion.id,
          },
          transaction: t,
        });
      }
    }
    await t.commit();
    return creadas;
  } catch (err) {
    await t.rollback();
    throw err;
  }
}
// [IA] fin

// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_modelos-siembra.md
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

  const playlistsSembradas = await sembrarPlaylists(db, Playlist, Cancion, playlistcancion);

  console.log(
    `Sembrado: ${generos.length} géneros, ${artistas.length} artistas, ${canciones.length} canciones, ${playlistsSembradas} playlists.`,
  );
} finally {
  await db.close();
}
// [IA] fin