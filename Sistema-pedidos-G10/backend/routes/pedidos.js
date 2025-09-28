const express = require('express');
const router = express.Router();
const pedidoController = require('../Controllers/pedidoController');

// Rota GET para listar todos os pedidos
router.get('/', pedidoController.getAllPedidos);

// Rota GET para listar os produtos (usado no formulário de novo pedido)
router.get('/produtos', pedidoController.getAllProdutos);

// Rota POST para criar um novo pedido
router.post('/', pedidoController.createPedido);

// Rota PATCH para atualizar o status de um pedido
router.patch('/:id', pedidoController.updateStatusPedido);

module.exports = router;