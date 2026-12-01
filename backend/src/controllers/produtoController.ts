import { Request, Response } from 'express';
import { produtoService } from '../services/produtoService';
import { AuthRequest } from '../middlewares/authMiddlewares';
import { registrarLog } from '../utils/audiLogger';

export const produtoController = {
  async listar(req: Request, res: Response) {
    try {
      const dados = await produtoService.listar(req.query);
      res.json(dados);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async buscarPorId(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ erro: 'ID de produto inválido.' });
        return;
      }
      const produto = await produtoService.buscarDetalhes(id);
      res.json(produto);
    } catch (error: any) {
      res.status(404).json({ erro: error.message });
    }
  },

  async criar(req: AuthRequest, res: Response) {
    try {
      const imgUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const novo = await produtoService.criar(req.body, imgUrl);
      await registrarLog(req, req.user!.id, `Produto cadastrado: ${novo.nome}`);
      res.status(201).json({ mensagem: 'Ação realizada com sucesso!', produto: novo });
    } catch (error: any) {
      res.status(400).json({ erro: error.message || 'Erro ao cadastrar produto.' });
    }
  },

  async atualizar(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ erro: 'ID de produto inválido.' });
        return;
      }
      const imgUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const editado = await produtoService.atualizar(id, req.body, imgUrl);
      await registrarLog(req, req.user!.id, `Produto atualizado (#${editado.id} - ${editado.nome})`);
      res.json({ mensagem: 'Ação realizada com sucesso!', produto: editado });
    } catch (error: any) {
      res.status(400).json({ erro: error.message || 'Erro ao atualizar produto.' });
    }
  },

  async deletar(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ erro: 'ID de produto inválido.' });
        return;
      }
      await produtoService.remover(id);
      await registrarLog(req, req.user!.id, `Produto excluído (#${id})`);
      res.json({ mensagem: 'Ação realizada com sucesso!' });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },
};