// [IA] inicio
// ia/2026-12-17_carlitos1009-udp_siembra-playlists.md
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
async function sembrarPlaylists(db, Playlist, Cancion, playlistcancion)
{
const rutaJson = path.resolve(__dirname, '../../mocks/playlists.json');
  const playlistsData = JSON.parse(fs.readFileSync(rutaJson, 'utf8'));
  const t = await db.transaction();
  try 
  {
    for(const item of playlistsData)
    {
      const [playlist] = await Playlist.findOrCreate(
       {
          where: { nombre: item.nombre },
          defaults: {
            descripcion: item.descripcion ?? '',
            usuarioId: item.usuarioId
          },
          transaction: t
        });
      const idsCanciones = item.cancionesIds ?? item.cancionIds;
      if(!Array.isArray(idsCanciones) || idsCanciones.length === 0)
      {
        continue;
      }
      for(const cancionId of idsCanciones)
      {
        const cancion = await Cancion.findByPk(cancionId, { transaction: t });
        if(!cancion)
        {
          continue;
        }
        await playlistcancion.findOrCreate(
         {
            where:
        {
              playlistId: playlist.id,
              cancionId: cancion.id
            },
            defaults: 
            {
              playlistId: playlist.id,
              cancionId: cancion.id
            },
            transaction: t
          });
      }
    }
    await t.commit();
  } catch (err) {
    await t.rollback();
    throw err;
  }
}
// [IA] fin