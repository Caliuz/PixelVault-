import { prisma } from '../utils/prisma';
import { Prisma } from '@prisma/client';

export const avaliacaoRepository = {
  criar(data: Prisma.AvaliacaoCreateInput) {
    return prisma.avaliacao.create({ data });
  },

  listarPendentes() {
    return prisma.avaliacao.findMany({
      where: { aprovado: false },
      orderBy: { criado_em: 'desc' },
      include: {
        usuario: { select: { id: true, nome: true, email: true } },
        produto: { select: { id: true, nome: true } },
      },
    });
  },

  aprovar(id: number) {
    return prisma.avaliacao.update({
      where: { id },
      data: { aprovado: true },
    });
  },

  deletar(id: number) {
    return prisma.avaliacao.delete({ where: { id } });
  },
};