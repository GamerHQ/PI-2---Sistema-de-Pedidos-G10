require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db'); // Vamos criar este arquivo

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

app.use('/api/clientes', clienteRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/produtos', produtoRoutes);

app.listen(PORT, () => {
  console.log(`Servidor backend rodando na porta ${PORT}`);
});