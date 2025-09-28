const db = require('../db');

exports.getAllClientes = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, nome_completo as nome FROM clientes ORDER BY nome_completo');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar clientes', error: error.message });
    }
};

exports.createCliente = async (req, res) => {
    const { nome_completo, cnpj_cpf, endereco, email } = req.body;

    if (!nome_completo || !cnpj_cpf || !email) {
        return res.status(400).json({ message: 'Nome, CNPJ/CPF e Email são obrigatórios.' });
    }

    try {
        const query = 'INSERT INTO clientes (nome_completo, cnpj_cpf, endereco, email) VALUES (?, ?, ?, ?)';
        const [result] = await db.execute(query, [nome_completo, cnpj_cpf, endereco, email]);
        res.status(201).json({ id: result.insertId, message: 'Cliente cadastrado com sucesso!' });
    } catch (error) {
         if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'CNPJ/CPF ou Email já cadastrado.' });
        }
        res.status(500).json({ message: 'Erro ao cadastrar cliente', error: error.message });
    }
};