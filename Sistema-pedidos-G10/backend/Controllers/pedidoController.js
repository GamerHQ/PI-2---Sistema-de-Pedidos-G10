const db = require('../db');

// MODIFICADO: Busca os novos campos
exports.getAllPedidos = async (req, res) => {
    const termoBusca = req.query.q || '';
    try {
        let query = `
            SELECT 
                p.id, 
                -- Formata a data do pedido para o padrão brasileiro
                DATE_FORMAT(p.data_pedido, '%d/%m/%Y') as data_pedido,
                -- Formata a data de entrega, e retorna NULL se ela não existir
                IF(p.data_entrega, DATE_FORMAT(p.data_entrega, '%d/%m/%Y'), NULL) as data_entrega,
                p.status, 
                p.total_pedido,
                p.forma_pagamento,
                c.nome_completo as cliente_nome,
                GROUP_CONCAT(CONCAT(pr.nome, ' (', pi.quantidade, ')') SEPARATOR ', ') as produtos
            FROM pedidos p
            JOIN clientes c ON p.cliente_id = c.id
            JOIN pedido_itens pi ON p.id = pi.pedido_id
            JOIN produtos pr ON pi.produto_id = pr.id
        `;
        const params = [];
        if (termoBusca) {
            // A busca na data agora pode ser feita no formato 'YYYY-MM-DD'
            query += ` WHERE p.id = ? OR c.nome_completo LIKE ? OR p.data_pedido LIKE ? `;
            params.push(termoBusca, `%${termoBusca}%`, `%${termoBusca}%`);
        }
        query += ` GROUP BY p.id ORDER BY p.id DESC; `;
        const [pedidos] = await db.query(query, params);
        res.json(pedidos);
    } catch (error) {
        console.error("Erro ao buscar pedidos:", error);
        res.status(500).json({ message: 'Erro ao buscar pedidos', error: error.message });
    }
};

exports.getAllProdutos = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, nome FROM produtos WHERE quantidade_estoque > 0 ORDER BY nome');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar produtos', error: error.message });
    }
};

exports.createPedido = async (req, res) => {
    // Pega os novos campos do corpo da requisição
    const { cliente_id, itens, data_entrega, forma_pagamento } = req.body;
    let connection;

    if (!cliente_id || !itens || !Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ message: "Dados do pedido inválidos." });
    }

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Lógica para verificar estoque e calcular total
        const produtoIds = itens.map(item => item.produto_id);
        const [produtosDoBanco] = await connection.query('SELECT id, preco, quantidade_estoque FROM produtos WHERE id IN (?)', [produtoIds]);
        
        if (produtosDoBanco.length !== produtoIds.length) {
            throw new Error('Um ou mais produtos não foram encontrados.');
        }

        let totalPedido = 0;
        for (const item of itens) {
            const produtoDb = produtosDoBanco.find(p => p.id === item.produto_id);
            if (item.quantidade > produtoDb.quantidade_estoque) {
                throw new Error(`Estoque insuficiente para o produto ID ${item.produto_id}.`);
            }
            item.preco_unitario = produtoDb.preco;
            totalPedido += item.quantidade * item.preco_unitario;
        }

        // Query de inserção CORRIGIDA
        const sqlInsertPedido = `
            INSERT INTO pedidos 
            (cliente_id, data_pedido, data_entrega, status, total_pedido, forma_pagamento) 
            VALUES (?, CURDATE(), ?, ?, ?, ?)
        `;
        const paramsInsertPedido = [
            cliente_id, 
            data_entrega || null,
            'Pendente', 
            totalPedido, 
            forma_pagamento || null
        ];

        const [pedidoResult] = await connection.execute(sqlInsertPedido, paramsInsertPedido);
        const novoPedidoId = pedidoResult.insertId;

        // Lógica para inserir itens e atualizar estoque
        for (const item of itens) {
            await connection.execute('INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)', [novoPedidoId, item.produto_id, item.quantidade, item.preco_unitario]);
            await connection.execute('UPDATE produtos SET quantidade_estoque = quantidade_estoque - ? WHERE id = ?', [item.quantidade, item.produto_id]);
        }
        
        await connection.commit();
        res.status(201).json({ message: 'Pedido criado com sucesso!', pedidoId: novoPedidoId });

    } catch (error) {
        if (connection) await connection.rollback();
        // ESTA MENSAGEM DE ERRO APARECERÁ NO SEU TERMINAL DO BACKEND
        console.error("Erro ao criar pedido:", error); 
        res.status(500).json({ message: 'Erro ao criar pedido', error: error.message });
    } finally {
        if (connection) connection.release();
    }
};

exports.updateStatusPedido = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const statusValidos = ['Pendente', 'Processando', 'Entregue', 'Cancelado'];
    if (!status || !statusValidos.includes(status)) {
        return res.status(400).json({ message: 'Status fornecido é inválido.' });
    }

    try {
        const query = 'UPDATE pedidos SET status = ? WHERE id = ?';
        const [result] = await db.execute(query, [status, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pedido não encontrado.' });
        }

        res.json({ message: `Status do pedido #${id} atualizado para ${status}.` });
    } catch (error) {
        console.error("Erro ao atualizar status do pedido:", error);
        res.status(500).json({ message: 'Erro no servidor ao atualizar o status.', error: error.message });
    }
};
