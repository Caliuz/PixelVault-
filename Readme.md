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


## Banco de Dados

```bash
CREATE DATABASE IF NOT EXISTS pixelvault_db;
USE pixelvault_db;

CREATE TABLE IF NOT EXISTS usuarios (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(120) NOT NULL,
email VARCHAR(160) NOT NULL UNIQUE,
senha VARCHAR(255) NOT NULL,
cpf VARCHAR(20) NOT NULL UNIQUE,
cep VARCHAR(15) NOT NULL,
endereco VARCHAR(200) NOT NULL,
numero VARCHAR(20) NOT NULL,
bairro VARCHAR(100) NOT NULL,
cidade VARCHAR(100) NOT NULL,
estado VARCHAR(2) NOT NULL,
tipo ENUM('cliente', 'admin') DEFAULT 'cliente',
criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS produtos (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(160) NOT NULL,
descricao TEXT,
preco DECIMAL(10, 2) NOT NULL,
categoria ENUM('computador', 'hardware', 'periferico', 'jogo_digital') NOT NULL,
tipo_entrega ENUM('fisico', 'digital') NOT NULL,
estoque INT DEFAULT 0,
imagem_url VARCHAR(255),
ativo BOOLEAN DEFAULT TRUE,
criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedidos (
id INT AUTO_INCREMENT PRIMARY KEY,
usuario_id INT NOT NULL,
valor_total DECIMAL(10, 2) NOT NULL,
valor_frete DECIMAL(10, 2) DEFAULT 0,
forma_pagamento ENUM('pix', 'cartao', 'boleto') NOT NULL,
status ENUM('pendente', 'pago', 'enviado', 'entregue', 'cancelado') DEFAULT 'pendente',
cep_entrega VARCHAR(15),
criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS itens_pedido (
id INT AUTO_INCREMENT PRIMARY KEY,
pedido_id INT NOT NULL,
produto_id INT NOT NULL,
quantidade INT NOT NULL,
preco_unitario DECIMAL(10, 2) NOT NULL,
chave_ativacao VARCHAR(100),
FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

CREATE TABLE IF NOT EXISTS avaliacoes (
id INT AUTO_INCREMENT PRIMARY KEY,
usuario_id INT NOT NULL,
produto_id INT NOT NULL,
nota INT NOT NULL,
comentario TEXT NOT NULL,
foto_url VARCHAR(255),
aprovada BOOLEAN DEFAULT FALSE,
criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

CREATE TABLE IF NOT EXISTS logs_sistema (
id INT AUTO_INCREMENT PRIMARY KEY,
usuario_id INT,
acao VARCHAR(255) NOT NULL,
ip VARCHAR(45),
criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
```