import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const senhaAdmin = await bcrypt.hash('admin123', 10);
  const senhaCliente = await bcrypt.hash('cliente123', 10);

  await prisma.usuario.upsert({
    where: { email: 'admin@pixelvault.com.br' },
    update: {},
    create: {
      nome: 'Administrador PixelVault',
      email: 'admin@pixelvault.com.br',
      senha_hash: senhaAdmin,
      cpf: '00000000001',
      cep: '88010000',
      endereco: 'Av. Mauro Ramos',
      numero: '100',
      bairro: 'Centro',
      cidade: 'Florianópolis',
      estado: 'SC',
      tipo: 'admin',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'lucas@email.com' },
    update: {},
    create: {
      nome: 'Lucas Ferreira',
      email: 'lucas@email.com',
      senha_hash: senhaCliente,
      cpf: '12345678909',
      cep: '01310100',
      endereco: 'Av. Paulista',
      numero: '1578',
      bairro: 'Bela Vista',
      cidade: 'São Paulo',
      estado: 'SP',
      tipo: 'cliente',
    },
  });

  const totalProdutos = await prisma.produto.count();
  if (totalProdutos === 0) {
    await prisma.produto.createMany({
      data: [
        {
          nome: 'Placa de vídeo GeForce RTX 4060 8 GB',
          descricao: 'GDDR6 • Dual fan • Ray Tracing • DLSS 3',
          preco: 2199.0,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 12,
        },
        {
          nome: 'Teclado mecânico Phantom RGB',
          descricao: 'Switch red • RGB • ABNT2',
          preco: 349.9,
          categoria: 'periferico',
          tipo_entrega: 'fisico',
          estoque: 20,
        },
        {
          nome: 'PC Gamer Vault X Ryzen 7',
          descricao: 'Ryzen 7 • RTX 4060 • 16 GB RAM • SSD 1TB',
          preco: 5999.0,
          categoria: 'computador',
          tipo_entrega: 'fisico',
          estoque: 4,
        },
        {
          nome: 'Nebula: Edição Digital (PC Key)',
          descricao: 'Jogo completo para PC • Ativação imediata após aprovação do pedido',
          preco: 149.9,
          categoria: 'jogo_digital',
          tipo_entrega: 'digital',
          estoque: 50,
        },
        {
          nome: 'Placa de vídeo RTX 4070 12 GB',
          descricao: '12 GB GDDR6X • Triple fan',
          preco: 4299.0,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 0,
        },
      ],
    });
  }

  console.log('Seed executado! Admin: admin@pixelvault.com.br / Senha: admin123');
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());