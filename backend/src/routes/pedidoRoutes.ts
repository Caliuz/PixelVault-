import { Router } from 'express';
import { pedidoController } from '../controllers/pedidoController';
import { verificarToken, verificarAdmin } from '../middlewares/authMiddlewares';

const router = Router();

router.post('/calcular-frete', pedidoController.calcularFrete);

router.post('/', verificarToken, pedidoController.criar);
router.get('/meus-pedidos', verificarToken, pedidoController.meusPedidos);

router.get('/admin/todos', verificarToken, verificarAdmin, pedidoController.listarAdmin);
router.post('/admin/venda-whatsapp', verificarToken, verificarAdmin, pedidoController.registrarVendaWhatsapp);
router.patch('/:id/status', verificarToken, verificarAdmin, pedidoController.atualizarStatus);

export default router;