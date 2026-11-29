import { prisma } from '../utils/prisma';
import { avaliacaoRepository } from '../repositories/avaliacaoRepository';

export const avaliacaoService = {
  async enviarAvaliacao(usuarioId: number, dados: any, fotoUrl?: string) {
    const produtoId = Number(dados.produto_id);
    const nota = Number(dados.nota);
    const comentario = String(dados.comentario || '').trim();

    if (!produtoId || !nota || nota < 1 || nota > 5 || !comentario) {
      throw new Error('Informe o produto, uma nota de 1 a 5 e o seu comentário.');
    }

    const produto = await prisma.produto.findUnique({ where: { id: produtoId } });
    if (!produto) throw new Error('Produto não encontrado.');

    return avaliacaoRepository.criar({
      usuario: { connect: { id: usuarioId } },
      produto: { connect: { id: produtoId } },
      nota,
      comentario,
      foto_url: fotoUrl || null,
      aprovado: false, // aguarda aprovação do admin
    });
  },

  listarFilaModeracao() {
    return avaliacaoRepository.listarPendentes();
  },

  aprovar(id: number) {
    return avaliacaoRepository.aprovar(id);
  },

  reprovar(id: number) {
    return avaliacaoRepository.deletar(id);
  },
};