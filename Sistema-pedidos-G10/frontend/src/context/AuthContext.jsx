import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
        // Tenta buscar o usuário se um token existir no localStorage
        const fetchUser = async () => {
            if (token) {
                // Configura o Axios para sempre enviar o token
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                // Aqui você pode criar uma rota GET /api/auth/me para buscar dados do usuário
                // Por enquanto, vamos decodificar o token (de forma simples)
                try {
                    const savedUser = JSON.parse(localStorage.getItem('user'));
                    if (savedUser) setUser(savedUser);
                } catch (e) {
                    console.error("Failed to parse user from localStorage");
                }
            }
            setLoading(false);
        };
        fetchUser();
    }, [token]);

    const login = async (email, senha) => {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, senha });
        const { token, ...userData } = response.data;
        setToken(token);
        setUser(userData);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData)); // Salva os dados do usuário
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
    };
    
    const register = async (nome, email, senha) => {
        const response = await axios.post(`${API_BASE_URL}/auth/register`, { nome, email, senha });
        return response.data; // Retorna o objeto { message: "..." } do backend
    };

    const value = { user, token, login, logout, loading, register };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};