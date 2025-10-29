const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Função para gerar um token JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1d', // Token expira em 1 dia
    });
};

// @desc    Registrar um novo usuário
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ message: 'Por favor, preencha todos os campos.' });
    }

    try {
        // Verifica se o usuário já existe
        const [userExists] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (userExists.length > 0) {
            return res.status(409).json({ message: 'Usuário com este email já existe.' });
        }

        // Criptografa a senha
        const salt = await bcrypt.genSalt(10);
        const senhaHash = await bcrypt.hash(senha, salt);

        // Insere o novo usuário no banco
        await db.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [nome, email, senhaHash]);

        res.status(201).json({
            message: 'Usuário registrado com sucesso! Aguarde a aprovação de um administrador.'
        });

    } catch (error) {
        res.status(500).json({ message: 'Erro no servidor ao registrar usuário.', error: error.message });
    }
};

// @desc    Autenticar (Login) um usuário
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
    const { email, senha } = req.body;

    try {
        const [users] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        const user = users[0];

        // Verifica se o usuário existe e se a senha corresponde
        if (user && (await bcrypt.compare(senha, user.senha))) {
            if (!user.aprovado) {
                return res.status(403).json({ message: 'Sua conta ainda não foi aprovada por um administrador.' });
            }
            const token = generateToken(user.id);
            res.json({
                id: user.id,
                nome: user.nome,
                email: user.email,
                token
            });
        } else {
            res.status(401).json({ message: 'Email ou senha inválidos.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Erro no servidor ao fazer login.', error: error.message });
    }
};