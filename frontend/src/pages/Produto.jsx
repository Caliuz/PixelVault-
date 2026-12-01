import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Star, Check, ShieldCheck, Upload, Clock } from 'lucide-react';
import { apiRequest, getImageUrl } from '../services/api';

export default function Produto({ onAddToCart }) {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  // Frete
  const [cep, setCep] = useState('01310-100');
  const [freteInfo, setFreteInfo] = useState(null);
  const [freteErro, setFreteErro] = useState('');
  const [calculandoFrete, setCalculandoFrete] = useState(false);

  // Avaliação
  const [rating, setRating] = useState(0);
  const [titulo, setTitulo] = useState('');
  const [comentario, setComentario] = useState('');
  const [foto, setFoto] = useState(null);
  const [enviandoAvaliacao, setEnviandoAvaliacao] = useState(false);
  const [mensagemAvaliacao, setMensagemAvaliacao] = useState('');
  const [erroAvaliacao, setErroAvaliacao] = useState('');

  async function carregarProduto() {
    setLoading(true);
    setErro('');
    try {
      const data = await apiRequest(`/produtos/${id}`);
      setProduct(data);
    } catch (err) {
      setErro(err.message || 'Erro ao carregar produto.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarProduto();
    setFreteInfo(null);
    setFreteErro('');
    setMensagemAvaliacao('');
    setErroAvaliacao('');
  }, [id]);

  const handleCalcularFrete = async () => {
    setCalculandoFrete(true);
    setFreteErro('');
    try {
      const possuiItemFisico = product?.tipo_entrega !== 'digital';
      const resp = await apiRequest('/pedidos/calcular-frete', {
        method: 'POST',
        body: { cep, possuiItemFisico },
      });
      setFreteInfo(resp);
    } catch (err) {
      setFreteErro(err.message || 'Erro ao calcular frete.');
      setFreteInfo(null);
    } finally {
      setCalculandoFrete(false);
    }
  };

  const handleEnviarAvaliacao = async (e) => {
    e.preventDefault();
    setErroAvaliacao('');
    setMensagemAvaliacao('');

    const token = localStorage.getItem('pixelvault_token');
    if (!token) {
      setErroAvaliacao('Você precisa estar logado para enviar uma avaliação.');
      return;
    }

    if (!rating) {
      setErroAvaliacao('Selecione uma nota de 1 a 5 estrelas.');
      return;
    }

    const textoFinal = titulo.trim()
      ? `${titulo.trim()} — ${comentario.trim()}`
      : comentario.trim();

    if (!textoFinal) {
      setErroAvaliacao('Escreva um comentário sobre o produto.');
      return;
    }

    setEnviandoAvaliacao(true);
    try {
      const formData = new FormData();
      formData.append('produto_id', String(product.id));
      formData.append('nota', String(rating));
      formData.append('comentario', textoFinal);
      if (foto) {
        formData.append('foto', foto);
      }

      const resp = await apiRequest('/avaliacoes', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      setMensagemAvaliacao(
        resp.mensagem ||
          'Avaliação enviada com sucesso! Ela ficou pendente de aprovação do administrador e será exibida assim que aprovada.'
      );
      setRating(0);
      setTitulo('');
      setComentario('');
      setFoto(null);
    } catch (err) {
      setErroAvaliacao(err.message || 'Erro ao enviar avaliação.');
    } finally {
      setEnviandoAvaliacao(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 pt-10 text-xs text-slate-400">
        Carregando detalhes do produto...
      </main>
    );
  }

  if (erro || !product) {
    return (
      <main className="max-w-7xl mx-auto px-4 pt-10 space-y-4">
        <p className="text-sm text-rose-400">{erro || 'Produto não encontrado.'}</p>
        <Link to="/" className="inline-block text-xs text-blue-400 hover:underline">
          ← Voltar para o catálogo
        </Link>
      </main>
    );
  }

  const precoBase = Number(product.preco || 0);
  const precoPix = precoBase * 0.9;
  const emEstoque = Number(product.estoque ?? 0) > 0;
  const avaliacoesAprovadas = product.avaliacoes || [];
  const mediaNotas =
    avaliacoesAprovadas.length > 0
      ? (
          avaliacoesAprovadas.reduce((acc, a) => acc + Number(a.nota || 0), 0) /
          avaliacoesAprovadas.length
        )
          .toFixed(1)
          .replace('.', ',')
      : '—';

  return (
    <main className="max-w-7xl mx-auto px-4 pt-6">
      <div className="text-xs text-slate-400 mb-6 flex gap-2">
        <Link to="/" className="hover:text-white">Início</Link> /
        <span className="capitalize">{product.categoria?.replace('_', ' ')}</span> /
        <span className="text-slate-200">{product.nome}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6">
          <div className="bg-[#0E1630] border border-slate-800/80 rounded-2xl overflow-hidden aspect-[4/3]">
            <img
              src={getImageUrl(product.imagem_url)}
              alt={product.nome}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-3">
            Tipo de entrega: <strong className="text-slate-300 uppercase">{product.tipo_entrega}</strong> • Estoque:{' '}
            <strong className="text-slate-300">{product.estoque}</strong>
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                emEstoque
                  ? 'bg-[#0D3B2E] text-[#34D399]'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  emEstoque ? 'bg-[#10B981]' : 'bg-slate-400'
                }`}
              />
              {emEstoque ? `Em estoque (${product.estoque} un.)` : 'Indisponível'}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white mt-3">{product.nome}</h1>
          <p className="text-xs text-slate-400 mt-1.5">{product.descricao}</p>

          <div className="flex items-center gap-2 mt-3 text-xs">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <span className="text-slate-300 font-medium">
              {mediaNotas} ({avaliacoesAprovadas.length}{' '}
              {avaliacoesAprovadas.length === 1 ? 'avaliação' : 'avaliações'})
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Cód. PV-{product.id}</span>
          </div>

          <div className="mt-6">
            <span className="text-xs text-slate-400 line-through block">
              De R$ {precoBase.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>

            <div className="text-4xl font-extrabold text-white mt-1">
              R$ {precoPix.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-slate-300 mt-1">à vista no Pix com 10% de desconto</p>
            <p className="text-xs text-slate-400 mt-0.5">
              ou R$ {precoBase.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em até 10x sem juros
            </p>
          </div>

          <button
            disabled={!emEstoque}
            onClick={() => onAddToCart(product)}
            className="mt-6 w-full bg-[#0044FF] hover:bg-[#0037CC] disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm py-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {emEstoque ? 'Adicionar à Sacola' : 'Produto Indisponível'}
          </button>

          <div className="mt-6 pt-6 border-t border-slate-800/80">
            <label className="block text-xs text-slate-300 mb-2">Calcule o frete pelo CEP</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="00000-000"
                className="flex-1 bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#0044FF]"
              />
              <button
                type="button"
                onClick={handleCalcularFrete}
                disabled={calculandoFrete}
                className="bg-[#162144] hover:bg-[#1E2C59] text-white text-xs font-medium px-5 py-2 rounded-lg border border-slate-700/60 transition cursor-pointer"
              >
                {calculandoFrete ? 'Calculando...' : 'Calcular frete'}
              </button>
            </div>

            {freteErro && <p className="text-xs text-rose-400 mt-2">{freteErro}</p>}

            {freteInfo && (
              <p className="text-xs text-slate-300 mt-2">
                {freteInfo.descricao} •{' '}
                <span className="font-bold text-white">
                  {Number(freteInfo.valor_frete) === 0
                    ? 'Grátis'
                    : `R$ ${Number(freteInfo.valor_frete).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                </span>
              </p>
            )}

            <div className="flex gap-6 mt-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#10B981]" /> Compra segura
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> Garantia de 12 meses
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-16 pt-10 border-t border-slate-800/80">
        <h2 className="text-xl font-bold text-white mb-6">Avaliações de Clientes</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {avaliacoesAprovadas.length === 0 ? (
              <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 text-xs text-slate-400">
                Este produto ainda não possui avaliações aprovadas. Seja o primeiro a avaliar!
              </div>
            ) : (
              avaliacoesAprovadas.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-5"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-semibold text-white">
                        {rev.usuario?.nome || 'Cliente'}
                      </h4>
                      <div className="flex text-amber-400 mt-0.5">
                        {[...Array(Number(rev.nota || 5))].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {rev.criado_em
                        ? new Date(rev.criado_em).toLocaleDateString('pt-BR')
                        : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-3">{rev.comentario}</p>
                  {rev.foto_url && (
                    <img
                      src={getImageUrl(rev.foto_url)}
                      alt="Foto da avaliação"
                      className="mt-3 w-28 h-28 object-cover rounded-lg border border-slate-800"
                    />
                  )}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleEnviarAvaliacao}
            className="lg:col-span-5 bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 h-fit"
          >
            <h3 className="text-base font-bold text-white">Sua opinião importa</h3>
            <p className="text-xs text-slate-400 mt-1">
              Como foi sua experiência? Avaliações ficam pendentes até aprovação do administrador.
            </p>

            <div className="flex gap-1.5 my-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      rating >= star ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Título da avaliação</label>
                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Resuma sua experiência"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#0044FF]"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Comentário</label>
                <textarea
                  rows="3"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Conte como foi usar este produto..."
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#0044FF]"
                />
              </div>

              <label className="border border-dashed border-slate-700 rounded-lg p-3 text-center text-slate-400 cursor-pointer hover:border-slate-500 block">
                <Upload className="w-4 h-4 mx-auto mb-1" />
                <span>{foto ? foto.name : 'Clique para enviar uma foto (JPG/PNG)'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={(e) => setFoto(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              {erroAvaliacao && <p className="text-xs text-rose-400">{erroAvaliacao}</p>}

              {mensagemAvaliacao && (
                <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 flex items-start gap-2">
                  <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-xs">Avaliação pendente de aprovação</p>
                    <p className="text-[11px] mt-0.5">{mensagemAvaliacao}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={enviandoAvaliacao}
                className="w-full bg-[#0044FF] hover:bg-[#0037CC] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition cursor-pointer"
              >
                {enviandoAvaliacao ? 'Enviando...' : 'Enviar avaliação'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
