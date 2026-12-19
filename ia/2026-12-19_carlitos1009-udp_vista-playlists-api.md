# Vista de playlists conectada a la API y sesión con JWT (Hito 3)
**Fecha:** 2026-12-19
**Integrante:** Carlos Cereceda (@carlitos1009-udp)
**Herramienta y modelo:** ChatGPT / asistente externo
**Archivos afectados:** js/api.js, js/playlists.js, js/sesion.js
## Objetivo
Conectar la vista de playlists al backend para persistir cambios al reiniciar, manejar estados de carga/vacío/error y expirar la sesión ante 401.
## Conversación (texto completo, sin editar)
### Prompt 1
broder ayudame a que la vista de playlists guarde y cargue todo desde el servidor (que no se borre al reiniciar ), muestre carga/vacio/error y mande al login si caduca la sesion , que al borrar , que pida confirmación y si no tengo permiso muestre un toast , y dime como sacar los datos de playlists que quedaron en memoria
### Respuesta 1
Broder, vamos a dejar esa vista de playlists bien hecha, no solamente haciendo que funcione, sino que quede persistente y maneje correctamente todos los estados. 🤝

La idea es que **el servidor sea la única fuente de verdad**: si cierras la página, reinicias el backend o vuelves a iniciar sesión, tus playlists siguen ahí.

Estos son los comportamientos que vamos a implementar:

| Situación             | Comportamiento                         |
| --------------------- | -------------------------------------- |
| Entrar a playlists    | Cargar desde el servidor               |
| Mientras carga        | Mostrar indicador de carga             |
| No hay playlists      | Mostrar estado vacío                   |
| Error de servidor     | Mostrar mensaje y opción de reintentar |
| Sesión caducada (401) | Redirigir al login                     |
| Borrar playlist       | Pedir confirmación                     |
| Sin permisos (403)    | Mostrar toast de error                 |
| Borrado exitoso       | Actualizar la vista                    |

También vamos a eliminar la dependencia de los datos guardados solamente en memoria.

### **Cómo debería quedar técnicamente**

Por lo que habíamos trabajado, tu proyecto es una página inspirada en Spotify, con Bootstrap 5.3.3 y JavaScript. Necesito revisar cómo está armado actualmente el backend antes de darte código que pueda romper otras partes.

La estructura que quiero implementar es esta:

```
Frontend (Playlists)
    |
    | GET /api/playlists
    v
Backend
    |
    | Verifica sesión y permisos
    v
Base de datos
    |
    | Devuelve playlists del usuario
    v
Frontend actualiza la vista
```

Para las operaciones:

| Operación         | Endpoint sugerido           |
| ----------------- | --------------------------- |
| Listar playlists  | GET `/api/playlists`        |
| Crear playlist    | POST `/api/playlists`       |
| Eliminar playlist | DELETE `/api/playlists/:id` |

Y hay dos códigos HTTP especialmente importantes:

- `401`: sesión caducada o inexistente → login.
- `403`: usuario autenticado, pero sin permiso → toast.

### **Sobre las playlists que quedaron en memoria**

Hay que distinguir tres cosas:

1. **Array de JavaScript:** playlists guardadas en variables como `let playlists = [...]`.
2. **Almacenamiento del navegador:** datos en `localStorage` o `sessionStorage`.
3. **Memoria del servidor:** playlists guardadas en variables del backend, que desaparecen al reiniciarlo.

Lo que queremos es migrar los datos que correspondan a la base de datos y dejar de depender de esas variables.

### **Necesito que me pases el proyecto**

**Súbeme el ZIP completo del repositorio actual**, incluyendo frontend y backend.

Así puedo revisar:

- Cómo está construida la vista de playlists.
- Dónde se almacenan actualmente.
- Cómo funciona el login y la sesión.
- Qué base de datos están utilizando.
- Cómo funcionan actualmente los permisos y las notificaciones.

Con eso trabajamos directamente sobre tu código, conservamos el diseño de Spotify y te indico exactamente qué archivos modificar.

**Importante:** también vamos a identificar los datos antiguos para que no se pierdan durante la migración ni queden playlists duplicadas. 🤝

### Prompt 2 (adjunte el zip)
okey aqui ta el ZIP , Dame un ejemplo de code para el primer avance sobre conectar la vista de playlists al servidor para crear y listar que se mantenga al reiniciar , estados de carga/vacio/error , errores si falla la validacion y mandar al login si caduca la sesion , dsp en los siguientes mensajes te pido el modal de borrar con el toast de 403 y la limpieza de memoria

### Respuesta 2
Broder, ya revisé el ZIP completo. Y hay algo importante: **ya tienes buena parte del backend preparada; no necesitamos construirlo todo desde cero.** De hecho, encontré que ya utilizan Sequelize y SQLite, y que el modelo `Playlist` está creado.

Pero también encontré una diferencia importante entre lo que tienes y lo que queremos conseguir.

## **1. Diagnóstico de tu proyecto**

Ya existe

- `backend/src/db.js`: conexión a SQLite.
- `backend/src/modelos/Playlist.js`: modelo de playlists.
- `backend/src/controladores/playlistsControlador.js`: funciones para listar y crear.
- `backend/src/rutas/playlistsRutas.js`: rutas de playlists.
- `js/playlists.js`: store de Alpine para la vista.
- `index.html`: ya contempla carga, error y estado vacío.

Hay que corregir

1. `js/api.js` todavía trabaja con playlists mediante `localStorage`. No está llamando al backend.
2. `js/sesion.js` guarda al usuario, pero no un token JWT.
3. Falta `backend/src/middlewares/autenticar.js`.
4. Falta el modelo `Usuario.js` que necesita el controlador.
5. El servidor solamente ejecuta `db.authenticate()`, pero no sincroniza los modelos con SQLite.
6. El endpoint GET de playlists actualmente no exige autenticación y devuelve todas las playlists.

**Conclusión:** no basta con cambiar el frontend. Hay que conectar correctamente ambos lados y respetar la autenticación.

## **2. Primer cambio: persistencia real en SQLite**

En `backend/src/servidor.js`, cambia el bloque de conexión por este:

```
import { app } from './app.js';
import { db } from './db.js';
import { config } from './config.js';
import './modelos/index.js';

// Importar y configurar aquí todos los modelos y asociaciones.

try {
  await db.authenticate();

  // Crea las tablas que todavía no existen sin borrar los registros.
  await db.sync();

  console.log('Base de datos conectada correctamente.');
} catch (error) {
  console.error('Error al iniciar la base de datos:', error);
  process.exit(1);
}

app.listen(config.puerto, () => {
  console.log(`API en http://localhost:${config.puerto}/api`);
});
```

**Ojo:** esto presupone que todos los modelos y asociaciones están registrados. En tu ZIP todavía falta integrar `Usuario.js`, así que primero hay que resolver esa dependencia.

Otra advertencia importante: `backend/scripts/sembrar.js` utiliza `db.sync({ force: true })`. Eso elimina y vuelve a crear las tablas. No ejecutes `npm run sembrar` después de empezar a guardar playlists reales, porque perderías los datos.

## **3. Conectar el frontend con el servidor**

Este es el cambio principal del primer avance.

En `js/api.js`, vamos a dejar de utilizar `localStorage` para las playlists y crear un pequeño cliente HTTP.

Agrega esta función al principio del archivo, dentro del cierre que ya tienes:

```
const API_BASE = 'http://localhost:3000/api';

async function pedirServidor(ruta, opciones = {}) {
  try {
    const token = localStorage.getItem('aresTotoless:token');

    const respuesta = await fetch(`${API_BASE}${ruta}`, {
      method: opciones.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(opciones.body
        ? { body: JSON.stringify(opciones.body) }
        : {}),
    });

    const resultado = await respuesta.json().catch(() => ({}));

    if (respuesta.status === 401) {
      Alpine.store('sesion')?.expirar();

      return {
        ok: false,
        status: 401,
        error: 'Tu sesión ha caducado. Inicia sesión nuevamente.',
      };
    }

    if (!respuesta.ok) {
      return {
        ok: false,
        status: respuesta.status,
        error: resultado.message || resultado.error || 'Error del servidor.',
        errores: resultado.errores || {},
      };
    }

    return {
      ok: true,
      status: respuesta.status,
      data: resultado.data ?? resultado,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: 'No se pudo conectar con el servidor.',
    };
  }
}
```

Ahora, dentro de `window.api`, reemplaza las funciones de listar y crear playlists por estas:

```
getPlaylists() {
  return pedirServidor('/playlists');
},

crearPlaylist(datos = {}) {
  return pedirServidor('/playlists', {
    method: 'POST',
    body: datos,
  });
},
```

De momento, estamos conectando únicamente las operaciones GET y POST, como pediste.

**Importante:** el código presupone que el login del backend devuelve un JWT y que se guarda en `aresTotoless:token`. Tu login actual es simulado y no entrega ese token, por lo que todavía debemos integrar la autenticación real para que funcione de punta a punta.

## **4. Adaptar el store de playlists**

En `js/playlists.js`, ya tienes una función `cargar()`. Podemos mejorarla sin rehacer todo el store.

Reemplaza la propiedad `cargando` y la función `cargar()` por este bloque:

```
lista: [],
cargando: false,
cargado: false,
error: null,
status: null,

async cargar() {
  if (!Alpine.store('sesion')?.activa) {
    this.lista = [];
    this.cargado = false;
    return;
  }

  this.cargando = true;
  this.error = null;
  this.status = null;

  const res = await window.api.getPlaylists();

  this.cargando = false;
  this.status = res.status;

  if (!res.ok) {
    this.error = res.error;
    this.cargado = false;
    return;
  }

  this.lista = res.data;
  this.cargado = true;
},
```

Tu HTML ya tiene los cuatro elementos visuales necesarios:

- Spinner mientras `cargando` sea verdadero.
- Mensaje de error si existe `error`.
- Mensaje vacío cuando `lista.length` sea cero.
- Grid cuando existan playlists.

Así que no necesitamos modificar el diseño de esa sección por ahora.

## **5. Manejar errores de validación al crear**

Tu formulario ya valida que el nombre tenga entre 2 y 40 caracteres. Eso está bien, pero la validación del frontend no reemplaza la del servidor.

En el backend, el controlador debe seguir validando los datos recibidos:

```
export async function crearPlaylist(req, res, next) {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const descripcion = String(req.body.descripcion || '').trim();

    const errores = {};

    if (nombre.length < 2 || nombre.length > 40) {
      errores.nombre = 'El nombre debe tener entre 2 y 40 caracteres.';
    }

    if (descripcion.length > 100) {
      errores.descripcion = 'La descripción no puede superar los 100 caracteres.';
    }

    if (Object.keys(errores).length > 0) {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'Revisa los campos del formulario.',
        errores,
      });
    }

    const usuario = req.usuario;

    const creada = await Playlist.create({
      nombre,
      descripcion,
      usuarioId: usuario.id,
    });

    return res.status(201).json({ data: creada });

  } catch (error) {
    return next(error);
  }
}
```

De esta manera, aunque alguien intente enviar datos inválidos manipulando el navegador, el backend los rechazará.

Tu función `guardar()` actual ya contempla `res.ok` y muestra `res.error` en el formulario. Puedes conservarla para este primer avance.

## **6. Redirigir al login si caduca la sesión**

En `js/sesion.js`, dentro de `Alpine.store('sesion', {...})`, agrega esta función:

```
expirar() {
  this.usuario = null;
  this.destino = location.hash;

  localStorage.removeItem('aresTotoless:sesion');
  localStorage.removeItem('aresTotoless:token');

  location.replace('#vista_musica');

  const modal = document.getElementById('modalLogin');

  if (modal && window.bootstrap) {
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
},
```

También modifica `cerrar()` para eliminar el token:

```
localStorage.removeItem('aresTotoless:token');
```

Y cuando integremos el login real, cambiaremos `iniciar()` para recibir tanto el usuario como el token:

```
iniciar(usuario, token) {
  const { contrasena, password, ...publico } = usuario;

  this.usuario = publico;

  localStorage.setItem(
    'aresTotoless:sesion',
    JSON.stringify(publico)
  );

  localStorage.setItem('aresTotoless:token', token);

  if (this.destino) {
    location.hash = this.destino;
    this.destino = null;
  }
},
```

Así el frontend puede identificar una sesión caducada incluso si el usuario todavía aparece guardado en `localStorage`.

## **7. Dos correcciones necesarias en el backend**

Antes de probar, hay que solucionar estos detalles de tu código actual.

**A. Proteger el listado**

En `backend/src/rutas/playlistsRutas.js`, cambia:

```
router.get('/', listarPlaylists);
```

Por:

```
router.get('/', autenticar, listarPlaylists);
```

Esto evita que cualquier persona pueda consultar las playlists de todos los usuarios.

Esto requiere crear o integrar el middleware `autenticar.js`, que todavía no viene en el ZIP.

**B. Guardar el propietario de cada playlist**

En `backend/src/modelos/Playlist.js` falta declarar `usuarioId`. Agrega esta propiedad al modelo:

```
usuarioId: {
  type: DataTypes.INTEGER,
  allowNull: false,
  field: 'usuario_id',
},
```

Sin ella, tu controlador intenta guardar el propietario, pero el modelo no tiene definido ese atributo.

Además, el controlador actual importa `Usuario` desde `modelos/index.js`, pero ese modelo todavía no existe en el proyecto que me enviaste.

## **8. Cómo probaremos este primer avance**

Cuando integremos las dependencias de autenticación, la prueba será:

**Checklist de pruebas**

0 de 9 pruebas

0%

Iniciar sesión y obtener un token JWT.

Entrar a Mis Playlists y consultar GET /api/playlists.

Crear una playlist y comprobar la respuesta 201.

Comprobar que aparece inmediatamente en la vista.

Cerrar y volver a abrir el navegador.

Reiniciar el backend y comprobar que la playlist sigue existiendo.

Enviar un nombre inválido y comprobar que aparece el error.

Simular un token vencido y comprobar la redirección al login.

Comprobar que un usuario solo recibe sus propias playlists.

## **Mi recomendación para avanzar**

No tocaría todavía el modal de eliminación ni la limpieza de memoria, tal como planteaste.

Primero dejaría funcionando este circuito:

Objetivo del primer avance

**Login real → JWT → GET playlists → POST playlist → SQLite → reinicio → GET playlists nuevamente.**

Hay una dependencia que no quiero ocultarte: el ZIP todavía no contiene el módulo de autenticación ni el modelo de usuario del backend. Por eso, los fragmentos anteriores son la integración del primer avance, pero no sería correcto decirte que basta con pegarlos para tener todo funcionando.

Cuando completemos esa integración, podremos probar la persistencia real sin depender de los datos simulados de `js/api.js`.

## Qué se incorporó al proyecto
- Cliente HTTP con Bearer token y manejo de 401 en js/api.js (getPlaylists y crearPlaylist).
- Estados cargando/cargado/error/status y carga desde API en js/playlists.js.
- Manejo de token, expirar() y limpieza en cerrar() en js/sesion.js.
## Verificación
- Revisión manual de marcas // [IA] inicio y // [IA] fin y pruebas contra el servidor en http://localhost:3000/api.