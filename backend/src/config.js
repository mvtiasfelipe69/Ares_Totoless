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