import { Request, Response } from 'express';
import { usuarioRepository } from '../repositories/usuarioRepository';
import { registrarLog } from '../utils/audiLogger';
import { AuthRequest } from '../middlewares/authMiddlewares';
import { usuarioService } from '../services/usuarioServices';

export const usuarioController = {
  async cadastrar(req: Request, res: Response) {
    try {
      const novo = await usuarioService.cadastrar(req.body);
      await registrarLog(req, novo.id, `Cadastro realizado (${novo.email})`);
      res.status(201).json({ mensagem: 'Ação realizada com sucesso!', usuario: novo });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, senha } = req.body;
      const dados = await usuarioService.login(email, senha);
      await registrarLog(req, dados.usuario.id, 'Login efetuado no sistema');
      res.json(dados);
    } catch (error: any) {
      await registrarLog(req, null, `Falha de login para o e-mail: ${req.body?.email || 'não informado'}`);
      res.status(401).json({ erro: error.message });
    }
  },

  async esqueciSenha(req: Request, res: Response) {
    try {
      const { email, novaSenha } = req.body;
      const resp = await usuarioService.recuperarSenha(email, novaSenha);
      res.json(resp);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async meuPerfil(req: AuthRequest, res: Response) {
    try {
      const perfil = await usuarioRepository.buscarPorId(req.user!.id);
      res.json(perfil);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async atualizarPerfil(req: AuthRequest, res: Response) {
    try {
      const atualizado = await usuarioService.editarPerfil(req.user!.id, req.body);
      await registrarLog(req, req.user!.id, 'Atualizou dados do perfil');
      res.json({ mensagem: 'Ação realizada com sucesso!', usuario: atualizado });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async excluirConta(req: AuthRequest, res: Response) {
    try {
      const resp = await usuarioService.excluirConta(req.user!.id);
      await registrarLog(req, req.user!.id, 'Desativou a própria conta');
      res.json(resp);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },
};