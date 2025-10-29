import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios'; // Usaremos axios para todas as chamadas
import { LoadingSpinner } from '../components/ui';
import { ShoppingCart, Search } from 'lucide-react';


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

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
                    axios.get(`${API_BASE_URL}/clientes`),
                    axios.get(`${API_BASE_URL}/produtos`)
                ]);
                
                const clientesFormatados = clientesRes.data.map(cliente => ({
                    id: cliente.id,
                    nome_completo: cliente.nome // Mapeia 'nome' para 'nome_completo'
                }));
               
                setClientes(clientesFormatados);
                setProdutos(produtosRes.data);

            } catch (err) {
                setError('Não foi possível carregar dados de apoio (clientes/produtos).');
                console.error(err);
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
                
                // MODIFICADO: Usando axios.get
                const response = await axios.get(url.toString());
                
                // MODIFICADO: Com axios, os dados estão em response.data
                setPedidos(response.data || []);

            } catch (err) {
                setError('Falha ao carregar os pedidos do servidor.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        const timerId = setTimeout(() => fetchPedidos(), 500);
        return () => clearTimeout(timerId);
    }, [termoBusca]);

    // Calcula o valor unitário
    const valorUnitario = useMemo(() => {
        if (!novoPedido.produto_id) return 0;
        const produtoSelecionado = produtos.find(p => p.id === parseInt(novoPedido.produto_id));
        return produtoSelecionado ? produtoSelecionado.preco : 0;
    }, [novoPedido.produto_id, produtos]);
    
    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification({ message: '', type: '' }), 4000);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNovoPedido(prevState => ({ ...prevState, [name]: value }));
    };

    // Função para ENVIAR o novo pedido para a API
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!novoPedido.cliente_id || !novoPedido.produto_id || novoPedido.quantidade < 1) {
            showNotification('Os campos Cliente, Produto e Quantidade são obrigatórios.', 'error');
            return;
        }
        try {
            // MODIFICADO: Usando axios.post
            const response = await axios.post(`${API_BASE_URL}/pedidos`, {
                cliente_id: parseInt(novoPedido.cliente_id),
                itens: [{
                    produto_id: parseInt(novoPedido.produto_id),
                    quantidade: parseInt(novoPedido.quantidade)
                }],
                data_entrega: novoPedido.data_entrega || null,
                forma_pagamento: novoPedido.forma_pagamento || null
            });

            showNotification(response.data.message || 'Pedido adicionado com sucesso!', 'success');
            setNovoPedido(initialStateNovoPedido);
            setTermoBusca('');
        } catch (err) {
            showNotification(`Erro: ${err.response?.data?.message || 'Não foi possível salvar o pedido.'}`, 'error');
        }
    };

    // Função para ATUALIZAR o status de um pedido
    const handleStatusChange = async (pedidoId, novoStatus) => {
        const pedidosAnteriores = [...pedidos];
        setPedidos(pedidos.map(p => p.id === pedidoId ? { ...p, status: novoStatus } : p));
        try {
            // MODIFICADO: Usando axios.patch
            const response = await axios.patch(`${API_BASE_URL}/pedidos/${pedidoId}`, { status: novoStatus });
            showNotification(response.data.message, 'success');
        } catch (err) {
            showNotification(`Erro: ${err.response?.data?.message || 'Não foi possível atualizar o status.'}`, 'error');
            setPedidos(pedidosAnteriores);
        }
    };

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
            <h1 className="txt-custom text-3xl font-bold mb-6 flex items-center">
                <ShoppingCart className=" mr-3" /> Pedidos Comerciais
            </h1>

            {notification.message && (
                <div className={`p-4 mb-4 rounded-md text-sm ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {notification.message}
                </div>
            )}

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 mb-8">
                <h2 className="text-xl font-semibold mb-4">Criar Novo Pedido</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
                   <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Cliente</label>
                        <div className="relative">
                            <select 
                                name="cliente_id" 
                                value={novoPedido.cliente_id} 
                                onChange={(e) => {handleInputChange(e);
                                }} 
                                className="select-custom"
                            >
                                <option value="">Selecione um cliente</option>
                                {clientes.map(c => (
                                    <option key={c.id} value={c.id}> 
                                        {c.nome_completo} 
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                </svg>
                            </div>
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Produto</label>
                        <select 
                            name="produto_id" 
                            value={novoPedido.produto_id} 
                            onChange={handleInputChange} 
                            className="select-custom"
                        >
                            <option value="">Selecione um produto</option>
                            {produtos.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.nome}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div><label className="block text-sm font-medium mb-1">Valor Unit.</label><div className="select-custom">R$ {Number(valorUnitario).toFixed(2).replace('.', ',')}</div></div>
                    <div><label className="block text-sm font-medium mb-1">Quantidade</label><input type="number" name="quantidade" value={novoPedido.quantidade} onChange={handleInputChange} min="1" className="select-custom" /></div>
                    <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Data de Entrega</label><input type="date" name="data_entrega" value={novoPedido.data_entrega} onChange={handleInputChange} className="select-custom" /></div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Forma de Pagamento</label>
                        <select 
                            name="forma_pagamento" 
                            value={novoPedido.forma_pagamento} 
                            onChange={handleInputChange} 
                            className="select-custom"
                        >
                            <option value="">Selecione</option>
                            <option value="Pix">Pix</option>
                            <option value="Boleto">Boleto</option>
                            <option value="Cartão de Crédito">Cartão de Crédito</option>
                            <option value="Dinheiro">Dinheiro</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition md:col-span-3">Adicionar Pedido</button>
                </form>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-gray-200 dark:border-slate-700">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700"><div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3"><Search className="h-5 w-5 text-gray-400" /></span><input type="search" value={termoBusca} onChange={(e) => setTermoBusca(e.target.value)} placeholder="Buscar por ID, cliente, produto ou data..." className="w-full pl-10 p-2 border rounded-md bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white" /></div></div>
                <div className="table-container ">
                    {loading ? <LoadingSpinner message="Buscando pedidos..." /> : (
                        <table className="table-responsive min-w-full divide-y ">
                            <thead className="table-header">
                                <tr>
                                    <th className="table-header-cell uppercase">ID</th>
                                    <th className="table-header-cell uppercase">Cliente</th>
                                    <th className="table-header-cell uppercase">Produtos e Qtd.</th>
                                    <th className="table-header-cell uppercase">Data Pedido</th>
                                    <th className="table-header-cell uppercase">Data Entrega</th>
                                    <th className="table-header-cell uppercase">Status</th>
                                    <th className="table-header-cell uppercase">Forma Pagto.</th>
                                    <th className="table-header-cell uppercase">Total</th>
                                </tr>
                            </thead>
                            <tbody className="table-body">
                                {pedidos.length > 0 ? pedidos.map((pedido) => (
                                    <tr key={pedido.id} className="table-row">
                                        <td className="table-cell">#{pedido.id}</td>
                                        <td className="table-cell">{pedido.cliente_nome}</td>
                                        <td className="table-cell">{pedido.produtos}</td>
                                        <td className="table-cell">{pedido.data_pedido}</td>
                                        <td className="table-cell">{pedido.data_entrega || '---'}</td>
                                        <td className="table-cell"><select value={pedido.status} onChange={(e) => handleStatusChange(pedido.id, e.target.value)} className={`p-1.5 text-xs font-semibold rounded-full border-2 bg-transparent ${getStatusClass(pedido.status)}`}><option value="Pendente">Pendente</option><option value="Processando">Processando</option><option value="Entregue">Entregue</option><option value="Cancelado">Cancelado</option></select></td>
                                        <td className="table-cell">{pedido.forma_pagamento || '---'}</td>
                                        <td className="table-cell">R$ {Number(pedido.total_pedido).toFixed(2).replace('.', ',')}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className="table-cell">Nenhum pedido encontrado.</td>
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