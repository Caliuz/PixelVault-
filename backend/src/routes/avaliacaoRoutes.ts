import { Router } from 'express';
import { avaliacaoController } from '../controllers/avaliacaoController';
import { verificarToken, verificarAdmin } from '../middlewares/authMiddlewares';
import { uploadFoto } from '../middlewares/uploadMiddleware';

const router = Router();

router.post('/', verificarToken, uploadFoto.single('foto'), avaliacaoController.criar);

router.get('/pendentes', verificarToken, verificarAdmin, avaliacaoController.listarPendentes);
router.patch('/:id/aprovar', verificarToken, verificarAdmin, avaliacaoController.aprovar);
router.delete('/:id/reprovar', verificarToken, verificarAdmin, avaliacaoController.reprovar);

export default router;