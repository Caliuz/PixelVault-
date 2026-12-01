import { produtoRepository } from '../repositories/produtoRepository';

const CATEGORIAS_VALIDAS = new Set([
  'computador',
  'hardware',
  'periferico',
  'jogo_digital',
  'livro',
  'action_figure',
]);

const TIPOS_ENTREGA_VALIDOS = new Set(['fisico', 'digital']);

function normalizarCategoria(cat: any): string {
  const valor = String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');

  const mapa: Record<string, string> = {
    computadores: 'computador',
    computador: 'computador',
    hardware: 'hardware',
    perifericos: 'periferico',
    periferico: 'periferico',
    jogos_digitais: 'jogo_digital',
    jogo_digital: 'jogo_digital',
    livros: 'livro',
    livro: 'livro',
    action_figures: 'action_figure',
    action_figure: 'action_figure',
    colecionaveis: 'action_figure',
  };

  const finalCat = mapa[valor] || valor;
  if (!CATEGORIAS_VALIDAS.has(finalCat)) {
    throw new Error('Categoria inválida para o produto.');
  }
  return finalCat;
}

function normalizarTipoEntrega(tipo: any): string {
  const finalTipo = String(tipo || '').trim().toLowerCase();
  if (!TIPOS_ENTREGA_VALIDOS.has(finalTipo)) {
    throw new Error('Tipo de entrega inválido. Use "fisico" ou "digital".');
  }
  return finalTipo;
}

export const produtoService = {
  listar(query: any) {
    return produtoRepository.listar({
      busca: query.busca ? String(query.busca) : undefined,
      categoria: query.categoria ? (String(query.categoria) as any) : undefined,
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

    if (!nome || preco === undefined || preco === '' || !categoria || !tipo_entrega) {
      throw new Error('Nome, preço, categoria e tipo de entrega são obrigatórios.');
    }

    const precoNum = Number(String(preco).replace(',', '.'));
    if (!Number.isFinite(precoNum) || precoNum <= 0) {
      throw new Error('Informe um preço válido maior que zero.');
    }

    const estoqueNum =
      estoque !== undefined && estoque !== '' ? Number(String(estoque).replace(',', '.')) : 0;
    if (!Number.isFinite(estoqueNum) || !Number.isInteger(estoqueNum) || estoqueNum < 0) {
      throw new Error('Estoque deve ser um número inteiro maior ou igual a zero.');
    }

    const catValidada = normalizarCategoria(categoria);
    const tipoValidado = normalizarTipoEntrega(tipo_entrega);
    const imgFinal = arquivoUrl || (dados.imagem_url ? String(dados.imagem_url).slice(0, 255) : null);

    return produtoRepository.criar({
      nome: String(nome).trim().slice(0, 150),
      descricao: descricao ? String(descricao).trim() : '',
      preco: precoNum,
      categoria: catValidada as any,
      tipo_entrega: tipoValidado as any,
      estoque: estoqueNum,
      imagem_url: imgFinal,
    });
  },

  async atualizar(id: number, dados: any, arquivoUrl?: string) {
    await this.buscarDetalhes(id);

    const campos: any = {};
    if (dados.nome !== undefined) campos.nome = String(dados.nome).trim().slice(0, 150);
    if (dados.descricao !== undefined) campos.descricao = String(dados.descricao).trim();
    if (dados.preco !== undefined && dados.preco !== '') {
      const precoNum = Number(String(dados.preco).replace(',', '.'));
      if (!Number.isFinite(precoNum) || precoNum <= 0) {
        throw new Error('Preço inválido.');
      }
      campos.preco = precoNum;
    }
    if (dados.categoria !== undefined && dados.categoria !== '') {
      campos.categoria = normalizarCategoria(dados.categoria);
    }
    if (dados.tipo_entrega !== undefined && dados.tipo_entrega !== '') {
      campos.tipo_entrega = normalizarTipoEntrega(dados.tipo_entrega);
    }
    if (dados.estoque !== undefined && dados.estoque !== '') {
      const estNum = Number(String(dados.estoque).replace(',', '.'));
      if (!Number.isFinite(estNum) || !Number.isInteger(estNum) || estNum < 0) {
        throw new Error('Estoque inválido.');
      }
      campos.estoque = estNum;
    }
    if (arquivoUrl) {
      campos.imagem_url = arquivoUrl;
    } else if (dados.imagem_url !== undefined) {
      campos.imagem_url = dados.imagem_url ? String(dados.imagem_url).slice(0, 255) : null;
    }

    return produtoRepository.atualizar(id, campos);
  },

  async remover(id: number) {
    await this.buscarDetalhes(id);
    return produtoRepository.deletar(id);
  },
};