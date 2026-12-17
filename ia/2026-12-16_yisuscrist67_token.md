# Registro IA · token.js

- **Fecha:** 2026-12-16
- **Autor:** yisuscrist67
- **Herramienta:** Claude (modo tutor)
- **Archivo afectado:** `backend/src/utils/token.js`
- **Líneas marcadas:** entre `// [IA] inicio` y `// [IA] fin`

## Qué hizo la IA
Me explicó qué es un JWT (header, payload y firma) y me dio un esqueleto con huecos. Yo escribí el código y la IA me lo revisó: me corrigió los nombres de las variables de entorno, me dijo que usara `jwt.sign` y `jwt.verify` y que usara `EXPIRA` en vez de `'2h'` escrito a mano.

## Qué aprendí

aprendi que era un jwt que habia usado sus siglas anteriormente para el .env, y no sabia que hacia este, ahora se que es un token de verificacion de una consulta, y aprendi dos metodos que ayudan a que la informacion se fidedigna y no sea un token modificado por alguien, metodos sign de firma y verify de verificar, que como indica cada uno ayuda a que la peticion tenga una firma y que el "servidor" verifique que sean las correctas que van con esa firma de lo contrario la rechaza

## Conversación completa
hola! lee el contexto y continuemosss

¡Hola Yisus! Hoy es miércoles 16 y son las 22:28, así que nos queda 1 hora y media para hacer el push de hoy. Si no alcanzamos a terminar todo, subimos lo que tengamos antes de las 23:59 para que el día cuente.

Según el plan, hoy toca token.js + autenticar.js, que es lo que Carlos necesita. Partamos con token.js.

Paso 0: revisa dónde estás

En la terminal, desde la raíz:

git branch
git status

El prompt tiene que terminar en \Ares_Totoless> y la rama con * tiene que ser feat/auth-usuarios. ¿Me confirmas?

El concepto: qué es un JWT

Un token JWT tiene tres partes separadas por puntos: header.payload.firma.

payload: los datos que van dentro, por ejemplo { id: 3, rol: 'usuario' }. Ojo, que esto no va encriptado: solo está en base64 y cualquiera puede leerlo.
firma: se calcula con el payload y tu JWT_SECRETO. Si alguien cambia el payload (por ejemplo, se pone rol: 'admin'), la firma deja de calzar y el servidor lo rechaza.
expiración: al firmar se le pone una duración (JWT_EXPIRA=2h). Pasado ese tiempo, el token ya no se acepta, y eso termina siendo un 401.

En token.js van dos funciones:

firmarToken(usuario): crea el token cuando alguien hace login o se registra.
verificarToken(token): revisa la firma y la expiración. Si algo falla, lanza un error; no devuelve false.
Tu esqueleto, con huecos

Crea backend/src/utils/token.js y rellena los ___:

js
import jwt from 'jsonwebtoken';

const SECRETO = process.env.___;
const EXPIRA = process.env.___ || '2h';

export function firmarToken(usuario) {
  // payload: lo mínimo para saber quién es y qué puede hacer
  const payload = { id: ___, rol: ___ };
  return jwt.___(payload, SECRETO, { expiresIn: ___ });
}

export function verificarToken(token) {
  return jwt.___(token, SECRETO);
}

Pistas:

Los nombres de las variables son los mismos que pusiste en tu .env.example.
La librería jsonwebtoken tiene dos métodos con nombres muy obvios: uno para firmar (en inglés) y otro para verificar (en inglés).
No hagas npm install todavía. Como Matías no ha subido el package.json, si creas uno tú van a chocar.

Cuando lo tengas, pégame tu código y lo revisamos.

Pregunta para ti (antes de escribirlo)
¿Por qué en el payload ponemos id y rol, pero nunca passwordHash ni correo + contraseña? (Acuérdate de lo que te dije del base64.)
Si alguien te manda un token que expiró hace 5 minutos, ¿qué hace verificarToken?

Como este esqueleto viene de mí, márcalo con // [IA] inicio · ia/2026-12-16_yisuscrist67_token.md … // [IA] fin y crea su registro, igual que hiciste con Usuario.js.

¿Matías subió el esqueleto hoy o seguimos sin él?

import jwt from 'jsonwebtoken';

const SECRETO = process.env.SECRETO;
const EXPIRA = process.env.EXPIRA;

export function firmarToken(usuario){
    const payload = {id: usuario.id, rol: usuario.rol };
    return jwt.SECRETO(payload, SECRETO, {expiresIn: 2h})

}

export function verificarToken(token){
    return jwt.(token, SECRETO);
}

Vas bien: el payload { id: usuario.id, rol: usuario.rol } está perfecto y los export también. Pero hay 4 cosas que arreglar, y ojo que quedan ~23 minutos para el push de hoy.

Lo que hay que corregir

1. Nombres de las variables de entorno (líneas 3 y 4)
process.env.SECRETO no existe. Revisa tu .env.example: ¿cómo se llaman ahí las dos variables? Tienen un prefijo. Y a EXPIRA le falta el valor de respaldo || '2h' por si la variable no está definida.

2. jwt.SECRETO(...)
SECRETO es tu constante, no un método de la librería. Lo que necesitas es el método de jwt que firma (en inglés, sign).

3. {expiresIn: 2h}
Esto rompe el archivo, porque 2h sin comillas no es nada válido en JavaScript. Además ya tienes una constante que guarda ese valor... ¿cuál es? Úsala ahí.

4. jwt.(token, SECRETO)
Le falta el nombre del método: el que verifica (en inglés, verify).

Corrígelo y pégamelo, o si estás seguro de los cambios, sube de una para no perder el día:

git status
git add backend/src/utils/token.js ia/2026-12-16_yisuscrist67_token.md
git commit -m "feat(auth): agrega firmarToken y verificarToken con JWT [IA]"
git push

Antes, acuérdate de Ctrl+S, revisar que el prompt termine en \Ares_Totoless> y poner las marcas // [IA] inicio … // [IA] fin en el archivo, con su registro en ia/.

Las dos preguntas de antes (por qué no va el hash en el payload y qué pasa con un token expirado) las vemos después del push. Primero asegura el día.

import jwt from 'jsonwebtoken';

const SECRETO = process.env.JWT_SECRETO;
const EXPIRA = process.env.JWT_EXPIRA || '2h';

export function firmarToken(usuario){
    const payload = {id: usuario.id, rol: usuario.rol };
    return jwt.sign(payload, SECRETO, {expiresIn: '2h'})

}

export function verificarToken(token){
    return jwt.verify(token, SECRETO);
}

¡Ya casi está! Las líneas 3 y 4, sign y verify están bien. Te queda un solo detalle:

En {expiresIn: '2h'} dejaste el valor escrito a mano. Así la constante EXPIRA que definiste arriba no se usa nunca. El problema es que, cuando hagamos la prueba de expiración con JWT_EXPIRA=1m, el token igual va a durar 2 horas y la prueba va a fallar. Cámbialo por:

js
{ expiresIn: EXPIRA }

(Si quieres, agrégale también el ; al final de esa línea; no es obligatorio, pero así queda igual que el resto).

Después: Ctrl+S, pon las marcas [IA], crea el registro en ia/ y haz el push ya (quedan ~19 min):

git status
git add backend/src/utils/token.js ia/2026-12-16_yisuscrist67_token.md
git commit -m "feat(auth): agrega firmarToken y verificarToken con JWT [IA]"
git push

Cuando el push esté listo, avísame y te hago las dos preguntas de comprobación. autenticar.js queda para mañana, temprano, porque Carlos lo necesita.

import jwt from 'jsonwebtoken';
// [IA] inicio · ia/2026-12-16_yisuscrist67_token.md
const SECRETO = process.env.JWT_SECRETO;
const EXPIRA = process.env.JWT_EXPIRA || '2h';

export function firmarToken(usuario){
    const payload = {id: usuario.id, rol: usuario.rol };
    return jwt.sign(payload, SECRETO, {expiresIn: EXPIRA })

}

export function verificarToken(token){
    return jwt.verify(token, SECRETO);
}

// [IA] fin

¡Perfecto, Yisus! 🎉 token.js quedó bien, y las marcas [IA] están en su lugar.

Ahora rápido, que quedan ~15 min:

1. Crea el registro ia/2026-12-16_yisuscrist67_token.md. Copia el formato del de ayer (modelo-usuario) y pega esta conversación (desde "hola! lee el contexto" hasta aquí). Si no te da el tiempo para el "Qué aprendí", ponlo corto y lo completas mañana en otro commit.

2. Sube:

git status
git add backend/src/utils/token.js ia/2026-12-16_yisuscrist67_token.md
git commit -m "feat(auth): agrega firmarToken y verificarToken con JWT [IA]"
git push

Fíjate en que git status muestre solo esos dos archivos y que estés en feat/auth-usuarios.

Avísame cuando el push esté listo y vemos las dos preguntas:

¿Por qué el payload lleva id y rol, y nunca el passwordHash?
¿Qué hace verificarToken si le llega un token que expiró?

podrias pasarme el formato de la ia de nuevo

Toma, cópialo, pégalo y rellénalo. Quedan unos 12 minutos:

markdown
# Registro IA · token.js

- **Fecha:** 2026-12-16
- **Autor:** yisuscrist67
- **Herramienta:** Claude (modo tutor)
- **Archivo afectado:** `backend/src/utils/token.js`
- **Líneas marcadas:** entre `// [IA] inicio` y `// [IA] fin`

## Qué hizo la IA
Me explicó qué es un JWT (header, payload y firma) y me dio un esqueleto con huecos. Yo escribí el código y la IA me lo revisó: me corrigió los nombres de las variables de entorno, me dijo que usara `jwt.sign` y `jwt.verify` y que usara `EXPIRA` en vez de `'2h'` escrito a mano.

## Qué aprendí
- El payload del JWT no va encriptado (solo en base64), así que nunca se pone el hash ni datos sensibles.
- La firma se hace con `JWT_SECRETO`: si alguien cambia el payload, la firma no calza y el token se rechaza.
- `verificarToken` lanza un error si el token es inválido o ya expiró.

## Conversación completa
(pegar aquí todo el chat, desde "hola! lee el contexto")

Si en tus registros anteriores usaste otro formato, mantén el tuyo: lo importante es que el formato sea siempre el mismo. Después de esto: Ctrl+S, git status, git add, git commit y git push. ¡Dale! 🏃