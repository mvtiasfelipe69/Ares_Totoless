// [IA] inicio · ia/2026-12-19_yisuscrist67_serializar.md

export function usuarioPublico(u) {
  return {
    id: u.id,
    nombre: u.nombre ,
  };
}

export function usuarioPrivado(u) {
  return {
    ...usuarioPublico(u),
    correo: u.correo,
    rol : u.rol,
    plan : u.plan,
  };
}

// [IA] fin