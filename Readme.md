# PixelVault

Plataforma e-commerce gamer full-stack desenvolvida com **Node.js + Express + Prisma ORM + MySQL** no back-end e **React + Vite + Tailwind CSS** no front-end.

## Estrutura do Projeto

- `backend/`: API REST em Express, autenticação JWT, regras de negócio (pedidos, frete, estoque, chaves digitais, avaliações, logs e relatório PDF) e camada do Prisma ORM.
- `frontend/`: Aplicação web em React com Vite, catálogo, página de produto, sacola/checkout via WhatsApp, área do cliente e painel administrativo.

## Scripts e Estrutura do Banco de Dados

O modelo relacional e os dados iniciais ficam em:
- `backend/prisma/schema.prisma`: Definição das tabelas (`usuarios`, `produtos`, `pedidos`, `itens_pedido`, `avaliacoes`, `logs_sistema`) e enums.
- `backend/prisma/seed.ts`: Script de carga inicial com usuários de teste e produtos de exemplo.
- `database/schema.sql`: Script SQL de referência com a estrutura das tabelas caso queira inspecionar ou executar diretamente no MySQL.

### Como preparar o banco de dados localmente

1. Certifique-se de que o serviço **MySQL** esteja rodando e crie o banco (ex.: `pixelvault_db`).
2. Na pasta `backend/`, copie `.env.example` para `.env` e preencha suas credenciais.
3. Sincronize o schema e gere o Prisma Client:

```bash
cd backend
npx prisma db push
npx prisma generate
```

4. Popule os dados iniciais com o seed:

```bash
npx tsx prisma/seed.ts
```

## Como rodar o projeto localmente

### 1. Back-end

```bash
cd backend
npm install
npm start
```

### 2. Front-end

```bash
cd frontend
npm install
npm run dev
```

## Credenciais iniciais (via seed)

- **Administrador:** `admin@pixelvault.com.br` / `admin123`
- **Cliente:** `lucas@email.com` / `cliente123`
