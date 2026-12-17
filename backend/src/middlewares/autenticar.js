// [IA] inicio · ia/2026-12-17_yisuscrist67_autenticar.md
import { verificarToken } from '../utils/token.js';


export const autenticar = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Acceso Denegado' });
    }
    const token = header.split(' ')[1];

    try {
        const decode = verificarToken(token);
        req.usuario = decode;
        next();
    }
    catch (e) {
        res.status(401).json({ error: 'token invalido' });
    }
}

// [IA] fin
