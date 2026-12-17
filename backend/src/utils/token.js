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