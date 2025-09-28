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
  <div className="bg-slate-800 p-6 rounded-lg shadow-md border border-slate-700 flex  justify-between">
    {/* Cabeçalho do Card */}
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-slate-400">{title}</h3>
      <div className="text-slate-500">
        {icon}
      </div>
    </div>
    
    {/* Corpo do Card */}
    <div>
      <p className="text-3xl font-bold text-slate-100">{value}</p>
      {description && (
        <p className="text-xs text-slate-400 mt-1">{description}</p>
      )}
    </div>
  </div>
);