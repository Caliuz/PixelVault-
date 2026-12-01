import crypto from 'crypto';
import { prisma } from '../utils/prisma';
import { pedidoRepository } from '../repositories/pedidoRepository';
import { Prisma } from '@prisma/client/edge';

type FormaPagamentoTipo = 'pix' | 'cartao' | 'boleto';
type StatusPedidoTipo = 'pendente' | 'pago' | 'enviado' | 'entregue' | 'cancelado';

function gerarCodigoAtivacao(): string {
  const b1 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const b2 = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `PVLT-${b1}-${b2}`;
}

const TRANSICOES_PERMITIDAS: Record<string, string[]> = {
  pendente: ['pago', 'cancelado'],
  pago: ['enviado', 'entregue', 'cancelado'],
  enviado: ['entregue', 'cancelado'],
  entregue: [],
  cancelado: [],
};

export const pedidoService = {
  calcularFrete(cep: string, possuiItemFisico: boolean) {
    if (!possuiItemFisico) {
      return { valor_frete: 0, prazo_dias: 0, descricao: 'Envio digital imediato na sua conta' };
    }

    const limpo = String(cep || '').replace(/\D/g, '');
    if (limpo.length !== 8) {
      throw new Error('Informe um CEP válido com 8 números.');
    }

    const regiao = Number(limpo[0]);
    const valor_frete = regiao <= 3 ? 24.9 : regiao <= 7 ? 34.9 : 44.9;
    const prazo_dias = regiao <= 3 ? 4 : 7;

    return { valor_frete, prazo_dias, descricao: `Entrega padrão: ${prazo_dias} dias úteis` };
  },

  async fecharPedido(usuarioId: number, dados: any) {
    const { itens, cep, forma_pagamento } = dados;

    if (!Array.isArray(itens) || itens.length === 0) {
      throw new Error('Adicione pelo menos um item na sacola.');
    }

    const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
    if (!usuario || !usuario.ativo) {
      throw new Error('Cliente inválido ou conta inativa.');
    }

    if (usuario.tipo === 'admin') {
      throw new Error('Administradores não podem realizar pedidos. Selecione uma conta de cliente.');
    }

    const pagamento: FormaPagamentoTipo = ['pix', 'cartao', 'boleto'].includes(forma_pagamento)
      ? forma_pagamento
      : 'pix';

    const quantidadesPorProduto = new Map<number, number>();

    for (const item of itens) {
      const prodId = Number(item?.produto_id);
      const qtdRaw =
        typeof item?.quantidade === 'string'
          ? item.quantidade.replace(',', '.').trim()
          : item?.quantidade;
      const qtd = Number(qtdRaw);

      if (!Number.isInteger(prodId) || prodId <= 0) {
        throw new Error('ID de produto inválido no pedido.');
      }

      if (!Number.isFinite(qtd) || !Number.isInteger(qtd) || qtd <= 0) {
        throw new Error(
          'Quantidade inválida no pedido. Informe apenas números inteiros positivos (mínimo 1).'
        );
      }

      if (qtd > 999) {
        throw new Error('Quantidade máxima permitida por item excedida.');
      }

      quantidadesPorProduto.set(prodId, (quantidadesPorProduto.get(prodId) || 0) + qtd);
    }

    let subtotal = 0;
    let temFisico = false;
    const itensValidados: any[] = [];

    for (const [prodId, qtdTotal] of quantidadesPorProduto.entries()) {
      const prod = await prisma.produto.findUnique({ where: { id: prodId } });
      if (!prod || (prod as any).ativo === false) {
        throw new Error(`Produto #${prodId} não existe ou está indisponível.`);
      }

      if (prod.estoque < qtdTotal) {
        throw new Error(
          `Produto "${prod.nome}" sem estoque suficiente (disponível: ${prod.estoque}).`
        );
      }

      if (prod.tipo_entrega === 'fisico') temFisico = true;

      const unitario = Number(prod.preco);
      subtotal += unitario * qtdTotal;

      itensValidados.push({
        produto_id: prod.id,
        quantidade: qtdTotal,
        preco_unitario: unitario,
      });
    }

    const cepFinal = cep || usuario.cep || '01001000';
    const freteInfo = this.calcularFrete(cepFinal, temFisico);

    const descontoPix = pagamento === 'pix' ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const valor_total = Number((subtotal - descontoPix + freteInfo.valor_frete).toFixed(2));

    const pedido = await pedidoRepository.criar({
      usuario: { connect: { id: usuarioId } },
      valor_total,
      valor_frete: freteInfo.valor_frete,
      forma_pagamento: pagamento as any,
      status: 'pendente' as any,
      itens: { create: itensValidados },
    });

    const listaTexto = pedido.itens
      .map((i: any) => `• ${i.quantidade}x ${i.produto.nome} (R$ ${Number(i.preco_unitario).toFixed(2)})`)
      .join('\n');

    const textoZap = encodeURIComponent(
      `Olá PixelVault! Quero finalizar meu pedido *#PV-${pedido.id}*:\n\n${listaTexto}\n\n` +
        `Frete: R$ ${freteInfo.valor_frete.toFixed(2)}\n` +
        `Pagamento: ${pagamento.toUpperCase()}${descontoPix > 0 ? ' (10% OFF no Pix)' : ''}\n` +
        `*Total: R$ ${valor_total.toFixed(2)}*\n` +
        `Cliente: ${pedido.usuario.nome}`
    );

    const foneLoja = process.env.WHATSAPP_LOJA || '5548999999999';

    return {
      mensagem: 'Ação realizada com sucesso!',
      pedido,
      resumo: {
        subtotal,
        descontoPix,
        valor_frete: freteInfo.valor_frete,
        valor_total,
      },
      whatsapp_url: `https://wa.me/${foneLoja}?text=${textoZap}`,
    };
  },

  async listarMeusPedidos(usuarioId: number, pagina = 1) {
    const [pedidos, total] = await pedidoRepository.listarPorUsuario(usuarioId, pagina, 6);

    const formatados = pedidos.map((p: any) => ({
      ...p,
      itens: p.itens.map((item: any) => ({
        ...item,
        chave_ativacao:
          p.status === 'pago' || p.status === 'entregue' || String(p.status) === 'enviado'
            ? item.chave_ativacao
            : null,
      })),
    }));

    return {
      pedidos: formatados,
      paginacao: { total, pagina, totalPaginas: Math.ceil(total / 6) },
    };
  },

  async listarTodosAdmin(pagina = 1, status?: StatusPedidoTipo) {
    const [pedidos, total] = await pedidoRepository.listarTodos(pagina, 10, status as any);
    return {
      pedidos,
      paginacao: { total, pagina, totalPaginas: Math.ceil(total / 10) },
    };
  },

  async registrarVendaManual(dados: any) {
    const clienteId = Number(dados.usuario_id);
    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      throw new Error('Informe um ID de cliente válido para registrar a venda.');
    }

    const criado = await this.fecharPedido(clienteId, dados);

    if (dados.aprovar_pagamento) {
      return this.mudarStatus(criado.pedido.id, 'pago');
    }
    return criado.pedido;
  },

  async mudarStatus(pedidoId: number, novoStatus: StatusPedidoTipo | string) {
    const statusStr = String(novoStatus || '').trim();
    if (!['pendente', 'pago', 'enviado', 'entregue', 'cancelado'].includes(statusStr)) {
      throw new Error('Status de pedido inválido.');
    }

    return prisma.$transaction(async (tx: Prisma.TransactionClient) => { 
      const atual = await tx.pedido.findUnique({
        where: { id: pedidoId },
        include: { itens: { include: { produto: true } } },
      });

      if (!atual) {
        throw new Error('Pedido não encontrado.');
      }

      if (String(atual.status) === statusStr) {
        throw new Error(`O pedido #PV-${pedidoId} já está com o status "${statusStr}".`);
      }

      const permitidos = TRANSICOES_PERMITIDAS[String(atual.status)] || [];
      if (!permitidos.includes(statusStr)) {
        throw new Error(
          `Transição inválida: não é permitido alterar um pedido "${atual.status}" para "${statusStr}".`
        );
      }

      const travaPedido = await tx.pedido.updateMany({
        where: { id: pedidoId, status: atual.status },
        data: { status: statusStr as any },
      });

      if (travaPedido.count === 0) {
        throw new Error(
          'Este pedido acabou de ser atualizado por outra operação simultânea. Recarregue a página.'
        );
      }

      if (String(atual.status) === 'pendente' && statusStr === 'pago') {
        for (const item of atual.itens) {
          const baixaEstoque = await tx.produto.updateMany({
            where: {
              id: item.produto_id,
              estoque: { gte: item.quantidade },
            },
            data: {
              estoque: { decrement: item.quantidade },
            },
          });

          if (baixaEstoque.count === 0) {
            throw new Error(
              `Estoque insuficiente para aprovar "${item.produto.nome}". Operação revertida.`
            );
          }

          if (item.produto.tipo_entrega === 'digital' && !item.chave_ativacao) {
            await tx.itemPedido.update({
              where: { id: item.id },
              data: { chave_ativacao: gerarCodigoAtivacao() },
            });
          }
        }
      }

      if ((String(atual.status) === 'pago' || String(atual.status) === 'enviado') && statusStr === 'cancelado') {
        for (const item of atual.itens) {
          await tx.produto.update({
            where: { id: item.produto_id },
            data: { estoque: { increment: item.quantidade } },
          });
        }
      }

      return tx.pedido.findUnique({
        where: { id: pedidoId },
        include: {
          itens: { include: { produto: true } },
        },
      });
    });
  },
};