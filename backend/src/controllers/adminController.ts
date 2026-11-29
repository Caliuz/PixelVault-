import { Response } from 'express';
import { adminService } from '../services/adminService';
import { AuthRequest } from '../middlewares/authMiddlewares';
import { registrarLog } from '../utils/audiLogger';

export const adminController = {
  async dashboard(_req: AuthRequest, res: Response) {
    try {
      const dados = await adminService.obterResumoDashboard();
      res.json(dados);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async listarLogs(req: AuthRequest, res: Response) {
    try {
      const pagina = req.query.pagina ? Number(req.query.pagina) : 1;
      const logs = await adminService.obterLogs(pagina);
      res.json(logs);
    } catch (error: any) {
      res.status(400).json({ erro: error.message });
    }
  },

  async exportarPdf(req: AuthRequest, res: Response) {
    try {
      await registrarLog(req, req.user!.id, 'Exportou relatório gerencial de vendas em PDF');
      await adminService.gerarRelatorioPdf(res);
    } catch (error: any) {
      res.status(500).json({ erro: 'Erro ao gerar relatório PDF.' });
    }
  },
};