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