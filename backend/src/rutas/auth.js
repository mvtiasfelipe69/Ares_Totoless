// [IA] inicio · ia/2026-12-19_yisuscrist67_registro.md
import { Router } from 'express';
import { registrar } from '../controladores/auth.js';

const router = Router();

router.post('/registro', registrar);

export default router;
// [IA] fin