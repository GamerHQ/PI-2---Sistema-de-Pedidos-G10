const db = require('../db');

// Função para listar todos os produtos
exports.getAllProdutos = async (req, res) => {
    try {
        const [produtos] = await db.query('SELECT * FROM produtos ORDER BY nome');
        res.json(produtos);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar produtos', error: error.message });
    }
};

// Função para atualizar um produto
exports.updateProduto = async (req, res) => {
    const { id } = req.params;
    const { preco, quantidade_estoque } = req.body;

    // Validação simples dos dados recebidos
    if (preco === undefined || quantidade_estoque === undefined) {
        return res.status(400).json({ message: 'Preço e quantidade em estoque são obrigatórios.' });
    }

    if (isNaN(parseFloat(preco)) || isNaN(parseInt(quantidade_estoque))) {
        return res.status(400).json({ message: 'Valores inválidos para preço ou quantidade.' });
    }

    try {
        const query = 'UPDATE produtos SET preco = ?, quantidade_estoque = ? WHERE id = ?';
        const [result] = await db.execute(query, [preco, quantidade_estoque, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Produto não encontrado.' });
        }

        res.json({ message: 'Produto atualizado com sucesso!' });
    } catch (error) {
        console.error("Erro ao atualizar produto:", error);
        res.status(500).json({ message: 'Erro no servidor ao atualizar o produto.', error: error.message });
    }
};

exports.createProduto = async (req, res) => {
    const { nome, preco, quantidade_estoque } = req.body;

    // Validação dos dados
    if (!nome || preco === undefined || quantidade_estoque === undefined) {
        return res.status(400).json({ message: 'Nome, preço e quantidade são obrigatórios.' });
    }

    try {
        const query = 'INSERT INTO produtos (nome, preco, quantidade_estoque) VALUES (?, ?, ?)';
        const [result] = await db.execute(query, [nome, parseFloat(preco), parseInt(quantidade_estoque)]);

        res.status(201).json({ 
            message: 'Produto adicionado com sucesso!', 
            produtoId: result.insertId 
        });
    } catch (error) {
        // Trata erro de nome de produto duplicado, se houver uma constraint UNIQUE na tabela
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Já existe um produto com este nome.' });
        }
        console.error("Erro ao criar produto:", error);
        res.status(500).json({ message: 'Erro no servidor ao criar o produto.', error: error.message });
    }
};