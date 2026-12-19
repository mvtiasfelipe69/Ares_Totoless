// [IA] inicio · ia/2026-11-11_mvtiasfelipe69_api_js
// Estado Alpine de las vistas de música: catálogo compartido, Explorar y detalles.
document.addEventListener('alpine:init', () => {
  Alpine.store('catalogo', {
    canciones: [],
    artistas: [],
    generos: [],
    busqueda: '',
    cargando: false,
    cargado: false,
    error: null,

    async cargar(forzar = false) {
      if (this.cargando || (this.cargado && !forzar)) return;
      this.cargando = true;
      this.error = null;
      // [IA] inicio · ia/2026-12-19_mvtiasfelipe69_transporte-http.md
      const respuestas = await Promise.all([
        api.getCanciones({ limite: 50 }),
        api.getArtistas(),
        api.getGeneros(),
      ]);
      // [IA] fin
      const fallida = respuestas.find((r) => !r.ok);
      if (fallida) {
        this.error = fallida.error;
      } else {
        [this.canciones, this.artistas, this.generos] = respuestas.map((r) => r.data);
        this.cargado = true;
      }
      this.cargando = false;
    },

    fmt(segundos) {
      return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
    },
  });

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

  Alpine.data('detalleCancion', () => {
    let token = 0; // descarta respuestas de cargas anteriores
    return {
      cancion: null,
      cargando: false,
      error: null,
      status: null,

      async cargar(id) {
        const mio = ++token;
        this.cargando = true;
        this.error = null;
        this.cancion = null;
        const res = await api.getCancion(id);
        if (mio !== token) return;
        this.status = res.status;
        if (res.ok) this.cancion = res.data;
        else this.error = res.error;
        this.cargando = false;
      },
    };
  });

  Alpine.data('detalleArtista', () => {
    let token = 0;
    return {
      artista: null,
      canciones: [],
      cargando: false,
      error: null,
      status: null,

      async cargar(id) {
        const mio = ++token;
        this.cargando = true;
        this.error = null;
        this.artista = null;
        const [a, c] = await Promise.all([api.getArtista(id), api.getCancionesDeArtista(id)]);
        if (mio !== token) return;
        const fallida = [a, c].find((r) => !r.ok);
        if (fallida) {
          this.status = fallida.status;
          this.error = fallida.error;
        } else {
          this.artista = a.data;
          this.canciones = c.data;
        }
        this.cargando = false;
      },
    };
  });
});
// [IA] fin