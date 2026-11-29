import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, ArrowLeft, Check } from 'lucide-react';
import { apiRequest, getImageUrl } from '../services/api';

export default function Sacola({ cart, onRemoveFromCart }) {
  const navigate = useNavigate();

  const [payment, setPayment] = useState('pix');
  const [cep, setCep] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem('pixelvault_usuario') || 'null');
      return user?.cep || '01310-100';
    } catch {
      return '01310-100';
    }
  });

  const [freteInfo, setFreteInfo] = useState(null);
  const [freteErro, setFreteErro] = useState('');
  const [calculandoFrete, setCalculandoFrete] = useState(false);

  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [pedidoErro, setPedidoErro] = useState('');
  const [pedidoCriado, setPedidoCriado] = useState(null);

  // Agrupa produtos iguais da sacola para controlar quantidade
  const groupedItems = useMemo(() => {
    const map = new Map();

    cart.forEach((item, index) => {
      const existing = map.get(item.id);
      if (existing) {
        existing.quantidade += 1;
        existing.indices.push(index);
      } else {
        map.set(item.id, {
          product: item,
          quantidade: 1,
          indices: [index],
        });
      }
    });

    return Array.from(map.values());
  }, [cart]);

  const possuiItemFisico = useMemo(
    () => groupedItems.some(({ product }) => product.tipo_entrega !== 'digital'),
    [groupedItems]
  );

  const subtotal = useMemo(
    () =>
      groupedItems.reduce(
        (acc, { product, quantidade }) => acc + Number(product.preco || 0) * quantidade,
        0
      ),
    [groupedItems]
  );

  const valorFrete = freteInfo ? Number(freteInfo.valor_frete || 0) : possuiItemFisico ? 24.9 : 0;
  const descontoPix = payment === 'pix' ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const total = Math.max(0, Number((subtotal - descontoPix + valorFrete).toFixed(2)));

  const calcularFreteApi = async (cepAtual = cep) => {
    if (groupedItems.length === 0) return;
    setCalculandoFrete(true);
    setFreteErro('');

    try {
      const resp = await apiRequest('/pedidos/calcular-frete', {
        method: 'POST',
        body: {
          cep: cepAtual,
          possuiItemFisico,
        },
      });
      setFreteInfo(resp);
    } catch (err) {
      setFreteErro(err.message || 'Erro ao calcular frete.');
      setFreteInfo(null);
    } finally {
      setCalculandoFrete(false);
    }
  };

  useEffect(() => {
    if (groupedItems.length > 0 && cep.replace(/\D/g, '').length === 8) {
      calcularFreteApi(cep);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [possuiItemFisico, groupedItems.length]);

  const handleIncrease = (entry) => {
    const estoqueMax = Number(entry.product.estoque ?? 99);
    if (entry.quantidade >= estoqueMax) {
      setPedidoErro(`Estoque máximo atingido para "${entry.product.nome}".`);
      return;
    }
    setPedidoErro('');
    onRemoveFromCart(-1, entry.product); // não usado; usamos callback específico abaixo se quiser
  };

  const handleFinalizarWhatsApp = async () => {
    setPedidoErro('');
    setPedidoCriado(null);

    if (groupedItems.length === 0) {
      setPedidoErro('Sua sacola está vazia.');
      return;
    }

    const token = localStorage.getItem('pixelvault_token');
    if (!token) {
      navigate('/login');
      return;
    }

    setEnviandoPedido(true);
    try {
      const itensPayload = groupedItems.map(({ product, quantidade }) => ({
        produto_id: product.id,
        quantidade,
      }));

      const resp = await apiRequest('/pedidos', {
        method: 'POST',
        body: {
          itens: itensPayload,
          cep,
          forma_pagamento: payment,
        },
      });

      setPedidoCriado(resp);
      if (resp.whatsapp_url) {
        window.open(resp.whatsapp_url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setPedidoErro(err.message || 'Erro ao registrar pedido.');
    } finally {
      setEnviandoPedido(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 pt-6">
      <div className="text-xs text-slate-400 mb-4">
        <Link to="/" className="hover:text-white">Início</Link> /{' '}
        <span className="text-slate-200">Sacola</span>
      </div>

      <h1 className="text-3xl font-bold text-white">Sua próxima conquista está aqui.</h1>
      <p className="text-xs text-slate-400 mt-1">
        Revise os itens e finalize seu pedido com a gente.
      </p>

      {/* Etapas */}
      <div className="flex gap-8 text-xs mt-6 pb-4 border-b border-slate-800/80">
        <span className="text-white font-semibold border-b-2 border-[#0044FF] pb-4 -mb-4">
          01 Sacola
        </span>
        <span className={pedidoCriado ? 'text-white font-semibold' : 'text-slate-500'}>
          02 Atendimento WhatsApp
        </span>
        <span className="text-slate-500">03 Pedido confirmado</span>
      </div>

      {groupedItems.length === 0 ? (
        <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-8 mt-8 text-center space-y-4">
          <p className="text-sm text-slate-300">Sua sacola está vazia no momento.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#0044FF] hover:bg-[#0037CC] text-white text-xs font-semibold px-5 py-2.5 rounded-lg"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Lista de Itens */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-5">
              <div className="grid grid-cols-12 text-[11px] text-slate-400 pb-3 border-b border-slate-800/80">
                <div className="col-span-7">Produto</div>
                <div className="col-span-2 text-center">Quantidade</div>
                <div className="col-span-3 text-right">Valor</div>
              </div>

              <div className="divide-y divide-slate-800/80">
                {groupedItems.map((entry) => {
                  const { product, quantidade, indices } = entry;
                  const valorLinha = Number(product.preco || 0) * quantidade;

                  return (
                    <div
                      key={product.id}
                      className="py-4 grid grid-cols-12 items-center gap-3"
                    >
                      <div className="col-span-7 flex items-center gap-3">
                        <img
                          src={getImageUrl(product.imagem_url)}
                          alt={product.nome}
                          className="w-16 h-14 rounded-lg object-cover bg-[#090E20]"
                        />
                        <div>
                          <h3 className="text-xs font-semibold text-white">{product.nome}</h3>
                          <p className="text-[11px] text-slate-400">
                            {product.descricao || product.tipo_entrega}
                          </p>
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(indices[indices.length - 1])}
                            className="text-[11px] text-rose-400 hover:underline mt-1 cursor-pointer"
                          >
                            Remover unidade
                          </button>
                        </div>
                      </div>

                      <div className="col-span-2 flex justify-center">
                        <div className="inline-flex items-center bg-[#131C3A] border border-slate-700/70 rounded-lg text-xs">
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(indices[indices.length - 1])}
                            className="px-2.5 py-1 text-slate-300 hover:text-white cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 py-1 text-white font-semibold">{quantidade}</span>
                          <button
                            type="button"
                            onClick={() => handleIncrease(entry)}
                            className="px-2.5 py-1 text-slate-500 cursor-not-allowed"
                            title="Para adicionar mais unidades, use o botão da sacola no catálogo"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="col-span-3 text-right text-xs font-bold text-white">
                        R$ {valorLinha.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Frete */}
            <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white">Onde você vai jogar?</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Informe o CEP para consultar a entrega.
              </p>
              <div className="flex gap-2 mt-3">
                <input
                  type="text"
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
                  placeholder="00000-000"
                  className="flex-1 bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => calcularFreteApi(cep)}
                  disabled={calculandoFrete}
                  className="bg-[#162144] hover:bg-[#1E2C59] text-white text-xs font-medium px-5 py-2 rounded-lg border border-slate-700/60 cursor-pointer"
                >
                  {calculandoFrete ? 'Calculando...' : 'Calcular frete'}
                </button>
              </div>

              {freteErro && <p className="text-xs text-rose-400 mt-2">{freteErro}</p>}

              <div className="flex justify-between text-xs mt-3 pt-3 border-t border-slate-800/80">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  {freteInfo?.descricao ||
                    (possuiItemFisico
                      ? 'Entrega padrão estimada'
                      : 'Envio digital imediato na sua conta')}
                </span>
                <span className="font-bold text-white">
                  {valorFrete === 0
                    ? 'Grátis'
                    : `R$ ${valorFrete.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                </span>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Continuar comprando
            </Link>
          </div>

          {/* Resumo do Pedido */}
          <div className="lg:col-span-5">
            <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-6">
              <h2 className="text-base font-bold text-white mb-4">Resumo do pedido</h2>

              <div className="space-y-2.5 text-xs border-b border-slate-800/80 pb-4">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal ({cart.length} {cart.length === 1 ? 'item' : 'itens'})</span>
                  <span>
                    R$ {subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Frete</span>
                  <span>
                    {valorFrete === 0
                      ? 'Grátis'
                      : `R$ ${valorFrete.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <span className="block text-xs text-slate-300 mb-2">Forma de pagamento</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'pix', label: 'Pix', sub: '10% OFF' },
                    { id: 'cartao', label: 'Cartão', sub: 'Até 10x' },
                    { id: 'boleto', label: 'Boleto', sub: 'À vista' },
                  ].map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setPayment(opt.id)}
                      className={`p-2.5 rounded-lg text-left border transition cursor-pointer ${
                        payment === opt.id
                          ? 'bg-[#0044FF] border-[#0044FF] text-white'
                          : 'bg-[#131C3A] border-slate-700/70 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[10px] opacity-80">{opt.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {payment === 'pix' && (
                <div className="flex justify-between text-xs text-[#34D399] mt-4">
                  <span>Desconto no Pix (10%)</span>
                  <span>
                    - R$ {descontoPix.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-baseline mt-4 pt-4 border-t border-slate-800/80">
                <span className="text-sm font-bold text-white">Total</span>
                <span className="text-2xl font-extrabold text-white">
                  R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {pedidoErro && <p className="text-xs text-rose-400 mt-3">{pedidoErro}</p>}

              {pedidoCriado && (
                <div className="mt-4 p-3 rounded-lg bg-[#0D3B2E]/60 border border-[#10B981]/40 text-xs text-[#34D399] space-y-1.5">
                  <p className="font-semibold">
                    Pedido #PV-{pedidoCriado.pedido?.id} registrado!
                  </p>
                  {pedidoCriado.whatsapp_url && (
                    <a
                      href={pedidoCriado.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline block text-white"
                    >
                      Abrir link do WhatsApp novamente ↗
                    </a>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={enviandoPedido}
                onClick={handleFinalizarWhatsApp}
                className="mt-5 w-full bg-[#E11D48] hover:bg-[#be123c] disabled:opacity-60 text-white font-semibold text-xs py-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                {enviandoPedido ? 'Registrando pedido...' : 'Finalizar Pedido via WhatsApp'}
              </button>
              <p className="text-[11px] text-slate-400 text-center mt-3">
                O pedido será salvo na sua conta e direcionado ao WhatsApp para combinar o pagamento.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}