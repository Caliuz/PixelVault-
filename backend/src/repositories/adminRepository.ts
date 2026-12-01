import { prisma } from "../utils/prisma";

export const adminRepository = {
  async buscarNumerosDashboard() {
    const [vendasPagas, totalPedidos, produtosAtivos, avaliacoesPendentes, clientesAtivos] = await Promise.all([
      prisma.pedido.aggregate({
        where: { status: { in: ['pago', 'enviado', 'entregue'] } },
        _sum: { valor_total: true },
      }),
      prisma.pedido.count(),
      prisma.produto.count({ where: { estoque: { gt: 0 } } }),
      prisma.avaliacao.count({ where: { aprovado: false } }),
      prisma.usuario.count({ where: { tipo: 'cliente', ativo: true } }),
    ]);

    return {
      faturamento_total: Number(vendasPagas._sum.valor_total || 0),
      pedidos_whatsapp: totalPedidos,
      produtos_ativos: produtosAtivos,
      avaliacoes_pendentes: avaliacoesPendentes,
      clientes_ativos: clientesAtivos,
    };
  },

  async listarLogs(pagina = 1, limite = 15) {
    const skip = (pagina - 1) * limite;
    const [logs, total] = await Promise.all([
      prisma.logSistema.findMany({
        skip,
        take: limite,
        orderBy: { criado_em: 'desc' },
        include: {
          usuario: { select: { id: true, nome: true, email: true } },
        },
      }),
      prisma.logSistema.count(),
    ]);

    return {
      logs,
      paginacao: { total, pagina, totalPaginas: Math.ceil(total / limite) },
    };
  },

  async buscarPedidosRelatorio() {
    return prisma.pedido.findMany({
      orderBy: { criado_em: 'desc' },
      take: 100,
      include: {
        usuario: { select: { nome: true, email: true } },
        itens: { include: { produto: { select: { nome: true } } } },
      },
    });
  },
};