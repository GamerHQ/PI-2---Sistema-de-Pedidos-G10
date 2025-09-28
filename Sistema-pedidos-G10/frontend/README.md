# Sistema de Gerenciamento de Pedidos - G10 Plásticos

Este é um painel de controle (dashboard) completo para o gerenciamento de pedidos comerciais, clientes e estoque de produtos. A aplicação foi construída com React para o frontend e Node.js com MySQL para o backend.

## ✨ Funcionalidades

- **Dashboard Analítico:** Visualização rápida de métricas importantes como total de vendas, novos pedidos e contagem de estoque.
- **Gráficos de Vendas:** Gráfico de barras mostrando o histórico de vendas (apenas de pedidos entregues) dos últimos 6 meses.
- **Gerenciamento de Pedidos:**
    - Listagem completa de todos os pedidos.
    - Criação de novos pedidos associados a clientes e produtos.
    - Alteração de status do pedido (Pendente, Processando, Entregue, Cancelado) diretamente na lista.
- **Gerenciamento de Clientes:**
    - Formulário para cadastro de novos clientes.
- **Gerenciamento de Estoque:**
    - Listagem de todos os produtos.
    - Cadastro de novos produtos.
    - Edição de preço e quantidade em estoque diretamente na tabela.
    - Função de "Reabastecimento Rápido".
- **Interface Responsiva:** Layout moderno e adaptável para desktop e dispositivos móveis, com tema claro/escuro.

## ⚙️ Tecnologias Utilizadas

- **Backend:**
    - Node.js
    - Express.js
    - MySQL (`mysql2`)
    - Dotenv
    - CORS

- **Frontend:**
    - React (com Vite)
    - Tailwind CSS
    - React Router DOM
    - Lucide React (para ícones)

## 🚀 Guia de Instalação e Configuração

Siga estes passos para configurar e rodar o projeto em seu ambiente de desenvolvimento.

### Pré-requisitos

Antes de começar, certifique-se de que você tem os seguintes softwares instalados:
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- npm (geralmente instalado com o Node.js)
- Um servidor de banco de dados MySQL em execução (ex: XAMPP, WAMP, Docker, etc.)

---

### Passo 1: Configuração do Banco de Dados

1.  **Crie o Banco de Dados:** Conecte-se ao seu servidor MySQL e execute o seguinte comando para criar o banco de dados:
    ```sql
    CREATE DATABASE `aplicacao-de-pedidos-comerciais-g10-plasticos` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    ```

2.  **Crie as Tabelas:** Use o banco de dados recém-criado e execute o script SQL abaixo para criar todas as tabelas necessárias:
    ```sql
    USE `aplicacao-de-pedidos-comerciais-g10-plasticos`;

    CREATE TABLE `clientes` (
      `id` INT PRIMARY KEY AUTO_INCREMENT,
      `nome_completo` VARCHAR(255) NOT NULL,
      `cnpj_cpf` VARCHAR(18) NOT NULL UNIQUE,
      `endereco` VARCHAR(255),
      `email` VARCHAR(255) NOT NULL UNIQUE,
      `data_cadastro` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE `produtos` (
      `id` INT PRIMARY KEY AUTO_INCREMENT,
      `nome` VARCHAR(255) NOT NULL UNIQUE,
      `preco` DECIMAL(10, 2) NOT NULL,
      `quantidade_estoque` INT NOT NULL DEFAULT 0
    );

    CREATE TABLE `pedidos` (
      `id` INT PRIMARY KEY AUTO_INCREMENT,
      `cliente_id` INT NOT NULL,
      `data_pedido` DATE NOT NULL,
      `data_entrega` DATE NULL,
      `status` ENUM('Pendente', 'Processando', 'Entregue', 'Cancelado') NOT NULL DEFAULT 'Pendente',
      `total_pedido` DECIMAL(10, 2) NOT NULL,
      `forma_pagamento` ENUM('Pix', 'Boleto', 'Cartão de Crédito', 'Dinheiro') NULL
      FOREIGN KEY (`cliente_id`) REFERENCES `clientes`(`id`)
    );

    CREATE TABLE `pedido_itens` (
      `id` INT PRIMARY KEY AUTO_INCREMENT,
      `pedido_id` INT NOT NULL,
      `produto_id` INT NOT NULL,
      `quantidade` INT NOT NULL,
      `preco_unitario` DECIMAL(10, 2) NOT NULL,
      FOREIGN KEY (`pedido_id`) REFERENCES `pedidos`(`id`) ON DELETE CASCADE,
      FOREIGN KEY (`produto_id`) REFERENCES `produtos`(`id`)
    );
    ```

---

### Passo 2: Configuração do Backend (Servidor)

1.  **Navegue até a pasta do backend** no seu terminal:
    ```bash
    cd backend
    ```

2. **Inicie um novo package.json** no seu terminal:
    ```bash
    npm init -y
    ```

3. **Instalar dependências do Servidor** no seu terminal:
    ```bash
    npm install express mysql2 cors dotenv
    ```

4.  **Instale as dependências:**
    ```bash
    npm install
    ```

5.  **Configure as Variáveis de Ambiente:** Crie um arquivo chamado `.env` dentro da pasta `backend`. Copie e cole o conteúdo abaixo nele, ajustando os valores do seu banco de dados.
    ```env
    # Configuração do Banco de Dados
    DB_HOST='localhost'
    DB_USER='root'
    DB_PASSWORD=''
    DB_NAME='aplicacao-de-pedidos-comerciais-g10-plasticos'

    # Porta da API
    API_PORT=3001
    ```

---

### Passo 3: Configuração do Frontend (Aplicação React)

1.  **Navegue até a pasta do frontend** em um **novo terminal**:
    ```bash
    cd frontend
    ```

2.  **Instale as dependências de Produção:**
    ```bash
    npm install react react-dom react-router-dom lucide-react recharts
    ```

3.  **Instale as dependências de Desenvolvimento:**
    ```bash
    npm install -D vite @vitejs/plugin-react tailwindcss postcss autoprefixer
    ```

4.  **Configure as Variáveis de Ambiente:** Crie um arquivo chamado `.env` dentro da pasta `frontend`. Copie e cole o conteúdo abaixo.
    ```env
    VITE_API_BASE_URL=http://localhost:3001/api
    ```

---

### Passo 4: Executando a Aplicação

Você precisará de **dois terminais abertos** para rodar o projeto completo.

1.  **No terminal do Backend:**
    - Verifique se você está na pasta `backend`.
    - Inicie o servidor:
    ```bash
    node server.js
    ```
    - Você deverá ver a mensagem: `Servidor backend rodando na porta 3001`

2.  **No terminal do Frontend:**
    - Verifique se você está na pasta `frontend`.
    - Inicie a aplicação React:
    ```bash
    npm run dev
    ```
    - O Vite iniciará o servidor de desenvolvimento. Abra o seu navegador e acesse o endereço fornecido (geralmente `http://localhost:5173`).

Agora a aplicação completa deve estar funcionando no seu navegador!