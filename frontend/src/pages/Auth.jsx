import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, UserPlus, LogIn } from 'lucide-react';
import { apiRequest } from '../services/api';

const UFS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

function formatarCpf(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  return digitos
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatarCep(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  return digitos.replace(/(\d{5})(\d)/, '$1-$2');
}

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Problema 2: exibe Login e Cadastro em páginas/vistas separadas em vez de juntos na mesma tela
  const modoCadastro =
    location.pathname.includes('cadastro') || searchParams.get('modo') === 'cadastro';

  const alternarModo = (novoModo) => {
    setLoginErro('');
    setCadastroErro('');
    if (novoModo === 'cadastro') {
      setSearchParams({ modo: 'cadastro' });
    } else {
      if (location.pathname.includes('cadastro')) {
        navigate('/login');
      } else {
        setSearchParams({});
      }
    }
  };

  // Estado do Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [loginErro, setLoginErro] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Recuperação rápida de senha
  const [mostrarRecuperar, setMostrarRecuperar] = useState(false);
  const [recEmail, setRecEmail] = useState('');
  const [recNovaSenha, setRecNovaSenha] = useState('');
  const [recMsg, setRecMsg] = useState('');
  const [recErro, setRecErro] = useState('');

  // Estado do Cadastro
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [cpf, setCpf] = useState('');
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [cadastroErro, setCadastroErro] = useState('');
  const [cadastroMsg, setCadastroMsg] = useState('');
  const [cadastroLoading, setCadastroLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginErro('');
    setLoginLoading(true);

    try {
      const data = await apiRequest('/usuarios/login', {
        method: 'POST',
        body: { email: loginEmail, senha: loginSenha },
      });

      localStorage.setItem('pixelvault_token', data.token);
      localStorage.setItem('pixelvault_usuario', JSON.stringify(data.usuario));
      navigate(data.usuario?.tipo === 'admin' ? '/admin' : '/conta');
    } catch (err) {
      setLoginErro(err.message || 'Falha ao fazer login.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRecuperarSenha = async (e) => {
    e.preventDefault();
    setRecErro('');
    setRecMsg('');

    try {
      const resp = await apiRequest('/usuarios/esqueci-senha', {
        method: 'POST',
        body: {
          email: recEmail,
          novaSenha: recNovaSenha.trim() ? recNovaSenha : undefined,
        },
      });
      setRecMsg(resp.mensagem || 'Solicitação processada.');
      setRecNovaSenha('');
    } catch (err) {
      setRecErro(err.message || 'Erro ao recuperar senha.');
    }
  };

  const handleBuscarCepCadastro = async (cepDigitado) => {
    const formatado = formatarCep(cepDigitado);
    setCep(formatado);
    const limpo = formatado.replace(/\D/g, '');

    if (limpo.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
        const dados = await res.json();
        if (!dados.erro) {
          if (dados.logradouro) setEndereco(dados.logradouro);
          if (dados.bairro) setBairro(dados.bairro);
          if (dados.localidade) setCidade(dados.localidade);
          if (dados.uf) setEstado(dados.uf);
        }
      } catch {
        // preenchimento manual continua disponível se ViaCEP falhar
      }
    }
  };

  const handleCadastro = async (e) => {
    e.preventDefault();
    setCadastroErro('');
    setCadastroMsg('');

    if (senha.length < 8 || !/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
      setCadastroErro('A senha deve ter no mínimo 8 caracteres, incluindo letras e números.');
      return;
    }

    if (cpf.replace(/\D/g, '').length !== 11) {
      setCadastroErro('Informe um CPF válido com 11 dígitos.');
      return;
    }

    if (cep.replace(/\D/g, '').length !== 8) {
      setCadastroErro('Informe um CEP válido com 8 números.');
      return;
    }

    if (!UFS_BRASIL.includes(estado.toUpperCase())) {
      setCadastroErro('Selecione uma UF válida.');
      return;
    }

    setCadastroLoading(true);

    try {
      await apiRequest('/usuarios/cadastro', {
        method: 'POST',
        body: {
          nome,
          email,
          senha,
          cpf,
          cep,
          endereco,
          numero,
          bairro,
          cidade,
          estado,
        },
      });

      const loginData = await apiRequest('/usuarios/login', {
        method: 'POST',
        body: { email, senha },
      });

      localStorage.setItem('pixelvault_token', loginData.token);
      localStorage.setItem('pixelvault_usuario', JSON.stringify(loginData.usuario));
      setCadastroMsg('Conta criada com sucesso!');
      navigate('/conta');
    } catch (err) {
      setCadastroErro(err.message || 'Erro ao criar conta.');
    } finally {
      setCadastroLoading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 pt-6 pb-12">
      <div className="text-xs text-slate-400 mb-4">
        Início / <span className="text-slate-200">{modoCadastro ? 'Criar conta' : 'Entrar'}</span>
      </div>

      {!modoCadastro ? (
        /* PÁGINA EXCLUSIVA DE LOGIN */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7">
            <form
              onSubmit={handleLogin}
              className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 space-y-4"
            >
              <div>
                <h1 className="text-2xl font-bold text-white">Entrar na PixelVault</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Acesse seus pedidos, chaves digitais e favoritos.
                </p>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs text-slate-300">Senha</label>
                  <button
                    type="button"
                    onClick={() => setMostrarRecuperar((v) => !v)}
                    className="text-[11px] text-blue-400 hover:underline cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={loginSenha}
                  onChange={(e) => setLoginSenha(e.target.value)}
                  placeholder="Sua senha"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              {loginErro && <p className="text-xs text-rose-400">{loginErro}</p>}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-[#0044FF] hover:bg-[#0037CC] disabled:opacity-60 text-white font-semibold text-xs py-3 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {loginLoading ? 'Entrando...' : 'Entrar na minha conta'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-3 border-t border-slate-800/80 text-center text-xs text-slate-400">
                Ainda não tem uma conta?{' '}
                <button
                  type="button"
                  onClick={() => alternarModo('cadastro')}
                  className="text-blue-400 hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Criar conta agora
                </button>
              </div>

              {mostrarRecuperar && (
                <div className="pt-4 border-t border-slate-800/80 space-y-2.5 text-xs">
                  <p className="text-slate-300 font-semibold">Recuperar / Redefinir senha</p>
                  <input
                    type="email"
                    value={recEmail}
                    onChange={(e) => setRecEmail(e.target.value)}
                    placeholder="E-mail cadastrado"
                    className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
                  />
                  <input
                    type="password"
                    value={recNovaSenha}
                    onChange={(e) => setRecNovaSenha(e.target.value)}
                    placeholder="Nova senha (mín. 8 caracteres com letras e números)"
                    className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2 text-white"
                  />
                  {recErro && <p className="text-rose-400">{recErro}</p>}
                  {recMsg && <p className="text-[#34D399]">{recMsg}</p>}
                  <button
                    type="button"
                    onClick={handleRecuperarSenha}
                    className="w-full bg-[#162144] hover:bg-[#1E2C59] text-white font-semibold py-2 rounded-lg border border-slate-700/70 cursor-pointer"
                  >
                    Enviar recuperação
                  </button>
                </div>
              )}
            </form>
          </div>

          <div className="md:col-span-5 bg-[#0E1630] border border-slate-800/80 rounded-xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=600&q=80"
              alt="Setup Geek"
              className="w-full h-40 object-cover"
            />
            <div className="p-5">
              <h3 className="text-sm font-bold text-white">Sua loja geek & tech completa.</h3>
              <ul className="space-y-2 text-xs text-slate-400 mt-3">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" /> Jogos, livros, colecionáveis e periféricos
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" /> Acesse seus códigos digitais na hora
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" /> Acompanhe e avalie cada pedido
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* PÁGINA EXCLUSIVA DE CADASTRO */
        <form
          onSubmit={handleCadastro}
          className="max-w-2xl mx-auto bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
            <div>
              <h1 className="text-2xl font-bold text-white">Criar nova conta</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Preencha seus dados para comprar na PixelVault.
              </p>
            </div>
            <button
              type="button"
              onClick={() => alternarModo('login')}
              className="text-xs text-blue-400 hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" /> Já tenho conta
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
              01 DADOS PESSOAIS
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Nome completo</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Senha (mín. 8 caracteres, letras e números)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Ex: Vault2026"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seunome@email.com"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">CPF</label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={14}
                  value={cpf}
                  onChange={(e) => setCpf(formatarCpf(e.target.value))}
                  placeholder="000.000.000-00"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs pt-2">
            <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
              02 ENDEREÇO DE ENTREGA
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">CEP</label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={9}
                  value={cep}
                  onChange={(e) => handleBuscarCepCadastro(e.target.value)}
                  placeholder="00000-000"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1">Endereço</label>
                <input
                  type="text"
                  required
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, avenida ou alameda"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Número</label>
                <input
                  type="text"
                  required
                  value={numero}
                  onChange={(e) => setNumero(e.target.value.replace(/[^0-9A-Za-z/]/g, '').slice(0, 8))}
                  placeholder="Ex: 120"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Bairro</label>
                <input
                  type="text"
                  required
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  placeholder="Seu bairro"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Cidade</label>
                <input
                  type="text"
                  required
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  placeholder="Sua cidade"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Estado (UF)</label>
                <select
                  required
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3 py-2.5 text-white"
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
          </div>

          {cadastroErro && <p className="text-xs text-rose-400">{cadastroErro}</p>}
          {cadastroMsg && <p className="text-xs text-[#34D399]">{cadastroMsg}</p>}

          <button
            type="submit"
            disabled={cadastroLoading}
            className="w-full bg-[#0044FF] hover:bg-[#0037CC] disabled:opacity-60 text-white font-semibold text-xs py-3 rounded-lg transition cursor-pointer"
          >
            {cadastroLoading ? 'Criando conta...' : 'Criar minha conta'}
          </button>
        </form>
      )}
    </main>
  );
}