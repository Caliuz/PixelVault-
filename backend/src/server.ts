import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';

import usuarioRoutes from './routes/usuarioRoutes';
import produtoRoutes from './routes/produtoRoutes';
import pedidoRoutes from './routes/pedidoRoutes';
import avaliacaoRoutes from './routes/avaliacaoRoutes';
import adminRoutes from './routes/adminRoutes';

const app = express();
const PORT = Number(process.env.PORT) || 3333;

app.use(cors());
app.use(express.json());

// Expõe a pasta de imagens enviadas (produtos e avaliações)
app.use('/uploads', express.static(path.resolve('uploads')));

// Rota simples de verificação
app.get('/status', (_req, res) => {
  res.json({ status: 'online', sistema: 'PixelVault API' });
});

// Rotas da aplicação
app.use('/usuarios', usuarioRoutes);
app.use('/produtos', produtoRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/avaliacoes', avaliacaoRoutes);
app.use('/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Servidor PixelVault rodando em http://localhost:${PORT}`);
});