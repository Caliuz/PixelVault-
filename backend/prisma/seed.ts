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
        // HARDWARE
        {
          nome: 'Placa de vídeo GeForce RTX 4060 8 GB',
          descricao: 'GDDR6 • Dual fan • Ray Tracing • DLSS 3',
          preco: 2199.0,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 12,
        },
        {
          nome: 'Placa de vídeo RTX 4070 12 GB',
          descricao: '12 GB GDDR6X • Triple fan • DLSS 3.5',
          preco: 4299.0,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 0,
        },
        {
          nome: 'Processador AMD Ryzen 7 5700X3D',
          descricao: '8 núcleos • 16 threads • 96MB L3 Cache • AM4',
          preco: 1649.9,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 9,
        },
        {
          nome: 'SSD NVMe 1TB PCIe Gen4 x4',
          descricao: 'Leitura até 7.000 MB/s • M.2 2280 • Dissipador',
          preco: 529.0,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 18,
        },
        {
          nome: 'Memória RAM DDR5 32GB (2x16GB) 6000MHz',
          descricao: 'CL30 • Perfil XMP/EXPO • Heatsink preto',
          preco: 899.0,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 6,
        },
        {
          nome: 'Fonte 750W 80 Plus Gold Modular',
          descricao: 'PFC ativo • Cabos flat • Proteção OVP/OCP/SCP',
          preco: 589.9,
          categoria: 'hardware',
          tipo_entrega: 'fisico',
          estoque: 11,
        },

        // PERIFÉRICOS
        {
          nome: 'Teclado mecânico Phantom RGB',
          descricao: 'Switch red • RGB • ABNT2 • Keycaps PBT',
          preco: 349.9,
          categoria: 'periferico',
          tipo_entrega: 'fisico',
          estoque: 20,
        },
        {
          nome: 'Mouse gamer Ultralight Pro Wireless',
          descricao: '26.000 DPI • 58g • Polling rate 1000Hz • USB-C',
          preco: 289.9,
          categoria: 'periferico',
          tipo_entrega: 'fisico',
          estoque: 15,
        },
        {
          nome: 'Headset Gamer Surround 7.1',
          descricao: 'Drivers 50mm • Microfone removível • Almofadas em gel',
          preco: 259.0,
          categoria: 'periferico',
          tipo_entrega: 'fisico',
          estoque: 14,
        },
        {
          nome: 'Monitor Gamer 24" IPS 165Hz 1ms',
          descricao: 'Full HD • FreeSync/G-Sync Compatible • HDMI / DisplayPort',
          preco: 1199.0,
          categoria: 'periferico',
          tipo_entrega: 'fisico',
          estoque: 5,
        },

        // COMPUTADORES
        {
          nome: 'PC Gamer Vault X Ryzen 7',
          descricao: 'Ryzen 7 • RTX 4060 • 16 GB RAM • SSD 1TB',
          preco: 5999.0,
          categoria: 'computador',
          tipo_entrega: 'fisico',
          estoque: 4,
        },
        {
          nome: 'PC Gamer Vault Pro i7',
          descricao: 'Core i7 • RTX 4070 • 32 GB DDR5 • SSD 1TB NVMe',
          preco: 8499.0,
          categoria: 'computador',
          tipo_entrega: 'fisico',
          estoque: 3,
        },
        {
          nome: 'PC Gamer Vault Starter Ryzen 5',
          descricao: 'Ryzen 5 5600 • RX 6600 • 16 GB RAM • SSD 512GB',
          preco: 3699.0,
          categoria: 'computador',
          tipo_entrega: 'fisico',
          estoque: 0,
        },

        // JOGOS DIGITAIS
        {
          nome: 'Nebula: Edição Digital (PC Key)',
          descricao: 'Jogo completo para PC • Ativação imediata após aprovação do pedido',
          preco: 149.9,
          categoria: 'jogo_digital',
          tipo_entrega: 'digital',
          estoque: 50,
        },
        {
          nome: 'Cyber Drift 2099 Deluxe (PC Key)',
          descricao: 'Edição Deluxe com Season Pass • Chave digital PC',
          preco: 199.9,
          categoria: 'jogo_digital',
          tipo_entrega: 'digital',
          estoque: 35,
        },
        {
          nome: 'Chronicles of Aethelgard (PC Key)',
          descricao: 'RPG de ação em mundo aberto • Ativação digital imediata',
          preco: 129.9,
          categoria: 'jogo_digital',
          tipo_entrega: 'digital',
          estoque: 40,
        },
      ],
    });
  }

  console.log('Seed executado! Admin: admin@pixelvault.com.br / Senha: admin123');
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());