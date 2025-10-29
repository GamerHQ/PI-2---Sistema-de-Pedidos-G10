import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        if (senha.length < 6) {
            setError('A senha deve ter no mínimo 6 caracteres.');
            return;
        }
        try {
            const response = await register(nome, email, senha);
            setSuccessMessage(response.message); // Exibe a mensagem "Aguarde aprovação..."
            
            // Opcional: redireciona para o login após alguns segundos
            setTimeout(() => {
                navigate('/login');
            }, 3000);

        } catch (err) {
            setError(err.response?.data?.message || 'Erro ao registrar.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="p-8 bg-white rounded-lg shadow-md w-96">
                <h1 className="text-2xl font-bold mb-6 text-center">Criar Conta</h1>
                
                {error && <p className="bg-red-100 text-red-700 p-3 rounded text-center mb-4">{error}</p>}
                {successMessage && <p className="bg-green-100 text-green-700 p-3 rounded text-center mb-4">{successMessage}</p>}
                
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Nome Completo</label>
                        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required className="w-full p-2 border rounded" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full p-2 border rounded" />
                    </div>
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Senha</label>
                        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required className="w-full p-2 border rounded" />
                    </div>
                    <button type="submit" disabled={!!successMessage} className="w-full bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 disabled:bg-indigo-400">
                        Cadastrar
                    </button>
                </form>
                <p className="text-center text-sm text-gray-600 mt-4">
                    Já tem uma conta?{' '}
                    <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                        Faça login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;