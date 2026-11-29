import { produtoRepository } from '../repositories/produtoRepository';
import { CategoriaProduto } from '@prisma/client';

export const produtoService = {
  listar(query: any) {
    return produtoRepository.listar({
      busca: query.busca ? String(query.busca) : undefined,
      categoria: query.categoria as CategoriaProduto | undefined,
      status: query.status as 'disponivel' | 'indisponivel' | undefined,
      dataInicio: query.dataInicio ? String(query.dataInicio) : undefined,
      dataFim: query.dataFim ? String(query.dataFim) : undefined,
      pagina: query.pagina ? Number(query.pagina) : 1,
      limite: query.limite ? Number(query.limite) : 8,
    });
  },

  async buscarDetalhes(id: number) {
    const produto = await produtoRepository.buscarPorId(id);
    if (!produto) throw new Error('Produto não encontrado.');
    return produto;
  },

  async criar(dados: any, arquivoUrl?: string) {
    const { nome, descricao, preco, categoria, tipo_entrega, estoque } = dados;

    if (!nome || preco === undefined || !categoria || !tipo_entrega) {
      throw new Error('Nome, preço, categoria e tipo de entrega são obrigatórios.');
    }

    return produtoRepository.criar({
      nome,
      descricao: descricao || '',
      preco: Number(preco),
      categoria,
      tipo_entrega,
      estoque: estoque !== undefined ? Number(estoque) : 0,
      imagem_url: arquivoUrl || dados.imagem_url || null,
    });
  },

  async atualizar(id: number, dados: any, arquivoUrl?: string) {
    await this.buscarDetalhes(id);

    const campos: any = {};
    if (dados.nome !== undefined) campos.nome = dados.nome;
    if (dados.descricao !== undefined) campos.descricao = dados.descricao;
    if (dados.preco !== undefined) campos.preco = Number(dados.preco);
    if (dados.categoria !== undefined) campos.categoria = dados.categoria;
    if (dados.tipo_entrega !== undefined) campos.tipo_entrega = dados.tipo_entrega;
    if (dados.estoque !== undefined) campos.estoque = Number(dados.estoque);
    if (arquivoUrl) campos.imagem_url = arquivoUrl;
    else if (dados.imagem_url !== undefined) campos.imagem_url = dados.imagem_url;

    return produtoRepository.atualizar(id, campos);
  },

  async remover(id: number) {
    await this.buscarDetalhes(id);
    return produtoRepository.deletar(id);
  },
};