// [IA] inicio · ia/2026-12-19_yisuscrist67_validacion.md
export const limpiarRegistro = (body)=> {
    const payload = {nombre: body.nombre?.trim(), correo : body.correo?.trim().toLowerCase(), password: body.password}
    return payload;
}

export const validarRegistro = (datos) => {
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errores = {};
     if (!datos.nombre|| datos.nombre.length < 2 ||datos.nombre.length > 40){
            errores.nombre ='nombre invalido (debe ser entre 2-40 caracteres y no vacio)';
        }
        if (!regexCorreo.test(datos.correo)){
            errores.correo = 'Formato de correo invalido';
        }
        if (!datos.password || datos.password.length < 6){
            errores.password ='contraseña invalida (debe tener al menos 6 caracteres)';
        }

    return errores;

}
// [IA] fin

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