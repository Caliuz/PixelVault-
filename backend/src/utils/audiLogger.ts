import type { Request } from 'express';
import { prisma } from './prisma';

export async function registrarLog(req: Request, usuarioId: number | null, acao: string) {
  try {
    const ipHeader = req.headers['x-forwarded-for'];
    const ip =
      (Array.isArray(ipHeader) ? ipHeader[0] : ipHeader?.split(',')[0]) ||
      req.socket.remoteAddress ||
      '127.0.0.1';

    await prisma.logSistema.create({
      data: {
        usuario_id: usuarioId,
        acao,
        ip: ip.trim(),
      },
    });
  } catch (err) {
    console.error('Erro ao salvar log:', err);
  }
}