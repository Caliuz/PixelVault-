import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import { apiRequest, getImageUrl } from '../services/api';

const UFS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

function formatarCep(valor) {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 8);
  return digitos.replace(/(\d{5})(\d)/, '$1-$2');
}

export default function Conta() {
  const navigate = useNavigate();

  const [perfil, setPerfil] = useState(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');

  // Alteração segura de senha (Problema 14)
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');

  const [pedidos, setPedidos] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [msgPerfil, setMsgPerfil] = useState('');
  const [erroPerfil, setErroPerfil] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const handleCopy = (chave) => {
    navigator.clipboard.writeText(chave);
    setCopiedKey(chave);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem('pixelvault_token');
    localStorage.removeItem('pixelvault_usuario');
    navigate('/login');
  };

  useEffect(() => {
    const token = localStorage.getItem('pixelvault_token');
    if (!token) {
      navigate('/login');
      return;
    }

    let ativo = true;

    async function carregarDados() {
      setLoading(true);
      try {
        const [dadosPerfil, dadosPedidos] = await Promise.all([
          apiRequest('/usuarios/perfil'),
          apiRequest(`/pedidos/meus-pedidos?pagina=${pagina}`),
        ]);

        if (!ativo) return;

        setPerfil(dadosPerfil);
        setNome(dadosPerfil.nome || '');
        setEmail(dadosPerfil.email || '');
        setCep(formatarCep(dadosPerfil.cep || ''));
        setEndereco(dadosPerfil.endereco || '');
        setNumero(dadosPerfil.numero || '');
        setBairro(dadosPerfil.bairro || '');
        setCidade(dadosPerfil.cidade || '');
        setEstado((dadosPerfil.estado || '').toUpperCase());

        setPedidos(dadosPedidos.pedidos || []);
        setTotalPaginas(dadosPedidos.paginacao?.totalPaginas || 1);
      } catch (err) {
        if (!ativo) return;
        if (
          (err.message || '').toLowerCase().includes('token') ||
          (err.message || '').toLowerCase().includes('autorizado')
        ) {
          localStorage.removeItem('pixelvault_token');
          navigate('/login');
        } else {
          setErroPerfil(err.message || 'Erro ao carregar dados da conta.');
        }
      } finally {
        if (ativo) setLoading(false);
      }
    }

    carregarDados();
    return () => {
      ativo = false;
    };
  }, [pagina, navigate]);

  const handleSalvarPerfil = async (e) => {
    e.preventDefault();
    setMsgPerfil('');
    setErroPerfil('');

    // Validações no front (Problema 3 e Problema 14)
    if (cep.replace(/\D/g, '').length !== 8) {
      setErroPerfil('CEP inválido. Informe exatamente 8 números.');
      return;
    }

    const numLimpo = String(numero).trim();
    if (!/^(s\/?n|\d+[A-Za-z]?)$/i.test(numLimpo)) {
      setErroPerfil('Número inválido. Informe apenas dígitos (ex: 120, 45B ou S/N).');
      return;
    }

    if (!UFS_BRASIL.includes(String(estado).toUpperCase())) {
      setErroPerfil('Selecione uma UF válida.');
      return;
    }

    if (novaSenha.trim() !== '') {
      if (!senhaAtual.trim()) {
        setErroPerfil('Informe sua senha atual para definir uma nova senha.');
        return;
      }
      if (novaSenha.length < 8 || !/[A-Za-z]/.test(novaSenha) || !/\d/.test(novaSenha)) {
        setErroPerfil('A nova senha deve ter no mínimo 8 caracteres, incluindo letras e números.');
        return;
      }
    }

    setSalvando(true);

    try {
      const payload = {
        nome,
        cep: cep.replace(/\D/g, ''),
        endereco,
        numero: numLimpo,
        bairro,
        cidade,
        estado: estado.toUpperCase(),
      };

      if (novaSenha.trim() !== '') {
        payload.senhaAtual = senhaAtual;
        payload.senha = novaSenha;
      }

      const resp = await apiRequest('/usuarios/perfil', {
        method: 'PUT',
        body: payload,
      });

      setPerfil(resp.usuario);
      localStorage.setItem('pixelvault_usuario', JSON.stringify(resp.usuario));
      setSenhaAtual('');
      setNovaSenha('');
      setMsgPerfil('Dados atualizados com sucesso!');
    } catch (err) {
      setErroPerfil(err.message || 'Erro ao atualizar perfil.');
    } finally {
      setSalvando(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 pt-10 text-xs text-slate-400">
        Carregando sua conta...
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 pt-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Bem-vindo de volta, {perfil?.nome?.split(' ')[0] || 'Jogador'}.
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Seus dados, suas conquistas e seus próximos upgrades.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          {perfil?.tipo === 'admin' && (
            <Link to="/admin" className="text-blue-400 hover:underline font-semibold">
              Ir para Painel Admin ↗
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            Sair da conta ↗
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Meus Dados */}
        <form
          onSubmit={handleSalvarPerfil}
          className="lg:col-span-4 bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 space-y-3 text-xs h-fit"
        >
          <h2 className="text-base font-bold text-white">Meus dados</h2>
          <p className="text-slate-400 pb-2">Mantenha seu cadastro atualizado.</p>

          <div>
            <label className="block text-slate-400 mb-1">Nome completo</label>
            <input
              type="text"
              required
              minLength={3}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">E-mail</label>
            <input
              type="email"
              disabled
              value={email}
              className="w-full bg-[#090E20] border border-slate-800 rounded-lg px-3 py-2 text-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-400 mb-1">CEP</label>
              <input
                type="text"
                required
                inputMode="numeric"
                maxLength={9}
                placeholder="00000-000"
                value={cep}
                onChange={(e) => setCep(formatarCep(e.target.value))}
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Número</label>
              <input
                type="text"
                required
                placeholder="Ex: 120"
                value={numero}
                onChange={(e) => setNumero(e.target.value.replace(/[^0-9A-Za-z/]/g, '').slice(0, 8))}
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Endereço</label>
            <input
              type="text"
              required
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-400 mb-1">Bairro</label>
              <input
                type="text"
                required
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Cidade</label>
              <input
                type="text"
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">UF</label>
              <select
                required
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-2 py-2 text-white"
              >
                <option value="">UF</option>
                {UFS_BRASIL.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <p className="text-[11px] font-semibold text-slate-300">
              Alterar senha <span className="text-slate-500 font-normal">(opcional)</span>
            </p>
            <div>
              <label className="block text-slate-400 mb-1">Senha atual</label>
              <input
                type="password"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                placeholder=" Necessária se for trocar a senha"
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Nova senha</label>
              <input
                type="password"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Mín. 8 caracteres (letras e números)"
                className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>

          {erroPerfil && <p className="text-rose-400">{erroPerfil}</p>}
          {msgPerfil && <p className="text-[#34D399]">{msgPerfil}</p>}

          <button
            type="submit"
            disabled={salvando}
            className="w-full bg-[#0044FF] hover:bg-[#0037CC] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg mt-2 cursor-pointer"
          >
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>

        {/* Meus Pedidos */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white">Meus pedidos</h2>
            <span className="text-xs text-slate-400">
              {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'} nesta página
            </span>
          </div>

          {pedidos.length === 0 ? (
            <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 text-xs text-slate-400">
              Você ainda não possui pedidos registrados.
            </div>
          ) : (
            pedidos.map((pedido) => {
              const primeiroItem = pedido.itens?.[0];
              const produtoPrincipal = primeiroItem?.produto;
              const chaveDigital = pedido.itens?.find((i) => i.chave_ativacao)?.chave_ativacao;

              return (
                <div
                  key={pedido.id}
                  className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={getImageUrl(produtoPrincipal?.imagem_url)}
                        alt={produtoPrincipal?.nome || 'Pedido'}
                        className="w-16 h-14 rounded-lg object-cover bg-[#090E20]"
                      />
                      <div>
                        <span className="text-[11px] text-slate-400">
                          Pedido #PV-{pedido.id} •{' '}
                          {pedido.criado_em
                            ? new Date(pedido.criado_em).toLocaleDateString('pt-BR')
                            : ''}{' '}
                          • {String(pedido.forma_pagamento || '').toUpperCase()}
                        </span>
                        <h4 className="text-sm font-bold text-white">
                          {pedido.itens
                            ?.map((i) => `${i.quantidade}x ${i.produto?.nome}`)
                            .join(', ') || 'Itens do pedido'}
                        </h4>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded uppercase ${
                          pedido.status === 'pago' || pedido.status === 'entregue'
                            ? 'bg-[#0D3B2E] text-[#34D399]'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {pedido.status}
                      </span>
                      <div className="text-sm font-bold text-white mt-2">
                        R${' '}
                        {Number(pedido.valor_total || 0).toLocaleString('pt-BR', {
                          minimumFractionDigits: 2,
                        })}
                      </div>
                    </div>
                  </div>

                  {chaveDigital && (
                    <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                      <span className="text-[11px] font-bold text-blue-400 uppercase shrink-0">
                        Chave Digital:
                      </span>
                      <div className="flex-1 bg-[#090E20] border border-slate-700 rounded-lg px-3.5 py-2 font-mono text-xs text-white tracking-wider">
                        {chaveDigital}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(chaveDigital)}
                        className="bg-[#0044FF] hover:bg-[#0037CC] text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === chaveDigital ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copiar Código
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {totalPaginas > 1 && (
            <div className="flex justify-center items-center gap-3 pt-2 text-xs">
              <button
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => p - 1)}
                className="px-3.5 py-1.5 rounded-lg bg-[#131C3A] text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Anterior
              </button>
              <span className="text-slate-400">
                Página {pagina} de {totalPaginas}
              </span>
              <button
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina((p) => p + 1)}
                className="px-3.5 py-1.5 rounded-lg bg-[#131C3A] text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Próxima
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}