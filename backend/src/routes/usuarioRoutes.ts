import { Router } from 'express';
import { usuarioController } from '../controllers/usuarioController';
import { verificarToken } from '../middlewares/authMiddlewares';

const router = Router();

router.post('/cadastro', usuarioController.cadastrar);
router.post('/login', usuarioController.login);
router.post('/esqueci-senha', usuarioController.esqueciSenha);

router.get('/perfil', verificarToken, usuarioController.meuPerfil);
router.put('/perfil', verificarToken, usuarioController.atualizarPerfil);
router.delete('/perfil', verificarToken, usuarioController.excluirConta);

export default router;