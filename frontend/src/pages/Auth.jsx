import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function Auth() {
  const navigate = useNavigate();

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

  const handleCadastro = async (e) => {
    e.preventDefault();
    setCadastroErro('');
    setCadastroMsg('');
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

      // Já autentica automaticamente após cadastrar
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
    <main className="max-w-7xl mx-auto px-4 pt-6">
      <div className="text-xs text-slate-400 mb-4">
        Início / <span className="text-slate-200">Minha conta</span>
      </div>

      <h1 className="text-3xl font-bold text-white">Seu acesso ao próximo nível.</h1>
      <p className="text-xs text-slate-400 mt-1">
        Entre na sua conta ou faça parte da PixelVault.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        {/* Login */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleLogin}
            className="bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-white">Já sou da party</h2>
              <p className="text-xs text-slate-400">
                Acesse seus pedidos e seus jogos em um só lugar.
              </p>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">E-mail</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="lucas@email.com"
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
                  placeholder="Nova senha (opcional para solicitar link)"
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

          <div className="bg-[#0E1630] border border-slate-800/80 rounded-xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=600&q=80"
              alt="Setup"
              className="w-full h-36 object-cover"
            />
            <div className="p-5">
              <h3 className="text-sm font-bold text-white">Uma conta. Infinitas possibilidades.</h3>
              <ul className="space-y-1.5 text-xs text-slate-400 mt-3">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" /> Acompanhe cada entrega
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" /> Acesse seus códigos digitais
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" /> Avalie os seus upgrades
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Cadastro */}
        <form
          onSubmit={handleCadastro}
          className="lg:col-span-7 bg-[#0E1630] border border-slate-800/80 rounded-xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-bold text-white">Novo por aqui? Crie sua conta.</h2>
            <p className="text-xs text-slate-400">
              Só alguns dados para começar a sua próxima conquista.
            </p>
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
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Como podemos chamar você?"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Senha</label>
                <input
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Crie uma senha"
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
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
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
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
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
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="Nº"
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
                <label className="block text-slate-300 mb-1">Estado</label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  placeholder="UF"
                  className="w-full bg-[#131C3A] border border-slate-700/70 rounded-lg px-3.5 py-2.5 text-white uppercase"
                />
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
      </div>
    </main>
  );
}