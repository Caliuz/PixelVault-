import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { usuarioRepository } from '../repositories/usuarioRepository';

const JWT_SECRET = process.env.JWT_SECRET || 'pixelvault_chave_secreta_2026';

const UFS_VALIDAS = new Set([
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]);

function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
}

function validarSenhaForte(senha: string): boolean {
  const texto = String(senha);
  // Mínimo de 8 caracteres, contendo ao menos 1 letra e 1 número
  return texto.length >= 8 && /[A-Za-z]/.test(texto) && /\d/.test(texto);
}

function validarCpf(cpf: string): boolean {
  const limpo = String(cpf).replace(/\D/g, '');
  if (limpo.length !== 11 || /^(\d)\1{10}$/.test(limpo)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(limpo[i]) * (10 - i);
  }
  let digito1 = (soma * 10) % 11;
  if (digito1 === 10) digito1 = 0;
  if (digito1 !== Number(limpo[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(limpo[i]) * (11 - i);
  }
  let digito2 = (soma * 10) % 11;
  if (digito2 === 10) digito2 = 0;

  return digito2 === Number(limpo[10]);
}

function validarCep(cep: string): string {
  const textoOriginal = String(cep).trim();
  // Impede letras misturadas no campo de CEP (ex: "abc12345")
  if (!/^\d{5}-?\d{3}$/.test(textoOriginal)) {
    throw new Error('CEP inválido. Informe exatamente 8 números (ex: 01001-000).');
  }
  return textoOriginal.replace(/\D/g, '');
}

function validarNumeroEndereco(numero: string): string {
  const limpo = String(numero).trim();
  if (!limpo) {
    throw new Error('Informe o número do endereço.');
  }
  const ehSemNumero = /^(s\/?n)$/i.test(limpo);
  const ehNumeroValido = /^\d+[A-Za-z]?$/.test(limpo);
  if (!ehSemNumero && !ehNumeroValido) {
    throw new Error('Número do endereço inválido. Use apenas números (ex: 120, 45B ou S/N).');
  }
  return limpo.toUpperCase();
}

function validarUf(estado: string): string {
  const uf = String(estado).trim().toUpperCase();
  if (!UFS_VALIDAS.has(uf)) {
    throw new Error('UF inválida. Informe uma sigla de estado brasileiro válida (ex: SP, RJ, SC).');
  }
  return uf;
}

export const usuarioService = {
  async cadastrar(dados: any) {
    const { nome, email, senha, cpf, cep, endereco, numero, bairro, cidade, estado } = dados;

    if (!nome || !email || !senha || !cpf || !cep || !endereco || !numero || !bairro || !cidade || !estado) {
      throw new Error('Preencha todos os dados pessoais e o endereço completo.');
    }

    const nomeLimpo = String(nome).trim();
    if (nomeLimpo.length < 3) {
      throw new Error('O nome deve ter pelo menos 3 caracteres.');
    }

    const emailLimpo = String(email).trim().toLowerCase();
    if (!validarEmail(emailLimpo)) {
      throw new Error('Informe um endereço de e-mail válido.');
    }

    if (!validarSenhaForte(senha)) {
      throw new Error('A senha deve ter no mínimo 8 caracteres, incluindo letras e números.');
    }

    if (!validarCpf(cpf)) {
      throw new Error('CPF inválido. Verifique os números informados.');
    }

    const cepLimpo = validarCep(cep);
    const numeroValidado = validarNumeroEndereco(numero);
    const ufValidada = validarUf(estado);

    const emailEmUso = await usuarioRepository.buscarPorEmail(emailLimpo);
    if (emailEmUso) throw new Error('Este e-mail já está em uso.');

    const cpfLimpo = String(cpf).replace(/\D/g, '');
    const cpfEmUso = await usuarioRepository.buscarPorCpf(cpfLimpo);
    if (cpfEmUso) throw new Error('Este CPF já possui cadastro.');

    const senha_hash = await bcrypt.hash(String(senha), 10);

    // Problema 13: força sempre 'cliente' no cadastro público, ignorando qualquer 'tipo' enviado na requisição
    const usuario = await usuarioRepository.criar({
      nome: nomeLimpo,
      email: emailLimpo,
      senha_hash,
      cpf: cpfLimpo,
      cep: cepLimpo,
      endereco: String(endereco).trim(),
      numero: numeroValidado,
      bairro: String(bairro).trim(),
      cidade: String(cidade).trim(),
      estado: ufValidada,
      tipo: 'cliente',
    });

    const { senha_hash: _, ...usuarioLimpo } = usuario;
    return usuarioLimpo;
  },

  async login(email: string, senha: string) {
    if (!email || !senha) {
      throw new Error('Informe e-mail e senha.');
    }

    const usuario = await usuarioRepository.buscarPorEmail(String(email).trim().toLowerCase());
    if (!usuario || !usuario.ativo) {
      throw new Error('Credenciais inválidas ou conta desativada.');
    }

    // verifica bloqueio temporário por excesso de tentativas
    if (usuario.bloqueado_ate && new Date() < usuario.bloqueado_ate) {
      const min = Math.ceil((usuario.bloqueado_ate.getTime() - Date.now()) / 60000);
      throw new Error(`Acesso bloqueado por segurança. Tente novamente em ${min} minuto(s).`);
    }

    const senhaValida = await bcrypt.compare(String(senha), usuario.senha_hash);

    if (!senhaValida) {
      const tentativas = usuario.tentativas_login + 1;
      const atingiuLimite = tentativas >= 3;

      await usuarioRepository.atualizar(usuario.id, {
        tentativas_login: atingiuLimite ? 0 : tentativas,
        bloqueado_ate: atingiuLimite ? new Date(Date.now() + 15 * 60 * 1000) : null,
      });

      if (atingiuLimite) {
        throw new Error('3 tentativas incorretas. Conta bloqueada por 15 minutos.');
      }

      throw new Error(`Senha incorreta (${tentativas}/3 tentativas).`);
    }

    await usuarioRepository.atualizar(usuario.id, {
      tentativas_login: 0,
      bloqueado_ate: null,
    });

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, tipo: usuario.tipo },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { senha_hash: _, ...usuarioLimpo } = usuario;
    return { usuario: usuarioLimpo, token };
  },

  async recuperarSenha(email: string, novaSenha?: string) {
    if (!email || !validarEmail(email)) {
      throw new Error('Informe um e-mail válido.');
    }

    const usuario = await usuarioRepository.buscarPorEmail(String(email).trim().toLowerCase());
    if (!usuario || !usuario.ativo) {
      throw new Error('Nenhuma conta ativa encontrada para este e-mail.');
    }

    if (novaSenha) {
      if (!validarSenhaForte(novaSenha)) {
        throw new Error('A nova senha deve ter no mínimo 8 caracteres, incluindo letras e números.');
      }
      const senha_hash = await bcrypt.hash(String(novaSenha), 10);
      await usuarioRepository.atualizar(usuario.id, {
        senha_hash,
        tentativas_login: 0,
        bloqueado_ate: null,
      });
      return { mensagem: 'Senha alterada com sucesso!' };
    }

    return {
      mensagem: `Link de redefinição enviado para ${email}.`,
    };
  },

  async editarPerfil(id: number, dados: any) {
    const campos: any = {};

    if (dados.nome !== undefined) {
      const nomeLimpo = String(dados.nome).trim();
      if (nomeLimpo.length < 3) {
        throw new Error('O nome deve ter pelo menos 3 caracteres.');
      }
      campos.nome = nomeLimpo;
    }

    if (dados.cep !== undefined) {
      campos.cep = validarCep(dados.cep);
    }

    if (dados.endereco !== undefined) {
      const enderecoLimpo = String(dados.endereco).trim();
      if (!enderecoLimpo) throw new Error('O endereço não pode ficar vazio.');
      campos.endereco = enderecoLimpo;
    }

    if (dados.numero !== undefined) {
      campos.numero = validarNumeroEndereco(dados.numero);
    }

    if (dados.bairro !== undefined) {
      const bairroLimpo = String(dados.bairro).trim();
      if (!bairroLimpo) throw new Error('O bairro não pode ficar vazio.');
      campos.bairro = bairroLimpo;
    }

    if (dados.cidade !== undefined) {
      const cidadeLimpa = String(dados.cidade).trim();
      if (!cidadeLimpa) throw new Error('A cidade não pode ficar vazia.');
      campos.cidade = cidadeLimpa;
    }

    if (dados.estado !== undefined) {
      campos.estado = validarUf(dados.estado);
    }

    // Problema 14: exige a senha atual para permitir trocar a senha no perfil
    if (dados.senha && String(dados.senha).trim() !== '') {
      const senhaAtualInformada = dados.senhaAtual ?? dados.senha_atual;
      if (!senhaAtualInformada) {
        throw new Error('Informe a sua senha atual para definir uma nova senha.');
      }

      if (!validarSenhaForte(dados.senha)) {
        throw new Error('A nova senha deve ter no mínimo 8 caracteres, incluindo letras e números.');
      }

      const usuarioCompleto = await usuarioRepository.buscarPorEmail(
        (await usuarioRepository.buscarPorId(id))?.email || ''
      );

      if (!usuarioCompleto) {
        throw new Error('Usuário não encontrado.');
      }

      const senhaAtualCorreta = await bcrypt.compare(
        String(senhaAtualInformada),
        usuarioCompleto.senha_hash
      );

      if (!senhaAtualCorreta) {
        throw new Error('A senha atual informada está incorreta.');
      }

      campos.senha_hash = await bcrypt.hash(String(dados.senha), 10);
    }

    const atualizado = await usuarioRepository.atualizar(id, campos);
    const { senha_hash: _, ...usuarioLimpo } = atualizado;
    return usuarioLimpo;
  },

  async excluirConta(id: number) {
    // soft delete para preservar histórico de pedidos no banco
    await usuarioRepository.atualizar(id, { ativo: false });
    return { mensagem: 'Sua conta foi desativada com sucesso.' };
  },
};