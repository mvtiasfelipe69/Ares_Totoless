# Transporte HTTP en el frontend y Explorar con paginación del servidor

- **Fecha:** 2026-12-19
- **Integrante:** Matías Herrera (@mvtiasfelipe69)
- **Herramienta y modelo:** Claude (haiku 5.5)
- **Archivos afectados:** js/config.js (nuevo), js/api.js (bloque pedirHttp y Object.assign), js/vistas.js (carga del catálogo y componente explorar), index.html (script de config y estados de Explorar)

## Objetivo

Conectar el frontend a la API real (criterio D1) sin reescribir las vistas: un archivo de configuración decide si `window.api` usa mocks o HTTP. Explorar pasa a pedir búsqueda, filtros y paginación al servidor, con estados de carga, vacío y error (criterios D2 y A4).

## Conversación (texto completo, sin editar)

### Prompt 1

Este es el ultimo estado del proyecto, en base al estado actua del proyecto, a lo que pide la rubrica, y al plan de nosotros. Divide mis tareas y estructuralas en un plan de accion para hacer paso a paso.

### Respuesta 1

Fase 4: transporte HTTP del frontend (PR 3)

Rama: feat/front-http, desde main con el PR 2 integrado.

6.1 js/config.js (nuevo)

Este es el cambio de configuración que pide la pauta. Como el proyecto usa Live Server en lugar de Vite, js/config.js reemplaza a VITE_API_MODO. Explícalo en el README.

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md
// Cambiar solo esta configuración para pasar de datos simulados a la API real.
window.CONFIG = {
  modo: 'http',                       // 'http' o 'mock'
  url: 'http://localhost:3000/api',
};
// [IA] fin

En index.html, antes de js/api.js:

html
<!-- [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md -->
<script src="js/config.js"></script>
<!-- [IA] fin -->
<script src="js/api.js"></script>

6.2 Transporte en js/api.js

Agrega este bloque al final de js/api.js, dentro del IIFE y después de window.api.simulador:

js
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

Las funciones de playlists y usuarios no se tocan aquí. Carlos y Yisus las integran con el mismo patrón.

6.3 Modo mock y el campo meta

En modo mock, getCanciones no devuelve meta. Explorar usa meta.totalPaginas, así que en modo mock la vista se rompe. Elige una de estas dos opciones y anótala en el README:

Mantener el mock solo para desarrollo, y en getCanciones de api.js devolver también meta calculada en el cliente.
Dejar modo: 'http' como única configuración en la entrega final.

6.4 Inicio: carga del catálogo

En js/vistas.js, dentro de Alpine.store('catalogo'), cambia la carga. Como la API pagina, pide el máximo permitido:

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md
const respuestas = await Promise.all([
  api.getCanciones({ limite: 50 }),
  api.getArtistas(),
  api.getGeneros(),
]);
// [IA] fin

6.5 Explorar con paginación del servidor

Reemplaza el componente explorar completo en js/vistas.js:

js
// [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md
Alpine.data('explorar', () => ({
  genero: '',
  orden: 'titulo_asc',
  pagina: 1,
  porPagina: 6,
  resultados: [],
  meta: { total: 0, pagina: 1, totalPaginas: 1 },
  cargando: false,
  error: null,
  temporizador: null,
  peticion: 0,

  init() {
    this.$watch('genero', () => this.reiniciar());
    this.$watch('orden', () => this.reiniciar());
    // Espera 300 ms tras la última tecla antes de consultar.
    this.$watch('$store.catalogo.busqueda', () => {
      clearTimeout(this.temporizador);
      this.temporizador = setTimeout(() => this.reiniciar(), 300);
    });
    this.cargar();
  },

  reiniciar() {
    this.pagina = 1;
    this.cargar();
  },

  async cargar() {
    // Descarta respuestas viejas si el usuario cambia filtros rápido.
    const numero = ++this.peticion;
    this.cargando = true;
    this.error = null;

    const res = await window.api.getCanciones({
      busqueda: Alpine.store('catalogo').busqueda.trim(),
      genero: this.genero,
      orden: this.orden,
      pagina: this.pagina,
      limite: this.porPagina,
    });

    if (numero !== this.peticion) return;
    this.cargando = false;

    if (!res.ok) {
      this.error = res.error;
      return;
    }
    this.resultados = res.data;
    this.meta = res.meta;
  },

  anterior() {
    if (this.pagina > 1) {
      this.pagina--;
      this.cargar();
    }
  },

  siguiente() {
    if (this.pagina < this.meta.totalPaginas) {
      this.pagina++;
      this.cargar();
    }
  },
}));
// [IA] fin

6.6 Actualizar #vista_explorar en index.html

Dentro de la sección #vista_explorar, cambia las referencias. Busca cada una con Ctrl+F porque también aparecen en la paginación:

Antes	Después
filtradas.length	meta.total
paginadas	resultados
totalPaginas	meta.totalPaginas

6.7 Estados de Explorar en index.html

Reemplaza los bloques de estado de Explorar:

html
<!-- [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md -->
<!-- Cargando -->
<div x-show="cargando" class="text-center py-5">
  <div class="spinner-border" role="status"><span class="visually-hidden">Cargando…</span></div>
</div>

<!-- Error con reintento -->
<div x-show="!cargando && error" class="alert alert-danger d-flex justify-content-between align-items-center" role="alert" style="display:none;">
  <span x-text="error"></span>
  <button type="button" class="btn btn-sm btn-outline-light" @click="cargar()">Reintentar</button>
</div>

<!-- Vacío -->
<div x-show="!cargando && !error && resultados.length === 0" class="border border-secondary rounded p-4 text-center text-secondary" style="display:none;">
  No se encontraron canciones con esos filtros.
</div>
<!-- [IA] fin -->

La tabla usa x-for="c in resultados" y se muestra con x-show="!cargando && !error && resultados.length > 0". Los botones de paginación llaman a anterior() y siguiente().

6.8 Verificación

En la consola del navegador:

js
CONFIG.modo
await api.getCanciones({ busqueda: 'weeknd' })   // status 200 con meta

En Explorar, cada cambio de filtro o página debe generar una petición a localhost:3000/api/canciones en la pestaña Network. Apaga la API con Ctrl+C y verifica que aparezca el error con Reintentar. Vuelve a encenderla y pulsa Reintentar.

### Prompt 2

acuerdate de los comentarios ia, y los archivos .md y readme de la seccion ia

### Respuesta 2

Creé cinco registros con la estructura de los demás y actualicé ia/README.md con cinco filas nuevas. Están en ia/ del repo y en las salidas.

Archivos:

2026-12-19_mvtiasfelipe69_esqueleto-backend.md
2026-12-19_mvtiasfelipe69_modelos-siembra.md
2026-12-19_mvtiasfelipe69_catalogo-api.md
2026-12-19_mvtiasfelipe69_transporte-http.md
2026-12-19_mvtiasfelipe69_readme-ia.md

Cada uno tiene fecha, integrante, herramienta, archivos afectados, objetivo, conversación, qué se incorporó y verificación. Los prompts son los tuyos de esta conversación, copiados exactos.

## Qué se incorporó al proyecto

- `js/config.js`: `window.CONFIG = { modo, url }`. Reemplaza a `VITE_API_MODO` porque el proyecto usa Live Server, no Vite. Se carga antes de `api.js`.
- `api.js`: `pedirHttp` con token opcional, errores de red con `status: 0` y `errores` por campo. Cuando el modo es `http`, reemplaza `getCanciones`, `getCancion`, `getArtistas`, `getArtista`, `getCancionesDeArtista` y `getGeneros`.
- `vistas.js`: el catálogo de Inicio pide hasta 50 canciones; el componente `explorar` pide al servidor con debounce de 300 ms y descarta respuestas antiguas con un contador de petición.
- `index.html`: las referencias de Explorar pasan a `resultados` y `meta`; se agregan los estados de cargando, error con Reintentar y vacío.
- Pendiente de decisión del equipo: en modo `mock`, `getCanciones` no devuelve `meta`. Se debe elegir entre calcularla en el cliente o dejar `modo: 'http'` como configuración final.

## Verificación

- `CONFIG.modo` vale `'http'` y `api.getCanciones({ busqueda: 'weeknd' })` devuelve status 200 con `meta`.
- Cada cambio de filtro o página genera una petición a `localhost:3000/api/canciones` en Network.
- Con la API apagada, Explorar muestra el error con Reintentar; al encender la API y pulsar Reintentar, carga los datos.
- Entiendo por qué se descartan respuestas antiguas y por qué el token se lee de localStorage.