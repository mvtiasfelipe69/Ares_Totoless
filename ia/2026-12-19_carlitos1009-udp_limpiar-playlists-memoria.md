# Eliminación de datos de playlists en memoria y localStorage (Hito 3)
**Fecha:** 2026-12-19
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** ChatGPT / asistente externo (según la consulta que hiciste)
**Archivos afectados:** js/api.js
## Objetivo
Revisar y retirar referencias residuales a datos de playlists en memoria o localStorage para que el servidor sea la fuente de verdad.
## Conversación (texto completo, sin editar)
### Prompt 1
ya mi broder el modal de eliminar con el toast en 403 esta listo y para terminar , me puedes enseñarme como revisar y sacar todo lo que quede de `datosPlaylists` en memoria en `app.js` (o donde quede) para que toda la info venga solo del server ,  Dame el paso a paso asi tipo resumen
### Respuesta 1
¡Vamos con el último aseo, broder! La meta es que `datosPlaylists` deje de ser una fuente de datos: las playlists se cargan desde el backend y cualquier creación, edición o eliminación se refleja con respuestas del servidor. La lista que mantengas en Alpine será solo estado temporal de la interfaz, no almacenamiento persistente.

Te recomiendo hacerlo en este orden, sin borrar código a ciegas:

## **Paso a paso**

### **1. Buscar todas las referencias**

En VS Code abre la búsqueda global con `Ctrl + Shift + F` y busca, una por una:

- `datosPlaylists`
- `localStorage`
- `sessionStorage`
- `getPlaylists`
- `crearPlaylist`
- `eliminarPlaylist`
- `playlist`

Revisa especialmente `app.js`, `api.js` y `playlists.js`.

También puedes hacerlo desde la terminal, ubicado en la carpeta del proyecto:

```
grep -RniE "datosPlaylists|getPlaylists|crearPlaylist|eliminarPlaylist|localStorage" \
  --exclude-dir=node_modules \
  --exclude-dir=.git .
```

### **2. Eliminar la fuente de datos simulada**

En tu versión anterior, `js/api.js` tenía una simulación de playlists que utilizaba `localStorage`.

Busca y elimina:

- El arreglo inicial con playlists de prueba, como `datosPlaylists`.
- Las funciones que agregan, modifican o eliminan playlists directamente de ese arreglo.
- Las funciones que guardan o recuperan playlists desde `localStorage`.

**Ojo:** no elimines todo `localStorage`. Tu sesión y otros datos podrían seguir necesitándolo. Elimina solamente lo relacionado con playlists.

### **3. Dejar&#x20;**`api.js`**&#x20;como intermediario del servidor**

La idea es que las funciones de playlists hagan peticiones HTTP:

```
window.api = {
  async getPlaylists() {
    return pedirServidor('/playlists');
  },

  async crearPlaylist(datos) {
    return pedirServidor('/playlists', {
      method: 'POST',
      body: datos
    });
  },

  async eliminarPlaylist(id) {
    return pedirServidor(`/playlists/${id}`, {
      method: 'DELETE'
    });
  }
};
```

Si tienes otras operaciones, como editar playlists, también deben utilizar `pedirServidor()`.

### **4. Revisar&#x20;**`playlists.js`

Aquí sí puedes mantener:

```
lista: [],
cargando: false,
error: null,
```

No es necesario eliminar `lista`: Alpine necesita guardar temporalmente los datos para dibujar las tarjetas en pantalla.

La diferencia es:

| Antes                                         | Ahora                                                |
| --------------------------------------------- | ---------------------------------------------------- |
| Las playlists se obtienen de datos simulados. | Se obtienen mediante GET al servidor.                |
| Crear modifica datos locales.                 | Crear utiliza POST.                                  |
| Eliminar modifica datos locales.              | Eliminar utiliza DELETE.                             |
| Los datos dependen de localStorage.           | Los datos persistentes están en SQLite.              |
| La vista puede mostrar información antigua.   | La vista se actualiza con la respuesta del servidor. |

### **5. Revisar&#x20;**`app.js`

Busca si existe alguna inicialización parecida a:

```
Alpine.store('playlists', {
  lista: datosPlaylists
});
```

Si existe, reemplaza esa dependencia por una lista vacía:

```
Alpine.store('playlists', {
  lista: [],
  cargando: false,
  error: null
});
```

Si `app.js` solamente registra los componentes y stores de Alpine, no necesitas modificarlo.

### **6. Comprobar que no quede almacenamiento local de playlists**

Cuando termines, vuelve a buscar:

```
datosPlaylists
```

Idealmente no debería quedar ninguna referencia.

También revisa las claves específicas de playlists en `localStorage` y elimina su uso en el código. Si quieres limpiar datos antiguos del navegador, hazlo una sola vez desde la consola:

```
localStorage.removeItem('aresTotoless:playlists');
```

No borres la clave de sesión ni el token.

## **7. Prueba final**

**Checklist para comprobar que todo viene del servidor**

0 de 7 comprobaciones

0%

Abro la vista y las playlists se cargan desde GET.

Creo una playlist y aparece en la vista.

Recargo el navegador y la playlist sigue existiendo.

Cierro y vuelvo a iniciar el backend: la playlist sigue existiendo.

Elimino una playlist y desaparece de la vista.

Busco datosPlaylists en todo el proyecto y no quedan referencias.

Reviso localStorage y no se guardan playlists allí.

**Una última precaución:** no ejecutes el script `sembrar.js` para probar persistencia después de crear datos reales, porque utiliza `db.sync({ force: true })` y puede borrar las tablas existentes.

Con esto dejas separadas las responsabilidades: **SQLite almacena, Express entrega los datos,&#x20;**`api.js`**&#x20;comunica y Alpine solamente muestra la información.**

No tengo accesible ahora mismo el ZIP para verificar cada referencia exacta de tu `app.js`; estos pasos siguen la estructura que revisamos anteriormente. Si me vuelves a adjuntar el proyecto, puedo revisar contigo las referencias restantes y decirte exactamente qué líneas borrar y cuáles conservar.
## Qué se incorporó al proyecto
- Verificación de referencias de playlists en frontend y limpieza de mocks/almacenamiento local residual en js/api.js sin afectar sesión ni token.
## Verificación
- Búsqueda de referencias en el repo y comprobación de carga/creación/eliminación contra la API.

### Commit 3 y Pull Request

1. Commit en tu rama:
   ```text
   [IA] refactor(app): quitar datos en memoria de playlists
   ```[cite: 11]
2. Haz `git push` de tu rama (sin `force-push` a `main`) y abre el Pull Request hacia `main`[cite: 10, 14].
3. Antes de pedir review, chequea que no se hayan colado `.env`, `node_modules/` ni `*.sqlite`, y que `ia/README.md` tenga los 3 registros de hoy[cite: 8, 11, 12].