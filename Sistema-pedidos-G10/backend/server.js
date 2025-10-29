require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db'); // Vamos criar este arquivo
const { protect } = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.API_PORT || 3001;

// Middlewares
app.use(cors()); // Permite requisições de origens diferentes (do seu frontend React)
app.use(express.json()); // Permite que o servidor entenda JSON

// Rotas da API
const clienteRoutes = require('./routes/clientes');
const pedidoRoutes = require('./routes/pedidos');
const dashboardRoutes = require('./routes/dashboard');
const produtoRoutes = require('./routes/produtos');
const authRoutes = require('./routes/auth');

// Rotas protegidas - o middleware 'protect' é executado antes de cada uma
app.use('/api/clientes', protect, clienteRoutes);
app.use('/api/pedidos', protect, pedidoRoutes);
app.use('/api/dashboard', protect, dashboardRoutes);
app.use('/api/produtos', protect, produtoRoutes);

app.listen(PORT, () => {
  console.log(`Servidor backend rodando na porta ${PORT}`);
});

// Rota pública de autenticação
app.use('/api/auth', authRoutes);

