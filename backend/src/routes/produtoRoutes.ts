import { Router } from 'express';
import { produtoController } from '../controllers/produtoController';
import { verificarToken, verificarAdmin } from '../middlewares/authMiddlewares';
import { uploadFoto } from '../middlewares/uploadMiddleware';

const router = Router();

router.get('/', produtoController.listar);
router.get('/:id', produtoController.buscarPorId);

router.post('/', verificarToken, verificarAdmin, uploadFoto.single('imagem'), produtoController.criar);
router.put('/:id', verificarToken, verificarAdmin, uploadFoto.single('imagem'), produtoController.atualizar);
router.delete('/:id', verificarToken, verificarAdmin, produtoController.deletar);

export default router;