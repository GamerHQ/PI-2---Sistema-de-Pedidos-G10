import React, { useState, useEffect, useMemo } from 'react';
import { LoadingSpinner } from '../components/ui';
import { ShoppingCart, Search } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Estado inicial para o formulário, para facilitar a limpeza
const initialStateNovoPedido = {
    cliente_id: '',
    produto_id: '',
    quantidade: 1,
    data_entrega: '',
    forma_pagamento: ''
};

const Pedidos = () => {
    // Estados para os dados
    const [pedidos, setPedidos] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [produtos, setProdutos] = useState([]);
    
    // Estados de controle da UI
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState({ message: '', type: '' });

    // Estado para o formulário
    const [novoPedido, setNovoPedido] = useState(initialStateNovoPedido);
    const [termoBusca, setTermoBusca] = useState('');

    // Efeito para buscar clientes e produtos (apenas uma vez)
    useEffect(() => {
        const fetchDadosDeApoio = async () => {
            try {
                const [clientesRes, produtosRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/clientes`),
                    fetch(`${API_BASE_URL}/produtos`)
                ]);
                if (!clientesRes.ok || !produtosRes.ok) {
                    throw new Error('Não foi possível carregar os dados de apoio (clientes/produtos).');
                }
                const clientesData = await clientesRes.json();
                const produtosData = await produtosRes.json();
                setClientes(clientesData);
                setProdutos(produtosData);
            } catch (err) {
                setError(err.message);
            }
        };
        fetchDadosDeApoio();
    }, []);

    // Efeito para buscar os pedidos com "debounce" na busca
    useEffect(() => {
        const fetchPedidos = async () => {
            setLoading(true);
            try {
                const url = new URL(`${API_BASE_URL}/pedidos`);
                if (termoBusca) {
                    url.searchParams.append('q', termoBusca);
                }
                
                const response = await fetch(url);
                if (!response.ok) throw new Error('Falha ao carregar os pedidos do servidor.');
                
                const data = await response.json();
                setPedidos(data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        const timerId = setTimeout(() => fetchPedidos(), 500);
        return () => clearTimeout(timerId);
    }, [termoBusca]);

    // Helper para calcular valor unitário do produto selecionado
    const calcularValorUnitario = (produtoId, produtos) => {
        if (!produtoId) return 0;
        const produtoSelecionado = produtos.find(p => p.id === produtoId);
        return produtoSelecionado ? produtoSelecionado.preco : 0;
    };

    const valorUnitario = useMemo(() => {
        return calcularValorUnitario(novoPedido.produto_id, produtos);
    }, [novoPedido.produto_id, produtos]);

    // Função para exibir notificações
    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification({ message: '', type: '' }), 3000);
    };

    // Função para controlar os inputs do formulário de novo pedido
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNovoPedido(prevState => ({
            ...prevState,
            [name]: name === 'produto_id' && value !== '' ? parseInt(value) : value
        }));
    };

    // Função para ENVIAR o novo pedido para a API
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!novoPedido.cliente_id || !novoPedido.produto_id || novoPedido.quantidade < 1) {
            showNotification('Os campos Cliente, Produto e Quantidade são obrigatórios.', 'error');
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/pedidos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cliente_id: parseInt(novoPedido.cliente_id),
                    itens: [{
                        produto_id: parseInt(novoPedido.produto_id),
                        quantidade: parseInt(novoPedido.quantidade)
                    }],
                    data_entrega: novoPedido.data_entrega || null,
                    forma_pagamento: novoPedido.forma_pagamento || null
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message|| 'Ocorreu um erro no servidor.');
            
            showNotification('Pedido adicionado com sucesso!', 'success');
            setNovoPedido(initialStateNovoPedido); // Limpa o formulário
            setTermoBusca(''); // Limpa a busca para mostrar o novo pedido
        } catch (err) {
            showNotification(`Erro ao salvar pedido: ${err.message}`, 'error');
        }
    };

    // Função para ATUALIZAR o status de um pedido
    const handleStatusChange = async (pedidoId, novoStatus) => {
        const pedidosAnteriores = [...pedidos];
        setPedidos(pedidos.map(p => p.id === pedidoId ? { ...p, status: novoStatus } : p));
        try {
            const response = await fetch(`${API_BASE_URL}/pedidos/${pedidoId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: novoStatus }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            showNotification(result.message, 'success');
        } catch (err) {
            showNotification(`Erro ao atualizar: ${err.message}`, 'error');
            setPedidos(pedidosAnteriores); // Reverte em caso de erro
        }
    };

    // Função para estilizar o status
    const getStatusClass = (status) => {
        switch (status) {
            case 'Entregue': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 border-green-300';
            case 'Processando': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 border-blue-300';
            case 'Pendente': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 border-yellow-300';
            case 'Cancelado': return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 border-red-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border-gray-300';
        }
    };

    if (error) return <div className="text-center text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>;

    return (
        <div className="text-gray-900 dark:text-slate-100">
            <h1 className="text-3xl font-bold mb-6 flex items-center">
                <ShoppingCart className="mr-3" /> Pedidos Comerciais
            </h1>

            {notification.message && (
                <div className={`p-4 mb-4 rounded-md text-sm ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {notification.message}
                </div>
            )}

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 mb-8">
                <h2 className="text-gray-900 text-xl font-semibold mb-4">Criar Novo Pedido</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                    <div className="text-gray-900 md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Cliente</label>
                        <select 
                            name="cliente_id" 
                            value={novoPedido.cliente_id} 
                            onChange={handleInputChange} 
                            className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        >
                            <option value="">Selecione um cliente</option>
                            {clientes.map(cliente => (
                                <option key={cliente.id} value={cliente.id}>
                                    {cliente.nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Select do Produto */}
                    <div className="text-gray-900 md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Produto</label>
                        <select 
                            name="produto_id" 
                            value={novoPedido.produto_id} 
                            onChange={handleInputChange} 
                            className="w-full p-2 border rounded-md text-gray-900 bg-white  dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        >
                            <option value="">Selecione um produto</option>
                            {produtos.map(produto => (
                                <option key={produto.id} value={produto.id}>
                                    {produto.nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* NOVO CAMPO: Valor Unitário (somente leitura) */}
                    <div>
                        <label className="block text-sm font-medium mb-1">Valor Unit.</label>
                        <div className="w-full p-2 border rounded-md bg-gray-100 dark:bg-slate-600">
                            R$ {Number(valorUnitario).toFixed(2).replace('.', ',')}
                        </div>
                    </div>
                    {/* Input da Quantidade */}
                    <div>
                        <label className="block text-sm font-medium mb-1">Quantidade</label>
                        <input 
                            type="number" 
                            name="quantidade" 
                            value={novoPedido.quantidade} 
                            onChange={handleInputChange} 
                            min="1" 
                            className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" 
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Data de Entrega</label>
                        <input 
                            type="date" 
                            name="data_entrega" 
                            value={novoPedido.data_entrega} 
                            onChange={handleInputChange} 
                            className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" 
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Forma de Pagamento</label>
                        <select 
                            name="forma_pagamento" 
                            value={novoPedido.forma_pagamento} 
                            onChange={handleInputChange} 
                            className="w-full p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        >
                            <option value="">Selecione</option>
                            <option value="Pix">Pix</option>
                            <option value="Boleto">Boleto</option>
                            <option value="Cartão de Crédito">Cartão de Crédito</option>
                            <option value="Dinheiro">Dinheiro</option>
                        </select>
                    </div>

                    <button 
                        type="submit" 
                        className="w-full bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-gray-900 transition duration-300"
                    >
                        Adicionar Pedido
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-gray-200 dark:border-slate-700">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <Search className="h-5 w-5 text-gray-400" />
                        </span>
                        <input 
                            type="search" 
                            value={termoBusca} 
                            onChange={(e) => setTermoBusca(e.target.value)} 
                            placeholder="Buscar por ID, cliente, produto ou data..." 
                            className="w-full pl-10 p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" 
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    {loading ? <LoadingSpinner message="Buscando pedidos..." /> : (
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                            <thead className="bg-gray-50 dark:bg-slate-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Produtos e Qtd.</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data Pedido</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data Entrega</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Forma Pagto.</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200 dark:bg-slate-800 dark:divide-slate-700">
                                {pedidos.length > 0 ? pedidos.map((pedido) => (
                                    <tr key={pedido.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-slate-400">#{pedido.id}</td>
                                        <td className="px-6 py-4 text-sm">{pedido.cliente_nome}</td>
                                        <td className="px-6 py-4 text-sm">{pedido.produtos}</td>
                                        <td className="px-6 py-4 text-sm">{pedido.data_pedido}</td>
                                        <td className="px-6 py-4 text-sm">{pedido.data_entrega || '---'}</td>
                                        <td className="px-6 py-4">
                                            <select 
                                                value={pedido.status} 
                                                onChange={(e) => handleStatusChange(pedido.id, e.target.value)} 
                                                className={`p-1.5 text-xs font-semibold rounded-full border-2 bg-transparent ${getStatusClass(pedido.status)}`}
                                            >
                                                <option value="Pendente">Pendente</option>
                                                <option value="Processando">Processando</option>
                                                <option value="Entregue">Entregue</option>
                                                <option value="Cancelado">Cancelado</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-sm">{pedido.forma_pagamento || '---'}</td>
                                        <td className="px-6 py-4 text-sm font-semibold">R$ {Number(pedido.total_pedido).toFixed(2).replace('.', ',')}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className="text-center py-8 text-gray-500 dark:text-gray-400">
                                            Nenhum pedido encontrado.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Pedidos;