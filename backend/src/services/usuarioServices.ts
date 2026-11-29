import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { usuarioRepository } from '../repositories/usuarioRepository';

const JWT_SECRET = process.env.JWT_SECRET || 'pixelvault_chave_secreta_2026';

export const usuarioService = {
  async cadastrar(dados: any) {
    const { nome, email, senha, cpf, cep, endereco, numero, bairro, cidade, estado, tipo } = dados;

    if (!nome || !email || !senha || !cpf || !cep || !endereco || !numero || !bairro || !cidade || !estado) {
      throw new Error('Preencha todos os dados pessoais e o endereço completo.');
    }

    const emailEmUso = await usuarioRepository.buscarPorEmail(email);
    if (emailEmUso) throw new Error('Este e-mail já está em uso.');

    const cpfLimpo = String(cpf).replace(/\D/g, '');
    const cpfEmUso = await usuarioRepository.buscarPorCpf(cpfLimpo);
    if (cpfEmUso) throw new Error('Este CPF já possui cadastro.');

    const senha_hash = await bcrypt.hash(senha, 10);

    const usuario = await usuarioRepository.criar({
      nome,
      email,
      senha_hash,
      cpf: cpfLimpo,
      cep: String(cep).replace(/\D/g, ''),
      endereco,
      numero: String(numero),
      bairro,
      cidade,
      estado: String(estado).toUpperCase().slice(0, 2),
      tipo: tipo === 'admin' ? 'admin' : 'cliente',
    });

    const { senha_hash: _, ...usuarioLimpo } = usuario;
    return usuarioLimpo;
  },

  async login(email: string, senha: string) {
    if (!email || !senha) {
      throw new Error('Informe e-mail e senha.');
    }

    const usuario = await usuarioRepository.buscarPorEmail(email);
    if (!usuario || !usuario.ativo) {
      throw new Error('Credenciais inválidas ou conta desativada.');
    }

    // verifica bloqueio temporário por excesso de tentativas
    if (usuario.bloqueado_ate && new Date() < usuario.bloqueado_ate) {
      const min = Math.ceil((usuario.bloqueado_ate.getTime() - Date.now()) / 60000);
      throw new Error(`Acesso bloqueado por segurança. Tente novamente em ${min} minuto(s).`);
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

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
    const usuario = await usuarioRepository.buscarPorEmail(email);
    if (!usuario || !usuario.ativo) {
      throw new Error('Nenhuma conta ativa encontrada para este e-mail.');
    }

    if (novaSenha) {
      const senha_hash = await bcrypt.hash(novaSenha, 10);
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
    if (dados.nome) campos.nome = dados.nome;
    if (dados.cep) campos.cep = String(dados.cep).replace(/\D/g, '');
    if (dados.endereco) campos.endereco = dados.endereco;
    if (dados.numero) campos.numero = String(dados.numero);
    if (dados.bairro) campos.bairro = dados.bairro;
    if (dados.cidade) campos.cidade = dados.cidade;
    if (dados.estado) campos.estado = String(dados.estado).toUpperCase().slice(0, 2);

    if (dados.senha) {
      campos.senha_hash = await bcrypt.hash(dados.senha, 10);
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