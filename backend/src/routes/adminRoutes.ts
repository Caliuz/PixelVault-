import { Router } from 'express';
import { adminController } from '../controllers/adminController';
import { verificarToken, verificarAdmin } from '../middlewares/authMiddlewares';

const router = Router();

router.use(verificarToken, verificarAdmin);

router.get('/dashboard', adminController.dashboard);
router.get('/logs', adminController.listarLogs);
router.get('/relatorio-pdf', adminController.exportarPdf);

export default router;