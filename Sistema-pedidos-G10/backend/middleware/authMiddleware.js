const jwt = require('jsonwebtoken');
const db = require('../db');

exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Pega o token do header (Bearer TOKEN_AQUI)
            token = req.headers.authorization.split(' ')[1];

            // Verifica e decodifica o token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Pega o usuário do banco de dados pelo ID do token e anexa ao request
            const [users] = await db.query('SELECT id, nome, email FROM usuarios WHERE id = ?', [decoded.id]);
            req.user = users[0];

            next(); // Passa para a próxima etapa (a rota protegida)
        } catch (error) {
            res.status(401).json({ message: 'Não autorizado, token falhou.' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Não autorizado, nenhum token fornecido.' });
    }
};