import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Users, Package, User, Settings, LogOut } from 'lucide-react';
import './style.css';

const NavItem = ({ to, icon: Icon, children }) => {
  return (
    <li>
      <NavLink
        to={to}
        end
        className={({ isActive }) => `
          flex flex-col items-center p-3 rounded-lg transition-all duration-200
          hover:bg-gray-700 group
          ${isActive ? 'bg-gray-700 text-white' : 'text-gray-300'}
        `}
      >
        <Icon className="w-5 h-5 transition duration-200 group-hover:text-white" />
        <span className="mt-1 text-xs font-medium">{children}</span>
      </NavLink>
    </li>
  );
};

const Layout = () => {
  const [isUserMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const userMenuRef = useRef(null);

  // Fechar menu do usuário ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* NAVBAR NO TOPO */}
      <nav className="top-navbar bg-blue-600">
        <div className="flex items-center justify-between px-4 py-2">
          {/* Logo à esquerda */}
          <div className="flex items-center">
            <NavLink to="/" className="flex items-center">
              <span className="text-xl font-semibold text-white">
                G10 Plásticos
              </span>
            </NavLink>
          </div>

          {/* Menu de Navegação Centralizado */}
          <div className="flex-1 text-white flex justify-center">
            <ul className="flex items-center space-x-1">
              <NavItem to="/" icon={LayoutDashboard}>Dashboard</NavItem>
              <NavItem to="/pedidos" icon={ShoppingCart}>Pedidos</NavItem>
              <NavItem to="/clientes" icon={Users}>Clientes</NavItem>
              <NavItem to="/produtos" icon={Package}>Estoque</NavItem>
            </ul>
          </div>

          {/* Menu do Usuário à direita */}
          <div className="flex items-center">
            <div className="relative" ref={userMenuRef}>
              <button 
                type="button" 
                onClick={() => setUserMenuOpen(!isUserMenuOpen)} 
                className="flex items-center p-2 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
              </button>
              
              {/* Dropdown do Usuário */}
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 z-50 w-48 text-base list-none bg-gray-700 divide-y divide-gray-600 rounded-lg shadow-lg border border-gray-600">
                  <div className="px-4 py-3 border-b border-gray-600">
                    <p className="text-sm font-medium text-white">Seu Nome</p>
                    <p className="text-xs text-gray-400 truncate">seu.email@g10.com</p>
                  </div>
                  <ul className="py-1">
                    <li>
                      <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-600 hover:text-white">
                        <Settings className="w-4 h-4 mr-2" />
                        Configurações
                      </a>
                    </li>
                    <li>
                      <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-600 hover:text-white">
                        <LogOut className="w-4 h-4 mr-2" />
                        Sair
                      </a>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* CONTEÚDO PRINCIPAL */}
      <div className="flex-1 p-4 bg-gray-50">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;