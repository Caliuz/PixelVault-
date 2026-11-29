import { prisma } from '../utils/prisma';
import { Prisma, StatusPedido } from '@prisma/client';

export const pedidoRepository = {
  criar(data: Prisma.PedidoCreateInput) {
    return prisma.pedido.create({
      data,
      include: {
        itens: { include: { produto: true } },
        usuario: {
          select: {
            id: true,
            nome: true,
            email: true,
            cpf: true,
            cep: true,
            endereco: true,
            numero: true,
            bairro: true,
            cidade: true,
            estado: true,
          },
        },
      },
    });
  },

  buscarPorId(id: number) {
    return prisma.pedido.findUnique({
      where: { id },
      include: {
        itens: { include: { produto: true } },
        usuario: { select: { id: true, nome: true, email: true, cpf: true } },
      },
    });
  },

  listarPorUsuario(usuarioId: number, pagina = 1, limite = 6) {
    const skip = (pagina - 1) * limite;
    return Promise.all([
      prisma.pedido.findMany({
        where: { usuario_id: usuarioId },
        skip,
        take: limite,
        orderBy: { criado_em: 'desc' },
        include: {
          itens: { include: { produto: true } },
        },
      }),
      prisma.pedido.count({ where: { usuario_id: usuarioId } }),
    ]);
  },

  listarTodos(pagina = 1, limite = 10, status?: StatusPedido) {
    const skip = (pagina - 1) * limite;
    const where: Prisma.PedidoWhereInput = status ? { status } : {};

    return Promise.all([
      prisma.pedido.findMany({
        where,
        skip,
        take: limite,
        orderBy: { criado_em: 'desc' },
        include: {
          usuario: { select: { id: true, nome: true, email: true, cpf: true } },
          itens: { include: { produto: true } },
        },
      }),
      prisma.pedido.count({ where }),
    ]);
  },

  atualizarStatus(id: number, status: StatusPedido) {
    return prisma.pedido.update({
      where: { id },
      data: { status },
      include: {
        itens: { include: { produto: true } },
      },
    });
  },

  salvarChaveItem(itemId: number, chave: string) {
    return prisma.itemPedido.update({
      where: { id: itemId },
      data: { chave_ativacao: chave },
    });
  },
};