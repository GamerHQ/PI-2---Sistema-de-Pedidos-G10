import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, ShoppingCart, Users, PlusCircle, Package } from 'lucide-react';
import { LoadingSpinner, StatCard } from '../components/ui';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const mesesPtBr = {
  'Jan': 'Jan', 'Feb': 'Fev', 'Mar': 'Mar', 'Apr': 'Abr',
  'May': 'Mai', 'Jun': 'Jun', 'Jul': 'Jul', 'Aug': 'Ago',
  'Sep': 'Set', 'Oct': 'Out', 'Nov': 'Nov', 'Dec': 'Dez'
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/dashboard`);
        if (!response.ok) {
          throw new Error('Não foi possível carregar os dados do dashboard.');
        }
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Carregando dados do dashboard..." />;
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }
  
  // Se ainda não tivermos as estatísticas, não renderize nada (ou um loader)
  if (!stats) {
    return null; 
  }

  // Processa os dados do gráfico para traduzir os meses
  const dadosGraficoTraduzidos = stats.vendasUltimos6Meses.map(dado => ({
    ...dado,
    // Usa o objeto de tradução. Se não encontrar, mantém o original.
    month: mesesPtBr[dado.month] || dado.month
  }));

  //console.log("Dados recebidos para o dashboard:", stats);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard de Análise</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total de Vendas (Mês)" 
          value={`R$ ${(Number(stats.totalVendasMes) || 0).toFixed(2).replace('.', ',')}`} 
          icon={<DollarSign className="h-5 w-5 text-gray-400" />} 
          description="Faturamento do mês atual" 
        />
        <StatCard 
          title="Novos Pedidos" 
          value={stats.novosPedidos} 
          icon={<PlusCircle className="h-5 w-5 text-gray-400" />} 
          description="Pedidos com status pendente" 
        />
        <StatCard 
          title="Produtos em Estoque" 
          value={`${stats.produtosEmEstoque} un.`} 
          icon={<Package className="h-5 w-5 text-gray-400" />} 
          description="Soma de todas as unidades" 
        />
        
         <StatCard 
          title="Valor Previsto de Ganhos (Mês)" 
          value={`R$ ${(Number(stats.totalVendasMesPrevisto) || 0).toFixed(2).replace('.', ',')}`}
          icon={<ShoppingCart className="h-5 w-5 text-gray-400" />}
          description="Cálculo Previsto de ganhos no mês" 
        />
        

      </div>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Vendas nos Últimos 6 Meses</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dadosGraficoTraduzidos}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#6B7280' }} />
            <YAxis tickFormatter={(value) => `R$${value/1000}k`} />
            <Tooltip formatter={(value) => [`R$ ${(Number(value) || 0).toFixed(2).replace('.', ',')}`, "Vendas"]} />
            <Legend />
            <Bar dataKey="vendas" fill="#3b82f6" name="Vendas" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;