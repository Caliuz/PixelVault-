import { prisma } from '../utils/prisma';
import { Prisma, CategoriaProduto } from '@prisma/client';

export interface FiltrosCatalogo {
  busca?: string;
  categoria?: CategoriaProduto;
  status?: 'disponivel' | 'indisponivel';
  dataInicio?: string;
  dataFim?: string;
  pagina?: number;
  limite?: number;
}

export const produtoRepository = {
  async listar(filtros: FiltrosCatalogo) {
    const pagina = filtros.pagina && filtros.pagina > 0 ? filtros.pagina : 1;
    const limite = filtros.limite && filtros.limite > 0 ? filtros.limite : 8;
    const skip = (pagina - 1) * limite;

    const where: Prisma.ProdutoWhereInput = {};

    if (filtros.busca) {
      where.nome = { contains: filtros.busca };
    }

    if (filtros.categoria) {
      where.categoria = filtros.categoria;
    }

    if (filtros.status === 'disponivel') {
      where.estoque = { gt: 0 };
    } else if (filtros.status === 'indisponivel') {
      where.estoque = { lte: 0 };
    }

    if (filtros.dataInicio || filtros.dataFim) {
      where.criado_em = {};
      if (filtros.dataInicio) where.criado_em.gte = new Date(filtros.dataInicio);
      if (filtros.dataFim) where.criado_em.lte = new Date(`${filtros.dataFim}T23:59:59`);
    }

    const [produtos, total] = await Promise.all([
      prisma.produto.findMany({
        where,
        skip,
        take: limite,
        orderBy: { criado_em: 'desc' },
      }),
      prisma.produto.count({ where }),
    ]);

    return {
      produtos,
      paginacao: {
        total,
        pagina,
        limite,
        totalPaginas: Math.ceil(total / limite),
      },
    };
  },

  buscarPorId(id: number) {
    return prisma.produto.findUnique({
      where: { id },
      include: {
        avaliacoes: {
          where: { aprovado: true },
          include: {
            usuario: { select: { id: true, nome: true } },
          },
          orderBy: { criado_em: 'desc' },
        },
      },
    });
  },

  criar(data: Prisma.ProdutoCreateInput) {
    return prisma.produto.create({ data });
  },

  atualizar(id: number, data: Prisma.ProdutoUpdateInput) {
    return prisma.produto.update({ where: { id }, data });
  },

  deletar(id: number) {
    return prisma.produto.delete({ where: { id } });
  },
};