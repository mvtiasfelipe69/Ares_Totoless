// [IA] inicio · ia/2026-12-19_yisuscrist67_registro.md ia/2026-12-19_yisuscrist67_login.md
import { Router } from 'express';
import { registrar, login } from '../controladores/auth.js';

const router = Router();

router.post('/registro', registrar);
router.post('/login', login )
export default router;
// [IA] fin