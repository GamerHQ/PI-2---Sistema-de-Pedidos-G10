const express = require('express');
const router = express.Router();
const produtoController = require('../controllers/produtoController');

// Rota GET para listar todos os produtos
// URL: GET http://localhost:3001/api/produtos
router.get('/', produtoController.getAllProdutos);

// NOVA ROTA POST para criar um produto
router.post('/', produtoController.createProduto);

// Rota PUT para atualizar um produto específico pelo ID
// URL: PUT http://localhost:3001/api/produtos/123
router.put('/:id', produtoController.updateProduto);

module.exports = router;