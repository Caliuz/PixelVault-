import { Response } from 'express';
import { avaliacaoService } from '../services/avaliacaoService';
import { AuthRequest } from '../middlewares/authMiddlewares';
import { registrarLog } from '../utils/audiLogger';

export const avaliacaoController = {
  async criar(req: AuthRequest, res: Response) {
    try {
      const fotoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const nova = await avaliacaoService.enviarAvaliacao(req.user!.id, req.body, fotoUrl);
      await registrarLog(req, req.user!.id, `Enviou avaliação para o produto #${nova.produto_id}`);
      res.status(201).json({
        mensagem: 'Avaliação enviada! Ela aparecerá no site assim que for aprovada.',
        avaliacao: nova,
      });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async listarPendentes(_req: AuthRequest, res: Response) {
    try {
      const pendentes = await avaliacaoService.listarFilaModeracao();
      res.json(pendentes);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async aprovar(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      const aprovada = await avaliacaoService.aprovar(id);
      await registrarLog(req, req.user!.id, `Aprovou avaliação #${id}`);
      res.json({ mensagem: 'Ação realizada com sucesso!', avaliacao: aprovada });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async reprovar(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      await avaliacaoService.reprovar(id);
      await registrarLog(req, req.user!.id, `Reprovou e excluiu avaliação #${id}`);
      res.json({ mensagem: 'Avaliação removida com sucesso.' });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },
};