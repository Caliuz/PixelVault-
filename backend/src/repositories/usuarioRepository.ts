import { prisma } from '../utils/prisma';
import { Prisma } from '@prisma/client';

export const usuarioRepository = {
  buscarPorEmail(email: string) {
    return prisma.usuario.findUnique({ where: { email } });
  },

  buscarPorCpf(cpf: string) {
    return prisma.usuario.findUnique({ where: { cpf } });
  },

  buscarPorId(id: number) {
    return prisma.usuario.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        cpf: true,
        cep: true,
        endereco: true,
        numero: true,
        bairro: true,
        cidade: true,
        estado: true,
        tipo: true,
        ativo: true,
        criado_em: true,
      },
    });
  },

  criar(data: Prisma.UsuarioCreateInput) {
    return prisma.usuario.create({ data });
  },

  atualizar(id: number, data: Prisma.UsuarioUpdateInput) {
    return prisma.usuario.update({ where: { id }, data });
  },
};