import React, { useState, useEffect } from 'react';
import {Users, PlusCircle } from 'lucide-react';
import axios from 'axios';
import { LoadingSpinner } from '../components/ui';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Clientes = () => {
    const [clientes, setClientes] = useState([]);
    const [novoCliente, setNovoCliente] = useState({
        nome_completo: '',
        cnpj_cpf: '',
        endereco: '',
        email: ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchClientes = async () => {
        try {
            // MODIFICADO: Usando axios.get e acessando response.data
            const response = await axios.get(`${API_BASE_URL}/clientes`);
            setClientes(response.data);
        } catch (err) {
            setError("Falha ao carregar clientes.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClientes();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNovoCliente(prevState => ({ ...prevState, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            // MODIFICADO: Usando axios.post para criar um novo cliente
            // O segundo argumento é o corpo da requisição (os dados do cliente)
            const response = await axios.post(`${API_BASE_URL}/clientes`, novoCliente);
            
            setSuccess(response.data.message || 'Cliente cadastrado com sucesso!');
            setNovoCliente({ nome_completo: '', cnpj_cpf: '', endereco: '', email: '' });
            fetchClientes(); // Atualiza a lista
        } catch (err) {
            // MODIFICADO: Acessa a mensagem de erro específica do backend
            setError(err.response?.data?.message || "Erro ao cadastrar cliente.");
        }
    };

    if (loading) return <LoadingSpinner message="Carregando clientes..." />;

    return (
        <div className="text-gray-900 dark:text-slate-100">
            <h1 className="w-full text-3xl font-bold mb-6 flex items-center">
                <Users className="mr-3" /> Gestão de Clientes
            </h1>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 mb-8">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center">
                    <PlusCircle className="mr-2" /> Cadastrar Novo Cliente
                </h2>
                
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">{error}</div>}
                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">{success}</div>}
                
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="nome_completo" value={novoCliente.nome_completo} onChange={handleInputChange} placeholder="Nome Completo" required className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    <input type="text" name="cnpj_cpf" value={novoCliente.cnpj_cpf} onChange={handleInputChange} placeholder="CNPJ ou CPF" required className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    <input type="email" name="email" value={novoCliente.email} onChange={handleInputChange} placeholder="Email" required className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    <input type="text" name="endereco" value={novoCliente.endereco} onChange={handleInputChange} placeholder="Endereço (Opcional)" className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    <div className="md:col-span-2">
                        <button type="submit" className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition duration-300">
                            Cadastrar Cliente
                        </button>
                    </div>
                </form>
            </div>
             {/* Você pode adicionar a lista de clientes aqui no futuro */}
        </div>
    );
};

export default Clientes;