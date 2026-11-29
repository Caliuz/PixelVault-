import { Request, Response } from 'express';
import { pedidoService } from '../services/pedidoService';
import { StatusPedido } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddlewares';
import { registrarLog } from '../utils/audiLogger';

export const pedidoController = {
  calcularFrete(req: Request, res: Response) {
    try {
      const { cep, possuiItemFisico } = req.body;
      const frete = pedidoService.calcularFrete(cep, possuiItemFisico !== false);
      res.json(frete);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async criar(req: AuthRequest, res: Response) {
    try {
      const resultado = await pedidoService.fecharPedido(req.user!.id, req.body);
      await registrarLog(req, req.user!.id, `Gerou pedido #PV-${resultado.pedido.id} para WhatsApp`);
      res.status(201).json(resultado);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async meusPedidos(req: AuthRequest, res: Response) {
    try {
      const pagina = req.query.pagina ? Number(req.query.pagina) : 1;
      const lista = await pedidoService.listarMeusPedidos(req.user!.id, pagina);
      res.json(lista);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async listarAdmin(req: AuthRequest, res: Response) {
    try {
      const pagina = req.query.pagina ? Number(req.query.pagina) : 1;
      const status = req.query.status as StatusPedido | undefined;
      const lista = await pedidoService.listarTodosAdmin(pagina, status);
      res.json(lista);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async registrarVendaWhatsapp(req: AuthRequest, res: Response) {
    try {
      const pedido = await pedidoService.registrarVendaManual(req.body);
      await registrarLog(req, req.user!.id, `Venda WhatsApp registrada manualmente (#PV-${pedido.id})`);
      res.status(201).json({ mensagem: 'Ação realizada com sucesso!', pedido });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async atualizarStatus(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;
      const atualizado = await pedidoService.mudarStatus(id, status);
      await registrarLog(req, req.user!.id, `Status do pedido #PV-${id} alterado para ${status}`);
      res.json({ mensagem: 'Ação realizada com sucesso!', pedido: atualizado });
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },
};