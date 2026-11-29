import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Download, Check, X, Star, Trash2, Edit3 } from 'lucide-react';
import { apiRequest, getImageUrl } from '../services/api';

const CATEGORIAS_OPCOES = [
  { value: 'computador', label: 'Computador' },
  { value: 'hardware', label: 'Hardware' },
  { value: 'periferico', label: 'Periférico' },
  { value: 'jogo_digital', label: 'Jogo Digital' },
];

export default function Admin() {
  const [abaAtiva, setAbaAtiva] = useState('visao'); // 'visao' | 'produtos' | 'logs'
  const [acessoNegado, setAcessoNegado] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  // KPIs & Pedidos & Avaliações
  const [kpis, setKpis] = useState({
    faturamento_total: 0,
    pedidos_whatsapp: 0,
    produtos_ativos: 0,
    avaliacoes_pendentes: 0,
  });
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Produtos (Admin)
  const [produtos, setProdutos] = useState([]);
  const [editandoProdutoId, setEditandoProdutoId] = useState(null);
  const [nomeProd, setNomeProd] = useState('');
  const [descProd, setDescProd] = useState('');
  const [precoProd, setPrecoProd] = useState('');
  const [categoriaProd, setCategoriaProd] = useState('hardware');
  const [tipoEntregaProd, setTipoEntregaProd] = useState('fisico');
  const [estoqueProd, setEstoqueProd] = useState('10');
  const [imagemProd, setImagemProd] = useState(null);
  const [salvandoProd, setSalvandoProd] = useState(false);

  // Venda manual WhatsApp
  const [mostrarVendaZap, setMostrarVendaZap] = useState(false);
  const [zapUsuarioId, setZapUsuarioId] = useState('2');
  const [zapProdutoId, setZapProdutoId] = useState('');
  const [zapQuantidade, setZapQuantidade] = useState('1');
  const [zapPagamento, setZapPagamento] = useState('pix');
  const [zapAprovar, setZapAprovar] = useState(true);
  const [enviandoVendaZap, setEnviandoVendaZap] = useState(false);

  // Logs
  const [logs, setLogs] = useState([]);
  const [paginaLogs, setPaginaLogs] = useState(1);
  const [totalPaginasLogs, setTotalPaginasLogs] = useState(1);

  const notificar = (msg) => {
    setErroGeral('');
    setMensagemSucesso(msg);
    setTimeout(() => setMensagemSucesso(''), 3000);
  };

  const notificarErro = (msg) => {
    setMensagemSucesso('');
    setErroGeral(msg);
  };

  async function carregarPainel() {
    setErroGeral('');
    try {
      const [dashboardData, pedidosData, avaliacoesData, produtosData] = await Promise.all([
        apiRequest('/admin/dashboard'),
        apiRequest('/pedidos/admin/todos?pagina=1'),
        apiRequest('/avaliacoes/pendentes'),
        apiRequest('/produtos?limite=50'),
      ]);

      setKpis(dashboardData);
      setOrders(pedidosData.pedidos || []);
      setReviews(avaliacoesData || []);
      const listaProds = produtosData.produtos || [];
      setProdutos(listaProds);
      if (listaProds.length > 0 && !zapProdutoId) {
        setZapProdutoId(String(listaProds[0].id));
      }
      setAcessoNegado(false);
    } catch (err) {
      const msg = err.message || 'Erro ao carregar painel administrativo.';
      if (
        msg.toLowerCase().includes('permissão') ||
        msg.toLowerCase().includes('administrador') ||
        msg.toLowerCase().includes('autorizado') ||
        msg.toLowerCase().includes('token')
      ) {
        setAcessoNegado(true);
      } else {
        notificarErro(msg);
      }
    }
  }

  async function carregarLogs(pag = paginaLogs) {
    try {
      const data = await apiRequest(`/admin/logs?pagina=${pag}`);
      setLogs(data.logs || []);
      setTotalPaginasLogs(data.paginacao?.totalPaginas || 1);
    } catch (err) {
      notificarErro(err.message || 'Erro ao carregar logs.');
    }
  }

  useEffect(() => {
    carregarPainel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!acessoNegado && abaAtiva === 'logs') {
      carregarLogs(paginaLogs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abaAtiva, paginaLogs, acessoNegado]);

  const handleStatusOrder = async (id, novoStatus) => {
    try {
      await apiRequest(`/pedidos/${id}/status`, {
        method: 'PATCH',
        body: { status: novoStatus },
      });
      notificar(`Pedido #PV-${id} atualizado para "${novoStatus}".`);
      await carregarPainel();
    } catch (err) {
      notificarErro(err.message || 'Erro ao atualizar pedido.');
    }
  };

  const handleReview = async (id, aprovar) => {
    try {
      if (aprovar) {
        await apiRequest(`/avaliacoes/${id}/aprovar`, { method: 'PATCH' });
        notificar(`Avaliação #${id} aprovada.`);
      } else {
        await apiRequest(`/avaliacoes/${id}/reprovar`, { method: 'DELETE' });
        notificar(`Avaliação #${id} reprovada e removida.`);
      }
      await carregarPainel();
    } catch (err) {
      notificarErro(err.message || 'Erro ao moderar avaliação.');
    }
  };

  const handleExportPdf = async () => {
    try {
      const blob = await apiRequest('/admin/relatorio-pdf');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'relatorio-pixelvault.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      notificar('Relatório PDF exportado com sucesso!');
    } catch (err) {
      notificarErro(err.message || 'Erro ao exportar PDF.');
    }
  };

  const handleRegistrarVendaZap = async (e) => {
    e.preventDefault();
    setEnviandoVendaZap(true);
    try {
      await apiRequest('/pedidos/admin/venda-whatsapp', {
        method: 'POST',
        body: {
          usuario_id: Number(zapUsuarioId),
          forma_pagamento: zapPagamento,
          aprovar_pagamento: zapAprovar,
          itens: [
            {
              produto_id: Number(zapProdutoId),
              quantidade: Number(zapQuantidade) || 1,
            },
          ],
        },
      });
      notificar('Venda WhatsApp registrada com sucesso!');
      setMostrarVendaZap(false);
      await carregarPainel();
    } catch (err) {
      notificarErro(err.message || 'Erro ao registrar venda WhatsApp.');
    } finally {
      setEnviandoVendaZap(false);
    }
  };

  const limparFormProduto = () => {
    setEditandoProdutoId(null);
    setNomeProd('');
    setDescProd('');
    setPrecoProd('');
    setCategoriaProd('hardware');
    setTipoEntregaProd('fisico');
    setEstoqueProd('10');
    setImagemProd(null);
  };

  const iniciarEdicaoProduto = (prod) => {
    setEditandoProdutoId(prod.id);
    setNomeProd(prod.nome || '');
    setDescProd(prod.descricao || '');
    setPrecoProd(String(prod.preco ?? ''));
    setCategoriaProd(prod.categoria || 'hardware');
    setTipoEntregaProd(prod.tipo_entrega || 'fisico');
    setEstoqueProd(String(prod.estoque ?? 0));
    setImagemProd(null);
    setAbaAtiva('produtos');
  };

  const handleSalvarProduto = async (e) => {
    e.preventDefault();
    setSalvandoProd(true);
    try {
      const formData = new FormData();
      formData.append('nome', nomeProd);
      formData.append('descricao', descProd);
      formData.append('preco', precoProd);
      formData.append('categoria', categoriaProd);
      formData.append('tipo_entrega', tipoEntregaProd);
      formData.append('estoque', estoqueProd);
      if (imagemProd) {
        formData.append('imagem', imagemProd);
      }

      if (editandoProdutoId) {
        await apiRequest(`/produtos/${editandoProdutoId}`, {
          method: 'PUT',
          body: formData,
          isFormData: true,
        });
        notificar('Produto atualizado com sucesso!');
      } else {
        await apiRequest('/produtos', {
          method: 'POST',
          body: formData,
          isFormData: true,
        });
        notificar('Produto cadastrado com sucesso!');
      }

      limparFormProduto();
      await carregarPainel();
    } catch (err) {
      notificarErro(err.message || 'Erro ao salvar produto.');
    } finally {
      setSalvandoProd(false);
    }
  };

  const handleExcluirProduto = async (id) => {
    try {
      await apiRequest(`/produtos/${id}`, { method: 'DELETE' });
      notificar(`Produto #${id} excluído.`);
      await carregarPainel();
    } catch (err) {
      notificarErro(err.message || 'Erro ao excluir produto.');
    }
  };

  if (acessoNegado) {
    return (
      <main className="max-w-3xl mx-auto px-4 pt-12 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">Acesso restrito a administradores</h1>
        <p className="text-xs text-slate-400">
          Faça login com uma conta de administrador para acessar a central de comando.
        </p>
        <Link
          to="/login"
          className="inline-block bg-[#0044FF] hover:bg-[#0037CC] text-white text-xs font-semibold px-5 py-2.5 rounded-lg"
        >
          Ir para o login
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 pt-6 space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] text-slate-400">Administração / {abaAtiva}</span>
          <h1 className="text-3xl font-bold text-white mt-1">Central de comando.</h1>
          <p className="text-xs text-slate-400">Tudo sob controle. Sem perder o ritmo.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setMostrarVendaZap((v) => !v)}
            className="bg-[#E11D48] hover:bg-[#be123c] text-white text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Registrar Venda WhatsApp
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="bg-[#162144] hover:bg-[#1E2C59] text-white text-xs font-semibold px-4 py-2.5 rounded-lg border border-slate-700/70 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Exportar Relatório PDF
          </button>
        </div>
      </div>

      {/* Navegação interna */}
      <div className="flex gap-3 border-b border-slate-800/80 pb-3 text-xs">
        {[
          { id: 'visao', label: 'Visão geral, Pedidos e Avaliações' },
          { id: 'produtos', label: 'Gerenciar Produtos' },
          { id: 'logs', label: 'Logs do sistema' },
        ].map((aba) => (
          <button
            type="button"
            key={aba.id}
            onClick={() => setAbaAtiva(aba.id)}
            className={`px-4 py-2 rounded-lg font-semibold transition cursor-pointer ${
              abaAtiva === aba.id
                ? 'bg-[#0044FF] text-white'
                : 'bg-[#0E1630] text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {aba.label}
          </button>
        ))}
      </div>

      {mensagemSucesso && (
        <div className="bg-[#0D3B2E] border border-[#10B981]/50 text-[#34D399] px-4 py-2.5 rounded-lg text-xs">
          {mensagemSucesso}
        </div>
      )}
      {erroGeral && (
        <div className="bg-rose-500/20 border border-rose-500/40 text-rose-300 px-4 py-2.5 rounded-lg text-xs">
          {erroGeral}
        </div>
      )}

      {/* Formulário Venda WhatsApp */}
      {mostrarVendaZap && (
        <form
          onSubmit={handleRegistrarVendaZap}
          className="bg-[#0E1630] border border-slate-700 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end text-xs"
        >
          <div>
            <label className="block text-slate-400 mb-1">ID do Cliente</label>
            <input
              type="number"
              required
              value={zapUsuarioId}
              onChange={(e) => setZapUsuarioId(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-slate-400 mb-1">Produto</label>
            <select
              value={zapProdutoId}
              onChange={(e) => setZapProdutoId(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
            >
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} - {p.nome} (Estoque: {p.estoque})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Quantidade</label>
            <input
              type="number"
              min="1"
              required
              value={zapQuantidade}
              onChange={(e) => setZapQuantidade(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Pagamento</label>
            <select
              value={zapPagamento}
              onChange={(e) => setZapPagamento(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="pix">Pix</option>
              <option value="cartao">Cartão</option>
              <option value="boleto">Boleto</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="inline-flex items-center gap-1.5 text-slate-300">
              <input
                type="checkbox"
                checked={zapAprovar}
                onChange={(e) => setZapAprovar(e.target.checked)}
              />
              Aprovar pagamento
            </label>
            <button
              type="submit"
              disabled={enviandoVendaZap}
              className="bg-[#0044FF] hover:bg-[#0037CC] text-white font-semibold py-2 rounded-lg cursor-pointer"
            >
              {enviandoVendaZap ? 'Salvando...' : 'Salvar Venda'}
            </button>
          </div>
        </form>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total de Vendas (Aprovadas)',
            value: `R$ ${Number(kpis.faturamento_total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            sub: 'Pedidos pagos/enviados/entregues',
          },
          {
            label: 'Pedidos Registrados',
            value: String(kpis.pedidos_whatsapp ?? 0),
            sub: 'Total no banco de dados',
          },
          {
            label: 'Produtos Ativos',
            value: String(kpis.produtos_ativos ?? 0),
            sub: 'Com estoque disponível',
          },
          {
            label: 'Avaliações Pendentes',
            value: String(kpis.avaliacoes_pendentes ?? reviews.length),
            sub: 'Aguardando aprovação',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-5"
          >
            <span className="text-xs text-slate-400">{kpi.label}</span>
            <div className="text-2xl font-extrabold text-white mt-1">{kpi.value}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">{kpi.sub}</span>
          </div>
        ))}
      </div>

      {abaAtiva === 'visao' && (
        <>
          {/* Tabela de Pedidos */}
          <section>
            <h2 className="text-lg font-bold text-white mb-4">Gerenciar pedidos</h2>
            <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400 bg-[#0B1126]">
                  <tr>
                    <th className="p-4">Pedido</th>
                    <th className="p-4">Cliente</th>
                    <th className="p-4">Itens</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-5 text-slate-400 text-center">
                        Nenhum pedido encontrado.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#131C3A]/40">
                        <td className="p-4 font-bold text-blue-400">#PV-{order.id}</td>
                        <td className="p-4 text-white">{order.usuario?.nome || 'Cliente'}</td>
                        <td className="p-4 text-slate-300">
                          {order.itens
                            ?.map((i) => `${i.quantidade}x ${i.produto?.nome}`)
                            .join(', ') || '—'}
                        </td>
                        <td className="p-4 font-bold text-white">
                          R$ {Number(order.valor_total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded text-[11px] font-semibold uppercase ${
                              order.status === 'pago' || order.status === 'entregue'
                                ? 'bg-[#0D3B2E] text-[#34D399]'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          {order.status === 'pendente' && (
                            <button
                              type="button"
                              onClick={() => handleStatusOrder(order.id, 'pago')}
                              className="bg-[#0D3B2E] hover:bg-[#135240] text-[#34D399] px-3 py-1 rounded font-semibold cursor-pointer"
                            >
                              Aprovar
                            </button>
                          )}
                          {order.status === 'pago' && (
                            <button
                              type="button"
                              onClick={() => handleStatusOrder(order.id, 'enviado')}
                              className="bg-[#162144] hover:bg-[#1E2C59] text-slate-200 px-3 py-1 rounded cursor-pointer"
                            >
                              Marcar Enviado
                            </button>
                          )}
                          {order.status === 'enviado' && (
                            <button
                              type="button"
                              onClick={() => handleStatusOrder(order.id, 'entregue')}
                              className="bg-[#162144] hover:bg-[#1E2C59] text-slate-200 px-3 py-1 rounded cursor-pointer"
                            >
                              Marcar Entregue
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Avaliações Pendentes */}
          <section>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-white">Avaliações Pendentes</h2>
              <span className="text-xs text-slate-400">
                {reviews.length} aguardando moderação
              </span>
            </div>

            {reviews.length === 0 ? (
              <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 text-xs text-slate-400">
                Nenhuma avaliação pendente no momento.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-5 flex gap-4 items-center"
                  >
                    <img
                      src={getImageUrl(rev.foto_url)}
                      alt={rev.produto?.nome || 'Avaliação'}
                      className="w-20 h-20 rounded-lg object-cover bg-[#090E20]"
                    />
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-white">
                        {rev.usuario?.nome || 'Cliente'}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {rev.produto?.nome || `Produto #${rev.produto_id}`}
                      </p>
                      <div className="flex text-amber-400 my-1">
                        {[...Array(Number(rev.nota || 5))].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs text-slate-300 italic">{rev.comentario}</p>
                      <div className="flex gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => handleReview(rev.id, true)}
                          className="bg-[#0D3B2E] hover:bg-[#135240] text-[#34D399] text-xs font-semibold px-3 py-1 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Aprovar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReview(rev.id, false)}
                          className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold px-3 py-1 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reprovar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {abaAtiva === 'produtos' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSalvarProduto}
            className="lg:col-span-5 bg-[#0E1630] border border-slate-800/80 rounded-xl p-5 space-y-3 text-xs h-fit"
          >
            <h2 className="text-base font-bold text-white">
              {editandoProdutoId ? `Editar Produto #${editandoProdutoId}` : 'Novo Produto'}
            </h2>

            <div>
              <label className="block text-slate-400 mb-1">Nome</label>
              <input
                type="text"
                required
                value={nomeProd}
                onChange={(e) => setNomeProd(e.target.value)}
                className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Descrição / Especificações</label>
              <textarea
                rows="2"
                value={descProd}
                onChange={(e) => setDescProd(e.target.value)}
                className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={precoProd}
                  onChange={(e) => setPrecoProd(e.target.value)}
                  className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Estoque</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={estoqueProd}
                  onChange={(e) => setEstoqueProd(e.target.value)}
                  className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Categoria</label>
                <select
                  value={categoriaProd}
                  onChange={(e) => setCategoriaProd(e.target.value)}
                  className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  {CATEGORIAS_OPCOES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Tipo de entrega</label>
                <select
                  value={tipoEntregaProd}
                  onChange={(e) => setTipoEntregaProd(e.target.value)}
                  className="w-full bg-[#131C3A] border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="fisico">Físico</option>
                  <option value="digital">Digital</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Imagem (JPG/PNG)</label>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(e) => setImagemProd(e.target.files?.[0] || null)}
                className="w-full text-slate-300 text-xs"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={salvandoProd}
                className="flex-1 bg-[#0044FF] hover:bg-[#0037CC] text-white font-semibold py-2.5 rounded-lg cursor-pointer"
              >
                {salvandoProd
                  ? 'Salvando...'
                  : editandoProdutoId
                  ? 'Salvar Alterações'
                  : 'Cadastrar Produto'}
              </button>
              {editandoProdutoId && (
                <button
                  type="button"
                  onClick={limparFormProduto}
                  className="bg-[#162144] text-slate-300 px-4 py-2.5 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-[#0E1630] border border-slate-800/80 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 bg-[#0B1126]">
                <tr>
                  <th className="p-4">Produto</th>
                  <th className="p-4">Preço</th>
                  <th className="p-4">Estoque</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {produtos.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4 text-white font-medium">{p.nome}</td>
                    <td className="p-4 text-slate-300">
                      R$ {Number(p.preco || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-slate-300">{p.estoque}</td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => iniciarEdicaoProduto(p)}
                        className="bg-[#162144] text-slate-200 px-2.5 py-1 rounded inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExcluirProduto(p.id)}
                        className="bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {abaAtiva === 'logs' && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white">Logs do sistema</h2>
          <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 bg-[#0B1126]">
                <tr>
                  <th className="p-4">Data/Hora</th>
                  <th className="p-4">Usuário</th>
                  <th className="p-4">Ação</th>
                  <th className="p-4">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-5 text-slate-400 text-center">
                      Nenhum log encontrado.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-4 text-slate-400">
                        {log.criado_em
                          ? new Date(log.criado_em).toLocaleString('pt-BR')
                          : ''}
                      </td>
                      <td className="p-4 text-white">
                        {log.usuario?.nome || log.usuario?.email || 'Sistema / Anônimo'}
                      </td>
                      <td className="p-4 text-slate-200">{log.acao}</td>
                      <td className="p-4 text-slate-400">{log.ip || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPaginasLogs > 1 && (
            <div className="flex justify-center items-center gap-3 text-xs">
              <button
                disabled={paginaLogs <= 1}
                onClick={() => setPaginaLogs((p) => p - 1)}
                className="px-3.5 py-1.5 rounded-lg bg-[#131C3A] text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Anterior
              </button>
              <span className="text-slate-400">
                Página {paginaLogs} de {totalPaginasLogs}
              </span>
              <button
                disabled={paginaLogs >= totalPaginasLogs}
                onClick={() => setPaginaLogs((p) => p + 1)}
                className="px-3.5 py-1.5 rounded-lg bg-[#131C3A] text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Próxima
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}