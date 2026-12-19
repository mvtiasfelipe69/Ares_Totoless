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