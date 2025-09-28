import React, { useState, useEffect } from 'react';
import { LoadingSpinner } from '../components/ui';
import { Package, RefreshCw, Save, PlusCircle } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Estado inicial para o formulário de novo produto, usado para limpar os campos
const initialStateNovoProduto = {
    nome: '',
    preco: '',
    quantidade_estoque: ''
};

const Produtos = () => {
    // Estados para a lista de produtos, carregamento e erros
    const [produtos, setProdutos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Estado para as notificações que aparecem no topo da página
    const [notification, setNotification] = useState({ message: '', type: '' });
    
    // Estado para os campos do formulário de novo produto
    const [novoProduto, setNovoProduto] = useState(initialStateNovoProduto);

    // Função para buscar a lista de produtos da API
    const fetchProdutos = async () => {
        try {
            // Não precisa setar loading para true aqui para evitar piscar a tela ao recarregar
            const response = await fetch(`${API_BASE_URL}/produtos`);
            if (!response.ok) throw new Error('Falha ao carregar produtos do servidor.');
            const data = await response.json();
            // Adiciona campos de 'edição' para controlar os inputs sem alterar o valor original imediatamente
            setProdutos(data.map(p => ({ ...p, editandoPreco: p.preco, editandoEstoque: p.quantidade_estoque })));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false); // Garante que o loading inicial termine
        }
    };

    // Executa a busca de produtos quando o componente é montado
    useEffect(() => {
        fetchProdutos();
    }, []);
    
    // Função para atualizar o estado dos inputs na tabela de edição
    const handleInputChange = (id, field, value) => {
        setProdutos(produtos.map(p => 
            p.id === id ? { ...p, [field]: value } : p
        ));
    };

    // Helper para exibir notificações temporárias
    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification({ message: '', type: '' }), 3000);
    };

    // Função para salvar as alterações de um produto existente
    const handleUpdateProduto = async (id) => {
        const produto = produtos.find(p => p.id === id);
        const { editandoPreco, editandoEstoque } = produto;

        try {
            const response = await fetch(`${API_BASE_URL}/produtos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ preco: editandoPreco, quantidade_estoque: editandoEstoque })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);

            showNotification('Produto atualizado com sucesso!', 'success');
            fetchProdutos(); // Recarrega os dados para garantir consistência
        } catch (err) {
            showNotification(`Erro: ${err.message}`, 'error');
        }
    };

    // Função para o botão de reabastecer, que abre um prompt
    const handleReabastecer = (id, quantidadeAtual) => {
        const quantidadeAdicionar = parseInt(prompt("Quantidade para adicionar ao estoque:", "50"), 10);
        if (!isNaN(quantidadeAdicionar) && quantidadeAdicionar > 0) {
            const novoEstoque = parseInt(quantidadeAtual, 10) + quantidadeAdicionar;
            handleInputChange(id, 'editandoEstoque', novoEstoque);
        }
    };

    // Funções para o formulário de cadastro de novo produto
    const handleNovoProdutoChange = (e) => {
        const { name, value } = e.target;
        setNovoProduto(prevState => ({ ...prevState, [name]: value }));
    };

    const handleNovoProdutoSubmit = async (e) => {
        e.preventDefault();
        if (!novoProduto.nome || !novoProduto.preco || !novoProduto.quantidade_estoque) {
            showNotification('Todos os campos são obrigatórios.', 'error');
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/produtos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...novoProduto,
                    preco: parseFloat(novoProduto.preco),
                    quantidade_estoque: parseInt(novoProduto.quantidade_estoque)
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);

            showNotification('Produto adicionado com sucesso!', 'success');
            setNovoProduto(initialStateNovoProduto);
            fetchProdutos();
        } catch (err) {
            showNotification(`Erro: ${err.message}`, 'error');
        }
    };

    // Renderização condicional para estado de carregamento e erro
    if (loading) return <LoadingSpinner message="Carregando estoque..." />;
    if (error) return <div className="text-center text-red-500 p-4 bg-red-100 rounded-md">{error}</div>;

    return (
        <div>
            <h1 className="w-full text-3xl font-bold text-gray-900 dark:text-slate-100 mb-6 flex items-center">
                <Package className="mr-3" /> Gerenciamento de Estoque
            </h1>
            
            {notification.message && (
                <div className={`p-4 mb-4 rounded-md text-sm ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {notification.message}
                </div>
            )}

            {/* Formulário para Adicionar Novo Produto */}
            <div className="w-full  bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 mb-8">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center">
                    <PlusCircle className="mr-2" /> Adicionar Novo Produto
                </h2>
                <form onSubmit={handleNovoProdutoSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Nome do Produto</label>
                        <input type="text" name="nome" value={novoProduto.nome} onChange={handleNovoProdutoChange} placeholder="Ex: Bobina Plástica" className="w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Preço (R$)</label>
                        <input type="number" name="preco" value={novoProduto.preco} onChange={handleNovoProdutoChange} placeholder="Ex: 25.50" step="0.01" className="w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Qtd. Inicial</label>
                        <input type="number" name="quantidade_estoque" value={novoProduto.quantidade_estoque} onChange={handleNovoProdutoChange} placeholder="Ex: 100" className="w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500" />
                    </div>
                        <button type="submit" className="w-full bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-gray-900 transition duration-300">Adicionar</button>
                </form>
            </div>

            {/* Tabela de Produtos Existentes */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                    <thead className="bg-gray-50 dark:bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Produto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Preço (R$)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Qtd. em Estoque</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 dark:bg-slate-800 dark:divide-slate-700">
                        {produtos.map((produto) => (
                            <tr key={produto.id} className={produto.editandoEstoque < 10 ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800 dark:text-slate-200">{produto.nome}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <input type="number" value={produto.editandoPreco} onChange={(e) => handleInputChange(produto.id, 'editandoPreco', e.target.value)} step="0.01" className="p-1 border rounded-md w-24 bg-gray-50 dark:bg-slate-700 dark:border-slate-600" />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <input type="number" value={produto.editandoEstoque} onChange={(e) => handleInputChange(produto.id, 'editandoEstoque', e.target.value)} className={`p-1 border rounded-md w-24 bg-gray-50 dark:bg-slate-700 dark:border-slate-600 ${produto.editandoEstoque < 10 ? 'border-red-500' : ''}`} />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex items-center">
                                    <button onClick={() => handleReabastecer(produto.id, produto.editandoEstoque)} className="p-2 text-blue-600 hover:text-blue-500" title="Reabastecer Estoque"><RefreshCw size={18} /></button>
                                    <button onClick={() => handleUpdateProduto(produto.id)} className="p-2 text-green-600 hover:text-green-500" title="Salvar Alterações"><Save size={18} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Produtos;