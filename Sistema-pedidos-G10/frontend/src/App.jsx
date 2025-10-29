import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; // Importe o hook de autenticação

// Importe suas páginas
import Layout from './Layout';
import Dashboard from './pages/Dashboard';
import Pedidos from './pages/Pedidos';
import Clientes from './pages/Clientes';
import Produtos from './pages/Produtos';
import Login from './pages/Login';
import Register from './pages/Register';

// Componente "Segurança": Verifica se o usuário está logado
const PrivateRoute = ({ children }) => {
    const { user } = useAuth();
    // Se não há usuário logado, redireciona para a página de login
    return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota 1: A página de login é pública */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rota 2: A estrutura principal da aplicação é PRIVADA */}
        <Route 
            path="/" 
            element={
                <PrivateRoute>
                    <Layout />
                </PrivateRoute>
            }
        >
          {/* Essas rotas só são acessíveis se o usuário passar pela PrivateRoute acima */}
          <Route index element={<Dashboard />} /> 
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="produtos" element={<Produtos />} />
        </Route>
        
        {/* Rota para qualquer outro caminho não encontrado */}
        <Route path="*" element={<h1>404 - Página Não Encontrada</h1>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;