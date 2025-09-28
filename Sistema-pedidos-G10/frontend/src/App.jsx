import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Importe os componentes que representam cada página
import Layout from './Layout'; // O layout principal que acabamos de criar
import Dashboard from './pages/Dashboard'; // Supondo que você moveu Dashboard para /pages/Dashboard.jsx
import Pedidos from './pages/Pedidos';     // Supondo que você moveu Pedidos para /pages/Pedidos.jsx
import Clientes from './pages/Clientes';   // O novo componente de Clientes
import Produtos from './pages/Produtos';

// Importe seu CSS principal
import './index.css';
import './output.css';



function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Todas as rotas abaixo usarão o componente Layout como base */}
        <Route path="/" element={<Layout />}>
          
          {/* A rota "index" é a página padrão quando a URL for "/" */}
          <Route index element={<Dashboard />} /> 
          
          {/* As outras páginas */}
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="produtos" element={<Produtos />} />
          
          {/* Rota para "página não encontrada" (opcional) */}
          <Route path="*" element={<h1>Página não encontrada</h1>} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
