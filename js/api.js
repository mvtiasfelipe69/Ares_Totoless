// [IA] inicio · ia/2026-11-11_mvtiasfelipe69_api_js.md
(() => {
  const CLAVE_CONFIG = 'aresTotoless:config'; // { forzarError: 500, probFalla: 0.3 }
// [IA] inicio · ia/2026-12-19_carlitos1009-udp_vista-playlists-api.md
const API_BASE = 'http://localhost:3000/api';
async function pedirServidor(ruta, opciones = {}) {
  try 
  {
    const token = localStorage.getItem('aresTotoless:token');
    const respuesta = await fetch(`${API_BASE}${ruta}`, {
      method: opciones.method || 'GET',
      headers: 
      {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(opciones.body ? { body: JSON.stringify(opciones.body) } : {}),
    });
    const resultado = await respuesta.json().catch(() => ({}));
    if (respuesta.status === 401) 
      {
      Alpine.store('sesion')?.expirar();
      return 
      {
        ok: false,
        status: 401,
        error: 'Tu sesión ha caducado. Inicia sesión nuevamente.',
        errores: {},
      };
    }
    if (!respuesta.ok) 
      {
      return {
        ok: false,
        status: respuesta.status,
        error: resultado.error || resultado.message || 'Error del servidor.',
        errores: resultado.errores || {},
      };
    }
    return 
    {
      ok: true,
      status: respuesta.status,
      data: resultado.data ?? resultado,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.',
      errores: {},
    };
  }
}
// [IA] fin
  const cache = {};

  const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const latencia = () => esperar(300 + Math.random() * 500);
  const ok = (status, data) => ({ ok: true, status, data, error: null });
  const fallo = (status, error) => ({ ok: false, status, data: null, error });

  function leerConfig() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_CONFIG)) || {};
    } catch {
      return {};
    }
  }

  async function leerMock(nombre) {
    if (cache[nombre]) return cache[nombre];
    const res = await fetch(`mocks/${nombre}.json`);
    if (!res.ok) throw new Error(`No se pudo cargar mocks/${nombre}.json`);
    cache[nombre] = await res.json();
    return cache[nombre];
  }

  // Envuelve cada endpoint: latencia, errores forzados/aleatorios y manejo de fallos.
  async function ejecutar(opts, fn) {
    await latencia();
    const cfg = leerConfig();
    const forzar = opts.forzarError ?? cfg.forzarError;
    if (forzar) {
      return fallo(forzar === true ? 500 : Number(forzar) || 500, 'Error simulado del servidor');
    }
    if (Math.random() < (cfg.probFalla || 0)) {
      return fallo(500, 'Error simulado del servidor');
    }
    try {
      return await fn();
    } catch {
      return fallo(500, 'No se pudieron cargar los datos');
    }
  }

  // [IA] inicio · ia/2026-11-12_yisuscrist67_auth-usuarios.md
  const CLAVE_USUARIOS = 'aresTotoless:usuarios'; // cuentas creadas desde el formulario de registro
  const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const normalizarCorreo = (correo) => String(correo || '').trim().toLowerCase();

  // Cuentas guardadas en el navegador (un JSON del repo no se puede escribir desde el frontend).
  function leerRegistrados() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) || [];
    } catch {
      return [];
    }
  }

  // Todos los usuarios: los 10 de mocks/usuarios.json + los registrados en este navegador,
  // con los nombres editados desde el perfil ya aplicados.
  async function leerUsuarios() {
    return aplicarCambiosDePerfil([...(await leerMock('usuarios')), ...leerRegistrados()]);
  }

  // Copia del usuario sin la contraseña: la API nunca la devuelve.
  function sinPassword(usuario) {
    const { password, ...publico } = usuario;
    return publico;
  }
  // [IA] fin

  // [IA] inicio · ia/2026-11-12_yisuscrist67_perfil.md
  // Cambios hechos desde "Mi perfil", guardados como { "<id>": { nombre } }.
  // Los mocks son de solo lectura, así que los cambios viven aparte y se aplican al leer.
  const CLAVE_PERFILES = 'aresTotoless:perfiles';
  const PREFIJO = 'aresTotoless:'; // todas las claves de la app empiezan así
  const REGEX_NOMBRE = /^\p{L}[\p{L} '.-]*$/u; // letras (con tildes y ñ), espacios, ' . -

  function leerCambiosDePerfil() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_PERFILES)) || {};
    } catch {
      return {};
    }
  }

  function aplicarCambiosDePerfil(usuarios) {
    const cambios = leerCambiosDePerfil();
    return usuarios.map((u) => (cambios[u.id] ? { ...u, ...cambios[u.id] } : u));
  }
  // [IA] fin

  // [IA] inicio · ia/2026-11-12_mvtiasfelipe69_playlists-api.md
  const CLAVE_PLAYLISTS = 'aresTotoless:playlists';
  const CLAVE_SESION = 'aresTotoless:sesion';

  const copiar = (x) => JSON.parse(JSON.stringify(x));

  function usuarioActual() {
    try {
      const u = JSON.parse(localStorage.getItem(CLAVE_SESION));
      return u && u.id ? { ...u, id: String(u.id) } : null;
    } catch {
      return null;
    }
  }

  async function leerPlaylists() {
    try {
      const guardadas = JSON.parse(localStorage.getItem(CLAVE_PLAYLISTS));
      if (Array.isArray(guardadas)) return guardadas;
    } catch {
      /* JSON corrupto: se parte de la semilla */
    }
    return copiar(await leerMock('playlists'));
  }

  const guardarPlaylists = (lista) => localStorage.setItem(CLAVE_PLAYLISTS, JSON.stringify(lista));

  function validarPlaylist(datos) {
    const nombre = String(datos.nombre || '').trim().replace(/\s+/g, ' ');
    const descripcion = String(datos.descripcion || '').trim();
    if (nombre.length < 2 || nombre.length > 40) {
      return { error: 'El nombre debe tener entre 2 y 40 caracteres' };
    }
    if (descripcion.length > 100) {
      return { error: 'La descripción puede tener como máximo 100 caracteres' };
    }
    return { nombre, descripcion };
  }

  const nombreRepetido = (lista, usuarioId, nombre, ignorarId = null) =>
    lista.some(
      (p) =>
        p.usuarioId === usuarioId &&
        p.id !== String(ignorarId) &&
        p.nombre.toLowerCase() === nombre.toLowerCase()
    );

  function conSesion(opts, fn) {
    return ejecutar(opts, async () => {
      const usuario = usuarioActual();
      if (!usuario) return fallo(401, 'Inicia sesión para usar tus playlists');
      return fn(usuario);
    });
  }

  function sobrePlaylist(id, opts, fn) {
    return conSesion(opts, async (usuario) => {
      const lista = await leerPlaylists();
      const playlist = lista.find((p) => p.id === String(id) && p.usuarioId === usuario.id);
      if (!playlist) return fallo(404, 'Playlist no encontrada');
      return fn({ usuario, lista, playlist });
    });
  }
  // [IA] fin

  window.api = {
    // [IA] inicio · ia/2026-11-12_yisuscrist67_auth-usuarios.md
    // POST /api/auth/login   cuerpo: { correo, password }
    login(credenciales = {}, opts = {}) {
      return ejecutar(opts, async () => {
        const correo = normalizarCorreo(credenciales.correo);
        const password = String(credenciales.password || '');
        if (!correo || !password) return fallo(400, 'Ingresa tu correo y tu contraseña');

        const usuario = (await leerUsuarios()).find((u) => u.correo.toLowerCase() === correo);
        if (!usuario || usuario.password !== password) {
          return fallo(401, 'Correo o contraseña incorrectos');
        }
        return ok(200, sinPassword(usuario));
      });
    },

    // POST /api/auth/registro   cuerpo: { nombre, correo, password }
    registrar(datos = {}, opts = {}) {
      return ejecutar(opts, async () => {
        const nombre = String(datos.nombre || '').trim();
        const correo = normalizarCorreo(datos.correo);
        const password = String(datos.password || '');

        if (nombre.length < 2) return fallo(400, 'El nombre debe tener al menos 2 caracteres');
        if (!REGEX_CORREO.test(correo)) return fallo(400, 'El correo no es válido');
        if (password.length < 6) return fallo(400, 'La contraseña debe tener al menos 6 caracteres');

        const usuarios = await leerUsuarios();
        if (usuarios.some((u) => u.correo.toLowerCase() === correo)) {
          return fallo(409, 'Ya existe una cuenta con ese correo');
        }

        const ultimoId = Math.max(0, ...usuarios.map((u) => Number(u.id) || 0));
        const nuevo = {
          id: String(ultimoId + 1),
          nombre,
          correo,
          password,
          rol: 'usuario',
          plan: 'gratis',
          creadoEn: new Date().toISOString().slice(0, 10),
        };
        localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([...leerRegistrados(), nuevo]));
        return ok(201, sinPassword(nuevo));
      });
    },
    // [IA] fin

    // [IA] inicio · ia/2026-11-12_yisuscrist67_perfil.md
    // PATCH /api/usuarios/:id   cuerpo: { nombre }
    actualizarPerfil(id, cambios = {}, opts = {}) {
      return ejecutar(opts, async () => {
        const nombre = String(cambios.nombre || '').trim().replace(/\s+/g, ' ');
        if (nombre.length < 2 || nombre.length > 40) {
          return fallo(400, 'El nombre debe tener entre 2 y 40 caracteres');
        }
        if (!REGEX_NOMBRE.test(nombre)) {
          return fallo(400, 'El nombre solo puede tener letras, espacios, apóstrofes o guiones');
        }

        const usuario = (await leerUsuarios()).find((u) => u.id === String(id));
        if (!usuario) return fallo(404, 'Usuario no encontrado');

        const guardados = leerCambiosDePerfil();
        guardados[usuario.id] = { ...guardados[usuario.id], nombre };
        localStorage.setItem(CLAVE_PERFILES, JSON.stringify(guardados));
        return ok(200, sinPassword({ ...usuario, nombre }));
      });
    },
    // [IA] fin

    // [IA] inicio · ia/2026-11-13_mvtiasfelipe69_admin-responsive.md
    // GET /api/usuarios (perfiles públicos para administración)
    getUsuarios(opts = {}) {
      return ejecutar(opts, async () => {
        const usuarios = await leerUsuarios();
        return ok(200, usuarios.map(sinPassword));
      });
    },
    // [IA] fin

    // GET /api/canciones?busqueda=&genero=
    getCanciones(opts = {}) {
      return ejecutar(opts, async () => {
        const termino = (opts.busqueda || '').trim().toLowerCase();
        let data = await leerMock('canciones');
        if (opts.genero) data = data.filter((c) => c.genero === opts.genero);
        if (termino) {
          data = data.filter(
            (c) => c.titulo.toLowerCase().includes(termino) || c.artista.toLowerCase().includes(termino)
          );
        }
        return ok(200, data);
      });
    },

    // GET /api/canciones/:id
    getCancion(id, opts = {}) {
      return ejecutar(opts, async () => {
        const cancion = (await leerMock('canciones')).find((c) => c.id === String(id));
        return cancion ? ok(200, cancion) : fallo(404, 'Canción no encontrada');
      });
    },

    // GET /api/artistas
    getArtistas(opts = {}) {
      return ejecutar(opts, async () => ok(200, await leerMock('artistas')));
    },

    // GET /api/artistas/:id
    getArtista(id, opts = {}) {
      return ejecutar(opts, async () => {
        const artista = (await leerMock('artistas')).find((a) => a.id === String(id));
        return artista ? ok(200, artista) : fallo(404, 'Artista no encontrado');
      });
    },

    // GET /api/artistas/:id/canciones
    getCancionesDeArtista(id, opts = {}) {
      return ejecutar(opts, async () => {
        const artista = (await leerMock('artistas')).find((a) => a.id === String(id));
        if (!artista) return fallo(404, 'Artista no encontrado');
        const canciones = (await leerMock('canciones')).filter((c) => c.artistaId === String(id));
        return ok(200, canciones);
      });
    },

    // GET /api/generos
    getGeneros(opts = {}) {
      return ejecutar(opts, async () => ok(200, await leerMock('generos')));
    },
    // GET /api/playlists
    // [IA] inicio · ia/2026-12-19_carlitos1009-udp_vista-playlists-api.md
    getPlaylists() 
    {
      return pedirServidor('/playlists');
    },
// [IA] fin

    // GET /api/playlists/:id
    getPlaylist(id, opts = {}) {
      return sobrePlaylist(id, opts, async ({ playlist }) => {
        const catalogo = await leerMock('canciones');
        const canciones = playlist.cancionIds
          .map((cid) => catalogo.find((c) => c.id === cid))
          .filter(Boolean);
        return ok(200, { ...playlist, canciones });
      });
    },

    // POST /api/playlists   cuerpo: { nombre, descripcion }
    // [IA] inicio · ia/2026-12-19_carlitos1009-udp_vista-playlists-api.md
    crearPlaylist(datos = {}) 
    {
      return pedirServidor('/playlists', 
      {
        method: 'POST',
        body: datos,
      });
    },
    // [IA] fin
    // [IA] inicio · ia/2026-12-19_carlitos1009-udp_modal-eliminar-toast-403.md
    // DELETE /api/playlists/:id
      eliminarPlaylist(id) 
      {
      return pedirServidor(`/playlists/${id}`, {
        method: 'DELETE',
      });
      },
    // [IA] fin
    // PATCH /api/playlists/:id   cuerpo: { nombre?, descripcion? }
    editarPlaylist(id, cambios = {}, opts = {}) {
      return sobrePlaylist(id, opts, async ({ usuario, lista, playlist }) => {
        const v = validarPlaylist({ ...playlist, ...cambios });
        if (v.error) return fallo(400, v.error);
        if (nombreRepetido(lista, usuario.id, v.nombre, playlist.id)) {
          return fallo(409, 'Ya tienes una playlist con ese nombre');
        }
        playlist.nombre = v.nombre;
        playlist.descripcion = v.descripcion;
        guardarPlaylists(lista);
        return ok(200, playlist);
      });
    },
    // POST /api/playlists/:id/canciones   cuerpo: { cancionId }
    agregarCancionAPlaylist(id, cancionId, opts = {}) {
      return sobrePlaylist(id, opts, async ({ lista, playlist }) => {
        const existe = (await leerMock('canciones')).some((c) => c.id === String(cancionId));
        if (!existe) return fallo(404, 'Canción no encontrada');
        if (playlist.cancionIds.includes(String(cancionId))) {
          return fallo(409, 'La canción ya está en la playlist');
        }
        playlist.cancionIds.push(String(cancionId));
        guardarPlaylists(lista);
        return ok(201, playlist);
      });
    },

    // DELETE /api/playlists/:id/canciones/:cancionId
    quitarCancionDePlaylist(id, cancionId, opts = {}) {
      return sobrePlaylist(id, opts, async ({ lista, playlist }) => {
        if (!playlist.cancionIds.includes(String(cancionId))) {
          return fallo(404, 'La canción no está en la playlist');
        }
        playlist.cancionIds = playlist.cancionIds.filter((c) => c !== String(cancionId));
        guardarPlaylists(lista);
        return ok(200, playlist);
      });
    },
    // [IA] fin
  };

  // [IA] inicio · ia/2026-11-12_yisuscrist67_perfil.md
  // Herramientas del simulador (no son endpoints: no pasan por ejecutar(), así nunca fallan).
  window.api.simulador = {
    leer() {
      const cfg = leerConfig();
      return {
        forzarError: Number(cfg.forzarError) || (cfg.forzarError === true ? 500 : 0),
        probFalla: Math.min(1, Math.max(0, Number(cfg.probFalla) || 0)),
      };
    },

    guardar({ forzarError = 0, probFalla = 0 } = {}) {
      const cfg = {
        forzarError: Number(forzarError) || 0,
        probFalla: Math.min(1, Math.max(0, Number(probFalla) || 0)),
      };
      localStorage.setItem(CLAVE_CONFIG, JSON.stringify(cfg));
      return cfg;
    },

    // Borra todo lo que la app guardó en este navegador (claves "aresTotoless:...").
    restablecer() {
      Object.keys(localStorage)
        .filter((clave) => clave.startsWith(PREFIJO))
        .forEach((clave) => localStorage.removeItem(clave));
      Object.keys(cache).forEach((nombre) => delete cache[nombre]);
    },
  };
  // [IA] fin

  // [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md
  const BASE_HTTP = (window.CONFIG?.url || 'http://localhost:3000/api').replace(/\/$/, '');

  // Token de la sesión (lo guarda Yisus). Acuerda la clave con él.
  function tokenGuardado() {
    try {
      return JSON.parse(localStorage.getItem('aresTotoless:token'));
    } catch {
      return null;
    }
  }

  async function pedirHttp(metodo, ruta, { cuerpo, query } = {}) {
    const qs = new URLSearchParams(
      Object.entries(query || {}).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();

    const headers = {};
    if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
    const token = tokenGuardado();
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`${BASE_HTTP}${ruta}${qs ? `?${qs}` : ''}`, {
        method: metodo,
        headers,
        body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      });
    } catch {
      return { ok: false, status: 0, data: null, error: 'No hay conexión con el servidor.' };
    }

    const json = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
      return { ok: false, status: res.status, data: null, error: json?.error ?? `Error ${res.status}`, errores: json?.errores };
    }
    return { ok: true, status: res.status, data: json?.data ?? null, error: null, meta: json?.meta };
  }

  // En modo http, el catálogo llama a la API en vez de leer los mocks.
  if (window.CONFIG?.modo === 'http') {
    Object.assign(window.api, {
      getCanciones: (o = {}) =>
        pedirHttp('GET', '/canciones', {
          query: { busqueda: o.busqueda, genero: o.genero, orden: o.orden, pagina: o.pagina, limite: o.limite },
        }),
      getCancion: (id) => pedirHttp('GET', `/canciones/${id}`),
      getArtistas: () => pedirHttp('GET', '/artistas'),
      getArtista: (id) => pedirHttp('GET', `/artistas/${id}`),
      getCancionesDeArtista: (id) => pedirHttp('GET', `/artistas/${id}/canciones`),
      getGeneros: () => pedirHttp('GET', '/generos'),
    });
  }
  // [IA] fin
})();
// [IA] fin