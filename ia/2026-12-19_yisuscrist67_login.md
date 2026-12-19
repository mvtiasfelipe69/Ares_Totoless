# Registro IA · Login (POST /api/auth/login)

- **Fecha:** 2026-12-19
- **Autor:** yisuscrist67
- **Herramienta:** Claude (modo tutor)
- **Archivos:** backend/src/controladores/auth.js (función `login`), backend/src/rutas/auth.js
- **Marcas en el código:** `// [IA] inicio · ia/2026-12-19_yisuscrist67_login.md` … `// [IA] fin`

## Qué hice yo y qué hizo la IA
La IA me dio un esqueleto con huecos y revisó mi código; yo escribí la función.

## Errores que corregí
- `where: { usuario.correo === correo }`: `usuario` aún no existe en esa línea, y `where` recibe `{ columna: valor }`, no una comparación.
- `const token =` vacío (error de sintaxis) → `firmarToken(usuario)`.
- `errores.push()`: `push` es de arreglos; `errores` es un objeto → `errores.correo = '...'`.

## Qué aprendí
aprendi como funciona y se crea el metodo login, ademas de como este tiene especificaciones de seguridad las cuales permite que alguien que ingrese un correo y contraseña evite saber cual esta mal ya que si un atacante viene y sabe cual es la que esta mal le seria mas facil intentar entrar a la pagina
## Conversación completa

hola broo lee el contexto para que continuemos con el login

Dale, leo el contexto del proyecto y retomo con el login.

Ya tengo todo el contexto. Vamos con el login. Son las 10:44 y la entrega cierra a las 12:00, así que vamos directo.

Antes, una cosa rápida: ¿alcanzaste a hacer commit y push de registrar (feat(auth): agrega registro con validación y bcrypt [IA])? Si no, hazlo ahora antes de seguir, así ese trabajo queda arriba pase lo que pase.

Qué tiene que hacer login

Es parecido a registrar, pero al revés: no crea al usuario, lo busca y compara la contraseña.

Saca correo y password del req.body. Limpia el correo igual que en el registro (trim + toLowerCase), porque si no, "Yisus@Mail.cl " no va a encontrar a "yisus@mail.cl".
Si falta alguno → 422.
Busca al usuario por correo con findOne.
Compara con bcrypt.compare(passwordQueEscribió, hashGuardado).
Si el usuario no existe o la contraseña no calza → 401, siempre con el mismo mensaje.
Si todo está bien → 200 con { token, usuario }, igual que el registro.

Sobre el scope: tu modelo todavía no tiene defaultScope, así que un findOne normal ya trae el passwordHash. Por ahora no necesitas Usuario.scope('conPassword').

Esqueleto con huecos

Escríbelo en controladores/auth.js, debajo de registrar. Ya tienes los imports arriba. Rellena los ____:

js
// [IA] inicio · ia/2026-12-19_yisuscrist67_login.md
export const login = async (req, res) => {
  try {
    const correo = req.body.correo?.____().____()
    const password = req.body.password

    if (____ || ____) {
      return res.status(422).json({ error: 'Datos inválidos', errores: { /* ¿qué campo falta? */ } })
    }

    const usuario = await Usuario.findOne({ where: { ____ } })

    // ojo: si usuario es null, no puedes leer usuario.passwordHash
    const coincide = usuario && await bcrypt.compare(____, ____)

    if (!coincide) {
      return res.status(401).json({ error: '____' })
    }

    const token = ____
    return res.status(200).json({ token, usuario: ____ })
  } catch (error) {
    return res.status(500).json({ error: 'Error del servidor' })
  }
}
// [IA] fin

Después agrega en rutas/auth.js la línea de la ruta POST /login, igual que la de /registro. Acuérdate del error de la otra vez: la función va sin paréntesis, y tienes que sumar login al import.

Pregunta para comprobar (respóndela cuando me pegues el código)

¿Por qué el 401 tiene que decir lo mismo cuando el correo no existe y cuando la contraseña está mala? ¿Qué podría hacer alguien si los mensajes fueran distintos?

Pégame lo que escribas y lo reviso. Después de esto van yo y logout, que son cortitos.

// [IA] inicio · ia/2026-12-19_yisuscrist67_login.md
export const login = async (req, res) => {
  try {
    const correo = req.body.correo?.trim().toLowerCase()
    const password = req.body.password

    if (!correo || !password) {
      return res.status(422).json({ error: 'Datos inválidos', errores: { /* ¿qué campo falta? */ } })
    }

    const usuario = await Usuario.findOne({ where: { usuario.correo === correo  } })

    const coincide = usuario && await bcrypt.compare(password,usuario.passwordHash)

    if (!coincide) {
      return res.status(401).json({ error: 'credenciales invalidas' })
    }

    const token = 
    return res.status(200).json({ token, usuario: usuarioPrivado(usuario) })
  } catch (e) {
    return res.status(500).json({ error: 'Error del servidor' })
  }
}
// [IA] fin

Muy bien, está casi listo. La limpieza del correo, el if con ||, el bcrypt.compare con los argumentos en el orden correcto y el usuarioPrivado están perfectos. Te faltan 3 cosas:

1. El where (este es el importante)
js
where: { usuario.correo === correo }

Aquí hay dos problemas:

En esa línea usuario todavía no existe, porque justamente lo estás buscando. Recién existe después de que findOne termina.
where no lleva una comparación. Lleva un objeto de la forma { columna: valor }, y Sequelize arma el WHERE correo = '...' por ti. Es igual al que usaste en registrar.

Escríbelo como { nombreDeLaColumna: variableConElValor }. Tienes dos formas válidas, y una es más corta porque la columna y la variable se llaman igual. ¿Cuál es?

2. El token quedó vacío

const token = sin nada a la derecha hace que el archivo ni siquiera cargue (error de sintaxis). Usa la misma función que en registrar.

3. Los errores del 422

El front necesita saber qué campo falló para mostrar el mensaje debajo de ese input. Arma el objeto antes del if:

js
const errores = {}
if (!correo) errores.____ = '____'
if (!password) errores.____ = '____'

if (Object.keys(errores).length > 0) {
  return res.status(422).json({ error: 'Datos inválidos', errores })
}

Object.keys(errores).length > 0 significa "el objeto tiene al menos una clave", o sea, que hubo algún error.

Un detalle menor: el mensaje del 401 queda mejor si dice algo como 'Correo o contraseña incorrectos'. Así el usuario entiende qué pasó sin revelar cuál de los dos falló.

Y te quedó pendiente la pregunta: ¿por qué el 401 tiene que ser el mismo cuando el correo no existe y cuando la contraseña está mala?

Corrige esas 3 cosas, agrega la ruta /login en rutas/auth.js y pégame ambos archivos. Quedan como 1 hora, así que después de esto vamos con yo + logout, que son cortitos.

   const errores = {}
if (!correo) errores.push() = 'correo invalido'
if (!password) errores.push() = 'contraseña invalida'

if (Object.keys(errores).length > 0) {
  return res.status(422).json({ error: 'Datos inválidos', errores })
}

Vas bien. La estructura está correcta, pero hay un error de concepto en errores.push().

push es de arreglos, no de objetos

errores es un objeto ({}), no un arreglo ([]). push solo existe en los arreglos, así que errores.push() revienta con "errores.push is not a function".

Además, lo que quieres no es una lista de mensajes sueltos. Quieres pares campo → mensaje, para que el front sepa debajo de qué input mostrar cada error. Eso se hace asignando una clave:

js
errores.correo = '...'

Es lo mismo que hacías en Java con un HashMap: errores.put("correo", "..."). Corrige las dos líneas así.

Un detalle: en este punto el campo no es "inválido", es que no viene. Algo como 'El correo es obligatorio' es más preciso.

Ojo al pegarlo

Este bloque reemplaza tu if (!correo || !password) anterior. No dejes los dos.

Me falta ver lo demás:

El where corregido.
El const token = ... completo.
La línea de la ruta en rutas/auth.js (con login en el import).
Tu respuesta a la pregunta del 401 igual para ambos casos.

Pégame el login completo y la ruta, y lo reviso de una. Son las 11:14 y quedan ~45 min. Si se nos aprieta, la prioridad es hacer commit + push del login antes de las 12:00, aunque yo y logout no alcancen.

export const login = async (req, res) => {
  try {
    const correo = req.body.correo?.trim().toLowerCase();
    const password = req.body.password;

    const errores = {}
if (!correo) errores.correo = 'correo invalido'
if (!password) errores.password = 'contraseña invalida'

if (Object.keys(errores).length > 0) {
  return res.status(422).json({ error: 'Datos inválidos', errores })
}

    const usuario = await Usuario.findOne({ where: { correo : correo } })

    const coincide = usuario && await bcrypt.compare(password,usuario.passwordHash)

    if (!coincide) {
      return res.status(401).json({ error: 'credenciales invalidas' })
    }

    const token = firmarToken(usuario);
    return res.status(200).json({ token, usuario: usuarioPrivado(usuario) })
  } catch (e) {
    return res.status(500).json({ error: 'Error del servidor' })
  }
}
Checking the fixes before pushing.

Funciona. El where, el token y los errores ya están bien. Es la primera vez que pasa todo el flujo completo. 👏

Te faltan solo detalles:

Las marcas // [IA] inicio · ... y // [IA] fin se borraron al pegar. Vuelve a ponerlas arriba y abajo de la función, porque sin ellas no cumples la regla de IA.
La indentación del bloque de errores quedó desalineada. Selecciona ese bloque y apriétale Tab para que quede al nivel del resto.
Opcional: { correo: correo } se puede escribir { correo }. Como la clave y la variable se llaman igual, JS lo permite (era la forma corta que te pregunté).
Ruta, y después subes YA (11:15)

En rutas/auth.js, agrega login al import y escribe la ruta igual que la de registro. Eso te lo dejo a ti: es una línea.

Después, desde ...\Ares_Totoless>, guarda todo con Ctrl+S y corre estos comandos uno por uno:

git status
git add backend/src/controladores/auth.js backend/src/rutas/auth.js ia/2026-12-19_yisuscrist67_login.md
git commit -m "feat(auth): agrega login con JWT y bcrypt.compare [IA]"
git push

Si el registrar aún no estaba subido, este commit lo incluye igual, porque está en el mismo archivo.

Registro de IA: ia/2026-12-19_yisuscrist67_login.md
markdown
# Registro IA · Login (POST /api/auth/login)

- **Fecha:** 2026-12-19
- **Autor:** yisuscrist67
- **Herramienta:** Claude (modo tutor)
- **Archivos:** backend/src/controladores/auth.js (función `login`), backend/src/rutas/auth.js
- **Marcas en el código:** `// [IA] inicio · ia/2026-12-19_yisuscrist67_login.md` … `// [IA] fin`

## Qué hice yo y qué hizo la IA
La IA me dio un esqueleto con huecos y revisó mi código; yo escribí la función.

## Errores que corregí
- `where: { usuario.correo === correo }`: `usuario` aún no existe en esa línea, y `where` recibe `{ columna: valor }`, no una comparación.
- `const token =` vacío (error de sintaxis) → `firmarToken(usuario)`.
- `errores.push()`: `push` es de arreglos; `errores` es un objeto → `errores.correo = '...'`.

## Qué aprendí
- (escribe con tus palabras: 422 vs 401, por qué el 401 es igual para correo inexistente y contraseña mala, qué hace bcrypt.compare)

## Conversación completa
(pega aquí la conversación de este chat)

Ahora sí te toca la pregunta, porque es justo la que va en "Qué aprendí": ¿por qué el 401 dice lo mismo si el correo no existe o si la contraseña está mala? Respóndela, sube el push, y si queda tiempo vamos con yo + logout (son 5 líneas cada uno).

// [IA] inicio · ia/2026-12-19_yisuscrist67_registro.md
import { Router } from 'express';
import { registrar, login } from '../controladores/auth.js';

const router = Router();

router.post('/registro', registrar);
router.post('/login', login )
export default router;
// [IA] fin
Deciding how to mark the login change.

La ruta está bien: login está en el import, va sin paréntesis y usa post. ✅

Un solo ajuste: la marca de arriba solo menciona el registro de registro, pero ahora el archivo también tiene código del login. Para que el profe pueda rastrear las dos líneas, cambia la marca a:

js
// [IA] inicio · ia/2026-12-19_yisuscrist67_registro.md, ia/2026-12-19_yisuscrist67_login.md

Detalle de estilo: a router.post('/login', login ) le sobra un espacio antes del ) y le falta el ;, para que quede igual a la línea de arriba.

Ahora sube (11:20): guarda todo con Ctrl+S, crea el archivo ia/2026-12-19_yisuscrist67_login.md con la plantilla que te pasé y corre los comandos de a uno desde Ares_Totoless>. Empieza con git status.

Mientras corre el push, respóndeme la pregunta del 401, que te la va a pedir el "Qué aprendí". Avísame cuando el push esté arriba y vamos con yo + logout.