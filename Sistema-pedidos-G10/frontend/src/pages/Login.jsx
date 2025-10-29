import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Navigate, Link } from 'react-router-dom';


const Login = () => {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [error, setError] = useState('');
    const { login, user } = useAuth();
    const navigate = useNavigate();

    // Se já estiver logado, redireciona para o dashboard
    if (user) {
        return <Navigate to="/" />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, senha);
            navigate('/'); // Redireciona para o dashboard após login
        } catch (err) {
            setError(err.response?.data?.message || 'Erro ao fazer login.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="p-8 bg-white rounded-lg shadow-md w-96">
                <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>
                {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="text-black w-full p-2 border rounded" />
                    </div>
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Senha</label>
                        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required className="w-full p-2 border rounded" />
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-black p-2 rounded hover:bg-indigo-700">
                        Entrar
                    </button>
                    


                </form>
                <p className="text-center text-sm text-gray-600 mt-4">
                    Não tem uma conta?{' '}
                    <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
                        Cadastre-se aqui
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;