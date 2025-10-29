import React from 'react';
import { Loader } from 'lucide-react';
import '../style.css'
import '../index.css';
import '../output.css';

// Componente de loading reutilizável
export const LoadingSpinner = ({ message = "Carregando..." }) => (
  <div className="flex  items-center justify-center p-8 text-gray-600">
    <Loader className="h-5 w-auto animate-spin mb-2" />
    <p>{message}</p>
  </div>
);

// Componente de card de estatísticas
export const StatCard = ({ title, value, icon, description }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-slate-700 flex flex-col justify-between">
    <div className="flex items-center justify-between mb-4">
      {/* Título do card */}
      <h3 className="text-sm font-medium text-gray-500 dark:text-slate-400">{title}</h3>
      {/* Ícone */}
      <div className="text-gray-400 dark:text-slate-500">
        {icon}
      </div>
    </div>
    <div>
      {/* Valor principal */}
      <p className="text-3xl font-bold text-gray-800 dark:text-slate-100">{value}</p>
      {/* Descrição */}
      <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{description}</p>
    </div>
  </div>
);