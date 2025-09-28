const db = require('../db');

exports.getDashboardStats = async (req, res) => {
    try {
        const connection = await db.getConnection();

        // Total de Vendas (Mês Atual) - MODIFICADO
        const [vendasMes] = await connection.query(
            "SELECT SUM(total_pedido) as total FROM pedidos WHERE status = 'Entregue' AND MONTH(data_pedido) = MONTH(CURDATE()) AND YEAR(data_pedido) = YEAR(CURDATE())"
        );

         // Total de Vendas (Mês Atual) - MODIFICADO
        const [vendasMesPrevisto] = await connection.query(
            "SELECT SUM(total_pedido) as total FROM pedidos WHERE MONTH(data_pedido) = MONTH(CURDATE()) AND YEAR(data_pedido) = YEAR(CURDATE())"
        );

        // Novos Pedidos (Status Pendente) 
        const [novosPedidos] = await connection.query(
            "SELECT COUNT(*) as count FROM pedidos WHERE status = 'Pendente'"
        );

        // Produtos em Estoque -
        const [estoque] = await connection.query(
            "SELECT SUM(quantidade_estoque) as total FROM produtos"
        );

        // Vendas nos últimos 6 meses - MODIFICADO
        const [vendas6Meses] = await connection.query(`
            SELECT 
                DATE_FORMAT(data_pedido, '%b') as month, 
                SUM(total_pedido) as vendas 
            FROM pedidos 
            WHERE status = 'Entregue' AND data_pedido >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH) 
            GROUP BY YEAR(data_pedido), MONTH(data_pedido) 
            ORDER BY YEAR(data_pedido), MONTH(data_pedido);
        `);

        connection.release();

        res.json({
            totalVendasMes: vendasMes[0].total || 0,
            totalVendasMesPrevisto: vendasMesPrevisto[0].total || 0,
            novosPedidos: novosPedidos[0].count || 0,
            produtosEmEstoque: estoque[0].total || 0,
            vendasUltimos6Meses: vendas6Meses
        });

    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar dados do dashboard', error: error.message });
    }
};