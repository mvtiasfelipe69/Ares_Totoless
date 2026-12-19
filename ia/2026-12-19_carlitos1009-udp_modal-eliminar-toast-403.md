# Modal de confirmación al eliminar y toast en 403 (Hito 3)
**Fecha:** 2026-12-19
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** ChatGPT / asistente externo
**Archivos afectados:** js/api.js, js/playlists.js, index.html
## Objetivo
Implementar el flujo de eliminación de playlists en dos etapas con modal de confirmación y mostrar un toast de error cuando el servidor responde 403 (sin cerrar la sesión).
## Conversación (texto completo, sin editar)
### Prompt 1
y como seria un ejemplo de code para borrar una playlist con confirmacion , que guarde cual voy a eliminar , y si el servidor responde que no tengo permisos (403) que muestre un toast de error sin cerrar sesion y si se borra bien que actualice la vista
### Respuesta 1
¡Siii, amigo! La idea es que la eliminación tenga **dos etapas**: primero guardamos qué playlist quiere borrar el usuario y mostramos la confirmación; recién cuando acepta hacemos la petición al servidor.

Y hay un detalle importante: si el servidor responde `403`, mostramos el toast, pero **no cerramos la sesión ni borramos la playlist de la vista**.

Te dejo un ejemplo adaptado a la estructura de tu proyecto.

## **1. Guardar la playlist seleccionada**

En `js/playlists.js`, dentro del store de playlists, agregaría estos estados:

```
playlistAEliminar: null,
eliminando: false,
```

Luego, estos métodos:

```
seleccionarParaEliminar(playlist) {
  // Guardamos la playlist completa que el usuario quiere eliminar.
  this.playlistAEliminar = playlist;

  const modal = document.getElementById('modalConfirmarEliminar');

  if (modal) {
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
},

cancelarEliminacion() {
  this.playlistAEliminar = null;

  const modal = document.getElementById('modalConfirmarEliminar');

  if (modal) {
    bootstrap.Modal.getOrCreateInstance(modal).hide();
  }
},

async confirmarEliminacion() {
  if (!this.playlistAEliminar || this.eliminando) return;

  const id = this.playlistAEliminar.id;

  this.eliminando = true;

  const res = await window.api.eliminarPlaylist(id);

  this.eliminando = false;

  if (!res.ok) {
    if (res.status === 403) {
      mostrarToast('No tienes permisos para eliminar esta playlist.', 'error');
      return;
    }

    if (res.status === 401) {
      // La sesión expiró. El manejo de esto corresponde a la capa API.
      return;
    }

    mostrarToast(res.error || 'No se pudo eliminar la playlist.', 'error');
    return;
  }

  // Eliminación exitosa: actualizamos la vista.
  this.lista = this.lista.filter(playlist => playlist.id !== id);

  this.playlistAEliminar = null;

  const modal = document.getElementById('modalConfirmarEliminar');

  if (modal) {
    bootstrap.Modal.getOrCreateInstance(modal).hide();
  }

  mostrarToast('Playlist eliminada correctamente.', 'success');
},
```

La parte clave es esta:

```
this.lista = this.lista.filter(playlist => playlist.id !== id);
```

Así quitamos de la vista únicamente la playlist eliminada, sin necesidad de recargar toda la página.

## **2. Conectar la eliminación con el servidor**

En `js/api.js`, dentro de `window.api`, agregamos:

```
eliminarPlaylist(id) {
  return pedirServidor(`/playlists/${id}`, {
    method: 'DELETE'
  });
},
```

Esto aprovecha el método `pedirServidor()` que vimos antes, por lo que también permite manejar respuestas `403`, `401` y errores de conexión.

## **3. Crear el modal de confirmación**

En el HTML de tu proyecto, agregamos un modal de Bootstrap:

```
<div
  class="modal fade"
  id="modalConfirmarEliminar"
  tabindex="-1"
  aria-hidden="true"
>
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <div class="modal-header">
        <h5 class="modal-title">Eliminar playlist</h5>

        <button
          type="button"
          class="btn-close"
          data-bs-dismiss="modal"
          aria-label="Cerrar"
          @click="$store.playlists.cancelarEliminacion()"
        ></button>
      </div>

      <div class="modal-body">
        ¿Estás seguro de que quieres eliminar
        <strong x-text="$store.playlists.playlistAEliminar?.nombre"></strong>?

        Esta acción no se puede deshacer.
      </div>

      <div class="modal-footer">

        <button
          class="btn btn-secondary"
          @click="$store.playlists.cancelarEliminacion()"
          :disabled="$store.playlists.eliminando"
        >
          Cancelar
        </button>

        <button
          class="btn btn-danger"
          @click="$store.playlists.confirmarEliminacion()"
          :disabled="$store.playlists.eliminando"
        >
          <span x-show="!$store.playlists.eliminando">
            Eliminar
          </span>

          <span x-show="$store.playlists.eliminando">
            Eliminando...
          </span>
        </button>

      </div>
    </div>
  </div>
</div>
```

## **4. Conectar el botón de eliminar**

En cada tarjeta de playlist, en lugar de ejecutar directamente la eliminación, llamamos al método de selección:

```
<button
  class="btn btn-danger"
  @click="$store.playlists.seleccionarParaEliminar(pl)"
>
  Eliminar
</button>
```

De esta forma, el botón no elimina inmediatamente: primero guarda la playlist seleccionada y abre el modal.

## **5. Resultado esperado**

**Flujo de eliminación**

1. Usuario presiona «Eliminar» en una playlist.
2. Se guarda la playlist seleccionada en `playlistAEliminar`.
3. Se abre el modal mostrando el nombre de esa playlist.
4. Usuario confirma y se envía `DELETE /api/playlists/:id`.
5. **Respuesta del servidor:**
   - `200`: se quita de la vista y aparece toast de éxito.
   - `403`: aparece toast de error, se mantiene la playlist y la sesión sigue activa.
   - `401`: se ejecuta el manejo de sesión expirada.
   - Error de conexión: aparece toast de error.

**Ojo con dos detalles:**

- `mostrarToast()` representa tu función de notificaciones. Hay que conectarla con el sistema de toast que tenga tu proyecto; no asumir que ya existe.
- El backend ya tiene una ruta `DELETE /:id` protegida con `autenticar` y `soloAutorOAdmin`, según lo que revisamos. Por eso el `403` debe venir del servidor cuando el usuario no tiene autorización.

Con esto tienes el comportamiento que buscas, sin mezclar el error de permisos con el cierre de sesión.
## Qué se incorporó al proyecto
- Método eliminarPlaylist(id) usando pedirServidor con DELETE en js/api.js.
- Estado playlistAEliminar y métodos seleccionarParaEliminar, cancelarEliminacion y confirmarEliminacion (con toast en 403 usando Alpine.store('toasts')?.mostrar) en js/playlists.js.
- Modal modalConfirmarEliminar y botón de eliminar en index.html.
## Verificación
- Revisión manual de marcas // [IA] inicio y // [IA] fin, y prueba de eliminación exitosa y error 403 sin cierre de sesión.