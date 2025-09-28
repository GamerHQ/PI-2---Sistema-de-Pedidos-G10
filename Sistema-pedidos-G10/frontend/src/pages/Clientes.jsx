import React, { useState, useEffect } from 'react';
import { PlusCircle } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

{/* Cadastrar Clientes */}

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
            const res = await fetch(`${API_BASE_URL}/clientes`);
            const data = await res.json();
            setClientes(data);
        } catch (err) {
            setError("Falha ao carregar clientes.");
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
            const response = await fetch(`${API_BASE_URL}/clientes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(novoCliente)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Erro ao cadastrar cliente.');
            }
            
            setSuccess(result.message);
            setNovoCliente({ nome_completo: '', cnpj_cpf: '', endereco: '', email: '' });
            fetchClientes(); // Atualiza a lista
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Gestão de Clientes</h1>
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-8">
                <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                    <PlusCircle className="mr-2" /> Cadastrar Novo Cliente
                </h2>
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">{error}</div>}
                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">{success}</div>}
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="nome_completo" value={novoCliente.nome_completo} onChange={handleInputChange} placeholder="Nome Completo" required className="flex w-full p-2 border rounded" />
                    <input type="text" name="cnpj_cpf" value={novoCliente.cnpj_cpf} onChange={handleInputChange} placeholder="CNPJ ou CPF" required className="flex w-full p-2 border rounded" />
                    <input type="email" name="email" value={novoCliente.email} onChange={handleInputChange} placeholder="Email" required className="flex w-full p-2 border rounded" />
                    <input type="text" name="endereco" value={novoCliente.endereco} onChange={handleInputChange} placeholder="Endereço (Opcional)" className="flex w-full p-2 border rounded" />
                    <div className="md:col-span-2">
                        <button type="submit" className="w-full bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-gray-900 transition duration-300">
                            Cadastrar Cliente
                        </button>
                    </div>
                </form>
            </div>
             {/* Listar os clientes cadastrados */}
        </div>
    );
};

export default Clientes; 