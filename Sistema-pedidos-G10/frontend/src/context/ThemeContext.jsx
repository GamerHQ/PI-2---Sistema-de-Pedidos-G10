import React, { createContext, useState, useContext, useEffect } from 'react';

// Cria o contexto
const ThemeContext = createContext();

// Hook personalizado para facilitar o uso do contexto
export const useTheme = () => useContext(ThemeContext);

// Provedor do contexto
export const ThemeProvider = ({ children }) => {
    // Função para obter o tema inicial
    const getInitialTheme = () => {
        // 1. Verifica se há um tema salvo no localStorage
        if (typeof window !== 'undefined' && window.localStorage) {
            const storedPrefs = window.localStorage.getItem('theme');
            if (typeof storedPrefs === 'string') {
                return storedPrefs;
            }
        }
        // 2. Se não houver, verifica a preferência do sistema operacional
        const userMedia = window.matchMedia('(prefers-color-scheme: dark)');
        if (userMedia.matches) {
            return 'dark';
        }
        // 3. Se não, o padrão é 'light'
        return 'light';
    };

    const [theme, setTheme] = useState(getInitialTheme);

    // Efeito que aplica a classe 'dark' ao HTML e salva a preferência
    useEffect(() => {
        const root = window.document.documentElement;
        
        // Remove a classe antiga e adiciona a nova
        root.classList.remove(theme === 'dark' ? 'light' : 'dark');
        root.classList.add(theme);

        // Salva a preferência do usuário no localStorage
        localStorage.setItem('theme', theme);
    }, [theme]);

    const value = { theme, setTheme };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};