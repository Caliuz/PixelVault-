import type { Request } from 'express';
import { prisma } from './prisma';

function extrairIpConfiavel(req: Request): string {
  // Problema 15: ignora headers falsificáveis pelo cliente (como X-Forwarded-For enviado manualmente)
  // e usa apenas o endereço real da conexão TCP/Express
  const ipBruto = req.ip || req.socket?.remoteAddress || '127.0.0.1';
  const ipLimpo = ipBruto.replace(/^::ffff:/, '').trim();
  return ipLimpo.slice(0, 45) || '127.0.0.1';
}

export async function registrarLog(req: Request, usuarioId: number | null, acao: string) {
  try {
    const ip = extrairIpConfiavel(req);

    await prisma.logSistema.create({
      data: {
        usuario_id: usuarioId,
        acao: String(acao).slice(0, 255),
        ip,
      },
    });
  } catch (err) {
    console.error('Erro ao salvar log:', err);
  }
}