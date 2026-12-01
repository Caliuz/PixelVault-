import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PRODUTOS_SEED = [
  // 1. COMPUTADOR (6 itens)
  {
    nome: 'PC Gamer PixelVault Apex Ryzen 7 7800X3D',
    descricao: 'Ryzen 7 7800X3D, RTX 4070 Super 12GB, 32GB DDR5, SSD NVMe 1TB PCIe 4.0, fonte 750W 80 Plus Gold.',
    preco: 8499.0,
    categoria: 'computador',
    tipo_entrega: 'fisico',
    estoque: 5,
    imagem_url: null,
  },
  {
    nome: 'PC Gamer Nebula Core i5-14600KF',
    descricao: 'Core i5-14600KF, RTX 4060 Ti 8GB, 16GB DDR5, SSD NVMe 1TB, gabinete mid-tower com ótimo fluxo de ar.',
    preco: 5899.0,
    categoria: 'computador',
    tipo_entrega: 'fisico',
    estoque: 8,
    imagem_url: null,
  },
  {
    nome: 'PC Gamer Vault Starter Ryzen 5 5600',
    descricao: 'Ryzen 5 5600, RX 6600 8GB, 16GB DDR4, SSD NVMe 512GB, ideal para Full HD competitivo.',
    preco: 3599.0,
    categoria: 'computador',
    tipo_entrega: 'fisico',
    estoque: 10,
    imagem_url: null,
  },
  {
    nome: 'Workstation Creator Studio Ryzen 9 7900',
    descricao: 'Ryzen 9 7900, RTX 4070 Ti Super 16GB, 64GB DDR5, SSD NVMe 2TB para edição, 3D e compilação pesada.',
    preco: 11299.0,
    categoria: 'computador',
    tipo_entrega: 'fisico',
    estoque: 3,
    imagem_url: null,
  },
  {
    nome: 'Mini PC Compacto Vault Desk NUC',
    descricao: 'Processador 8 núcleos, 16GB LPDDR5, SSD NVMe 512GB, Wi-Fi 6E, ótimo para setup minimalista e estudos.',
    preco: 2499.0,
    categoria: 'computador',
    tipo_entrega: 'fisico',
    estoque: 12,
    imagem_url: null,
  },
  {
    nome: 'PC Gamer White Edition RTX 4070',
    descricao: 'Build temática branca com RTX 4070 12GB, Ryzen 7 5700X3D, 32GB DDR4 e SSD NVMe 1TB.',
    preco: 7299.0,
    categoria: 'computador',
    tipo_entrega: 'fisico',
    estoque: 6,
    imagem_url: null,
  },

  // 2. HARDWARE (6 itens)
  {
    nome: 'Placa de Vídeo GeForce RTX 4060 8GB GDDR6',
    descricao: 'Dual fan, suporte a DLSS 3 e Ray Tracing, ideal para jogos em 1080p com alta taxa de quadros.',
    preco: 2199.0,
    categoria: 'hardware',
    tipo_entrega: 'fisico',
    estoque: 11,
    imagem_url: null,
  },
  {
    nome: 'Placa de Vídeo Radeon RX 7600 8GB GDDR6',
    descricao: 'Arquitetura RDNA 3, PCIe 4.0 x8, excelente custo-benefício para jogos em Full HD.',
    preco: 1849.0,
    categoria: 'hardware',
    tipo_entrega: 'fisico',
    estoque: 9,
    imagem_url: null,
  },
  {
    nome: 'SSD NVMe M.2 1TB PCIe Gen4 x4',
    descricao: 'Leitura sequencial de até 7.000 MB/s, formato 2280 com dissipador térmico.',
    preco: 529.0,
    categoria: 'hardware',
    tipo_entrega: 'fisico',
    estoque: 20,
    imagem_url: null,
  },
  {
    nome: 'Memória RAM DDR5 32GB (2x16GB) 6000MHz',
    descricao: 'Kit dual channel CL30 com perfil XMP/EXPO para plataformas DDR5 modernas.',
    preco: 899.0,
    categoria: 'hardware',
    tipo_entrega: 'fisico',
    estoque: 14,
    imagem_url: null,
  },
  {
    nome: 'Placa-Mãe B650M AM5 DDR5 Wi-Fi',
    descricao: 'Socket AM5, suporte a processadores Ryzen série 7000/8000/9000, slots M.2 NVMe e Wi-Fi integrado.',
    preco: 1299.0,
    categoria: 'hardware',
    tipo_entrega: 'fisico',
    estoque: 7,
    imagem_url: null,
  },
  {
    nome: 'Fonte 650W 80 Plus Bronze PFC Ativo',
    descricao: 'Cabos flat, proteções OVP/SCP/OPP e eficiência certificada para setups intermediários.',
    preco: 369.0,
    categoria: 'hardware',
    tipo_entrega: 'fisico',
    estoque: 16,
    imagem_url: null,
  },

  // 3. PERIFÉRICO (6 itens)
  {
    nome: 'Teclado Mecânico Phantom 75% Switch Red',
    descricao: 'Layout ABNT2, hot-swap, keycaps PBT double-shot e iluminação RGB configurável.',
    preco: 349.9,
    categoria: 'periferico',
    tipo_entrega: 'fisico',
    estoque: 18,
    imagem_url: null,
  },
  {
    nome: 'Mouse Gamer Ultralight Wireless 26.000 DPI',
    descricao: '58g, sensor óptico de alta precisão, conexão 2.4 GHz, Bluetooth e cabo USB-C paracord.',
    preco: 289.9,
    categoria: 'periferico',
    tipo_entrega: 'fisico',
    estoque: 15,
    imagem_url: null,
  },
  {
    nome: 'Headset Gamer Surround 7.1 Drivers 50mm',
    descricao: 'Microfone destacável com cancelamento de ruído, arco ajustável e almofadas confortáveis.',
    preco: 259.0,
    categoria: 'periferico',
    tipo_entrega: 'fisico',
    estoque: 13,
    imagem_url: null,
  },
  {
    nome: 'Monitor Gamer IPS 24" 180Hz 1ms Full HD',
    descricao: 'Painel IPS com fidelidade de cores, taxa de atualização de 180Hz e suporte a Adaptive-Sync.',
    preco: 1099.0,
    categoria: 'periferico',
    tipo_entrega: 'fisico',
    estoque: 8,
    imagem_url: null,
  },
  {
    nome: 'Mousepad Speed Deskmat 900x400mm',
    descricao: 'Superfície de tecido de baixa fricção, bordas costuradas e base antiderrapante.',
    preco: 119.9,
    categoria: 'periferico',
    tipo_entrega: 'fisico',
    estoque: 25,
    imagem_url: null,
  },
  {
    nome: 'Webcam Full HD 1080p 60fps com Microfone Duplo',
    descricao: 'Foco automático, correção de luz e clipe universal para lives, reuniões e chamadas.',
    preco: 229.9,
    categoria: 'periferico',
    tipo_entrega: 'fisico',
    estoque: 12,
    imagem_url: null,
  },

  // 4. JOGO DIGITAL (6 itens)
  {
    nome: 'Nebula: Edição Digital (PC Key)',
    descricao: 'Jogo de ação e ficção científica para PC com ativação imediata na sua conta após aprovação.',
    preco: 149.9,
    categoria: 'jogo_digital',
    tipo_entrega: 'digital',
    estoque: 99,
    imagem_url: null,
  },
  {
    nome: 'Cyber Drift 2099 Deluxe (PC Key)',
    descricao: 'Corridas urbanas em mundo neon com pacotes de pintura e carros extras. Chave digital PC.',
    preco: 199.9,
    categoria: 'jogo_digital',
    tipo_entrega: 'digital',
    estoque: 80,
    imagem_url: null,
  },
  {
    nome: 'Chronicles of Aethelgard (PC Key)',
    descricao: 'RPG de aventura em terceira pessoa com exploração, crafting e dezenas de horas de campanha.',
    preco: 129.9,
    categoria: 'jogo_digital',
    tipo_entrega: 'digital',
    estoque: 75,
    imagem_url: null,
  },
  {
    nome: 'Starforge Tactics Complete (PC Key)',
    descricao: 'Jogo de estratégia em turnos espacial com modo campanha e escaramuças.',
    preco: 109.9,
    categoria: 'jogo_digital',
    tipo_entrega: 'digital',
    estoque: 60,
    imagem_url: null,
  },
  {
    nome: 'Hollow Citadel Remastered (PC Key)',
    descricao: 'Metroidvania atmosférico com trilha sonora orquestrada e combate preciso para PC.',
    preco: 89.9,
    categoria: 'jogo_digital',
    tipo_entrega: 'digital',
    estoque: 85,
    imagem_url: null,
  },
  {
    nome: 'Pulse Arena Championship Edition (PC Key)',
    descricao: 'Arena competitiva em equipe com passes cosméticos incluídos. Entrega digital.',
    preco: 159.9,
    categoria: 'jogo_digital',
    tipo_entrega: 'digital',
    estoque: 90,
    imagem_url: null,
  },

  // 5. LIVRO (6 itens)
  {
    nome: 'Arquitetura Limpa e Código Pragmático',
    descricao: 'Guia prático sobre organização de software, padrões de projeto e manutenção de sistemas.',
    preco: 94.9,
    categoria: 'livro',
    tipo_entrega: 'fisico',
    estoque: 22,
    imagem_url: null,
  },
  {
    nome: 'Crônicas do Multiverso — Box Especial',
    descricao: 'Trilogia de fantasia e ficção científica com luva rígida e marcadores de página.',
    preco: 159.0,
    categoria: 'livro',
    tipo_entrega: 'fisico',
    estoque: 14,
    imagem_url: null,
  },
  {
    nome: 'Arte Conceitual: Mundos de Neon',
    descricao: 'Artbook capa dura com ilustrações de cenários, veículos e personagens cyberpunk.',
    preco: 139.9,
    categoria: 'livro',
    tipo_entrega: 'fisico',
    estoque: 11,
    imagem_url: null,
  },
  {
    nome: 'Entendendo Redes e Protocolos na Prática',
    descricao: 'Livro técnico direto ao ponto sobre TCP/IP, HTTP, DNS, TLS e arquitetura web.',
    preco: 84.9,
    categoria: 'livro',
    tipo_entrega: 'fisico',
    estoque: 19,
    imagem_url: null,
  },
  {
    nome: 'História dos Videogames e Cultura Arcade',
    descricao: 'Edição ilustrada narrando os consoles, estúdios e marcos que moldaram os jogos eletrônicos.',
    preco: 114.9,
    categoria: 'livro',
    tipo_entrega: 'fisico',
    estoque: 15,
    imagem_url: null,
  },
  {
    nome: 'Guia de Design de Jogos e Narrativa Interativa',
    descricao: 'Aborda balanceamento, level design, economia de jogo e progressão do jogador.',
    preco: 99.9,
    categoria: 'livro',
    tipo_entrega: 'fisico',
    estoque: 13,
    imagem_url: null,
  },

  // 6. ACTION FIGURE (6 itens)
  {
    nome: 'Action Figure Samurai Cyber 18cm',
    descricao: 'Escultura colecionável em PVC com articulações, katana removível e base de exposição.',
    preco: 279.9,
    categoria: 'action_figure',
    tipo_entrega: 'fisico',
    estoque: 10,
    imagem_url: null,
  },
  {
    nome: 'Action Figure Cavaleiro Arcano 20cm',
    descricao: 'Figura detalhada com acabamento de pintura, escudo e base temática para estante.',
    preco: 319.0,
    categoria: 'action_figure',
    tipo_entrega: 'fisico',
    estoque: 7,
    imagem_url: null,
  },
  {
    nome: 'Miniatura Chibi Guardião Estelar 11cm',
    descricao: 'Colecionável estilizado em vinil resistente com caixa com janela para exibição.',
    preco: 119.9,
    categoria: 'action_figure',
    tipo_entrega: 'fisico',
    estoque: 16,
    imagem_url: null,
  },
  {
    nome: 'Action Figure Mecha Valkyrie MK-IV 22cm',
    descricao: 'Figura articulada inspirada em robôs de combate com acessórios de propulsão.',
    preco: 359.9,
    categoria: 'action_figure',
    tipo_entrega: 'fisico',
    estoque: 6,
    imagem_url: null,
  },
  {
    nome: 'Estatueta Caçador das Sombras 19cm',
    descricao: 'Peça estática de coleção com riqueza de detalhes na armadura e base iluminável.',
    preco: 299.0,
    categoria: 'action_figure',
    tipo_entrega: 'fisico',
    estoque: 8,
    imagem_url: null,
  },
  {
    nome: 'Action Figure Piloto Interestelar 17cm',
    descricao: 'Colecionável em PVC com capacete removível, visor translúcido e base de apoio.',
    preco: 249.9,
    categoria: 'action_figure',
    tipo_entrega: 'fisico',
    estoque: 11,
    imagem_url: null,
  },
];

async function main() {
  console.log('Iniciando seed do PixelVault...');

  // Garante usuário admin e cliente padrão sem duplicar
  const adminEmail = 'admin@pixelvault.com';
  const clienteEmail = 'cliente@pixelvault.com';

  await prisma.usuario.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      nome: 'Administrador PixelVault',
      email: adminEmail,
      senha_hash: '$2a$10$8K1p/a0dL1LXMIgoEDFrwO.2O6z5X8Y1x5Z8Y1x5Z8Y1x5Z8Y1x5a',
      cpf: '00000000000',
      cep: '01001000',
      endereco: 'Praça da Sé',
      numero: '100',
      bairro: 'Sé',
      cidade: 'São Paulo',
      estado: 'SP',
      tipo: 'admin',
      ativo: true,
    },
  });

  await prisma.usuario.upsert({
    where: { email: clienteEmail },
    update: {},
    create: {
      nome: 'Jogador Teste',
      email: clienteEmail,
      senha_hash: '$2a$10$8K1p/a0dL1LXMIgoEDFrwO.2O6z5X8Y1x5Z8Y1x5Z8Y1x5Z8Y1x5a',
      cpf: '11111111111',
      cep: '88010000',
      endereco: 'Rua Felipe Schmidt',
      numero: '250',
      bairro: 'Centro',
      cidade: 'Florianópolis',
      estado: 'SC',
      tipo: 'cliente',
      ativo: true,
    },
  });

  // Insere ou atualiza os 36 produtos geek/tech
  for (const prod of PRODUTOS_SEED) {
    const existente = await prisma.produto.findFirst({
      where: { nome: prod.nome },
    });

    if (existente) {
      await prisma.produto.update({
        where: { id: existente.id },
        data: {
          descricao: prod.descricao,
          preco: prod.preco,
          categoria: prod.categoria as any,
          tipo_entrega: prod.tipo_entrega as any,
          estoque: prod.estoque,
        },
      });
    } else {
      await prisma.produto.create({
        data: prod as any,
      });
    }
  }

  console.log(`Seed concluído com sucesso! Total de produtos no catálogo base: ${PRODUTOS_SEED.length}.`);
}

main()
  .catch((e) => {
    console.error('Erro ao rodar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });