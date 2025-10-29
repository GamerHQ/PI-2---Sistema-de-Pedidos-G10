import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import {LayoutDashboard, DollarSign, ShoppingCart, Users, PlusCircle, Package } from 'lucide-react';
import { LoadingSpinner, StatCard } from '../components/ui';
import { useTheme } from '../context/ThemeContext'; // <-- IMPORTE O HOOK DO TEMA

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
  const { theme } = useTheme(); // <-- USE O HOOK PARA OBTER O TEMA ATUAL

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/dashboard`);
        setStats(response.data);
      } catch (err) {
        setError('Não foi possível carregar os dados do dashboard.');
        console.error("Erro ao buscar dados do dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner message="Carregando dados do dashboard..." />;
  if (error) return <div className="text-red-500 text-center">{error}</div>;
  if (!stats) return null; 

  // Processa os dados do gráfico para traduzir os meses
  const dadosGraficoTraduzidos = stats.vendasUltimos6Meses.map(dado => ({
    ...dado,
    month: mesesPtBr[dado.month] || dado.month
  }));

  // Define cores dinâmicas para o gráfico com base no tema
  const axisColor = theme === 'dark' ? '#94a3b8' : '#6B7280'; // slate-400 ou gray-500
  const tooltipBackgroundColor = theme === 'dark' ? '#1e293b' : '#ffffff'; // slate-800 ou white
  const tooltipBorderColor = theme === 'dark' ? '#334155' : '#e5e7eb'; // slate-700 ou gray-200

  return (
    <div>
      {/* Título principal com classe dark: */}
      <h1 className="w-full text-3xl font-bold mb-6 flex items-center">
        <LayoutDashboard className="mr-3" /> Dashboard de Análise
      </h1>
      
      {/* A grade de StatCards agora funcionará corretamente */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total de Vendas (Mês)" 
          value={`R$ ${(Number(stats.totalVendasMes) || 0).toFixed(2).replace('.', ',')}`} 
          icon={<DollarSign className="h-5 w-5" />} 
          description="Apenas pedidos 'Entregue'" 
        />
        <StatCard 
          title="Novos Pedidos" 
          value={stats.novosPedidos} 
          icon={<PlusCircle className="h-5 w-5" />} 
          description="Pedidos com status pendente" 
        />
        <StatCard 
          title="Produtos em Estoque" 
          value={`${stats.produtosEmEstoque} un.`} 
          icon={<Package className="h-5 w-5" />} 
          description="Soma de todas as unidades" 
        />
        <StatCard 
          title="Valor Previsto (Mês)" 
          value={`R$ ${(Number(stats.totalVendasMesPrevisto) || 0).toFixed(2).replace('.', ',')}`}
          icon={<ShoppingCart className="h-5 w-5" />}
          description="Todos os pedidos do mês" 
        />
      </div>

      {/* Card do gráfico com classes dark: */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-slate-200 mb-4">Vendas nos Últimos 6 Meses</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dadosGraficoTraduzidos}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e5e7eb'} vertical={false} />
            {/* Eixos com cores dinâmicas */}
            <XAxis dataKey="month" tick={{ fill: axisColor }} axisLine={{ stroke: axisColor }} tickLine={false} />
            <YAxis tick={{ fill: axisColor }} axisLine={{ stroke: axisColor }} tickLine={false} tickFormatter={(value) => `R$${value/1000}k`} />
            {/* Tooltip com cores dinâmicas */}
            <Tooltip 
              cursor={{ fill: theme === 'dark' ? 'rgba(100, 116, 139, 0.1)' : '#f3f4f6' }} 
              contentStyle={{ 
                backgroundColor: tooltipBackgroundColor, 
                borderColor: tooltipBorderColor,
                borderRadius: '0.5rem'
              }}
              labelStyle={{ color: axisColor }}
              formatter={(value) => [`R$ ${(Number(value) || 0).toFixed(2).replace('.', ',')}`, "Vendas"]} 
            />
            {/* Legenda com cor dinâmica */}
            <Legend wrapperStyle={{ color: axisColor }} />
            <Bar dataKey="vendas" fill="#3b82f6" name="Vendas" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;