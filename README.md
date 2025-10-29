# Sistema de Gerenciamento de Pedidos - G10 Plásticos

Este é um painel de controle (dashboard) completo para o gerenciamento de pedidos comerciais, clientes e estoque de produtos. A aplicação foi construída com React para o frontend e Node.js com MySQL para o backend, incluindo autenticação de usuários.

## ✨ Funcionalidades

- **Autenticação Segura:**
    - Login e Logout de usuários.
    - Registro de novos usuários (requer aprovação manual do administrador no banco de dados).
    - Proteção de rotas com JWT (JSON Web Tokens) - apenas usuários logados podem acessar as funcionalidades.
- **Dashboard Analítico:** Visualização rápida de métricas importantes como total de vendas (apenas pedidos entregues), vendas previstas, novos pedidos e contagem de estoque.
- **Gráficos de Vendas:** Gráfico de barras mostrando o histórico de vendas (apenas pedidos entregues) dos últimos 6 meses.
- **Gerenciamento de Pedidos:**
    - Listagem completa de todos os pedidos.
    - **Busca Rápida:** Filtro por ID do pedido, nome do cliente, nome do produto ou data.
    - Criação de novos pedidos associados a clientes e produtos, incluindo:
        - Exibição do **Valor Unitário** do produto selecionado.
        - Campo para **Data de Entrega**.
        - Campo para **Forma de Pagamento**.
    - Alteração de status do pedido (Pendente, Processando, Entregue, Cancelado) diretamente na lista.
- **Gerenciamento de Clientes:**
    - Formulário para cadastro de novos clientes.
- **Gerenciamento de Estoque:**
    - Listagem de todos os produtos.
    - Cadastro de novos produtos.
    - Edição de preço e quantidade em estoque diretamente na tabela.
    - Função de "Reabastecimento Rápido".
- **Interface Responsiva e Acessível:**
    - Layout moderno e adaptável para desktop e dispositivos móveis.
    - **Seletor de Tema:** Permite alternar entre os modos claro e escuro.
    - Foco em acessibilidade (estilos de foco visíveis, respeito a movimento reduzido).

## ⚙️ Tecnologias Utilizadas

- **Backend:**
    - Node.js
    - Express.js
    - MySQL (`mysql2`)
    - Dotenv (gerenciamento de variáveis de ambiente)
    - CORS (controle de acesso entre domínios)
    - **jsonwebtoken** (geração e verificação de tokens JWT)
    - **bcryptjs** (criptografia de senhas)

- **Frontend:**
    - React (com Vite)
    - Tailwind CSS (estilização)
    - React Router DOM (roteamento)
    - Lucide React (ícones)
    - Recharts (gráficos)
    - **axios** (requisições HTTP)
    - React Context API (gerenciamento de estado global - Autenticação e Tema)

## 🚀 Guia de Instalação e Configuração

Siga estes passos para configurar e rodar o projeto em seu ambiente de desenvolvimento.

### Pré-requisitos

Antes de começar, certifique-se de que você tem os seguintes softwares instalados:
- [Node.js](https://nodejs.org/) (versão 18 ou superior recomendado)
- npm (geralmente instalado com o Node.js)
- Um servidor de banco de dados MySQL em execução (ex: XAMPP, WAMP, Docker, etc.)

---

### Passo 1: Configuração do Banco de Dados

1.  **Crie o Banco de Dados:** Conecte-se ao seu servidor MySQL e execute:
    ```sql
    CREATE DATABASE `aplicacao-de-pedidos-comerciais-g10-plasticos` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    ```

2.  **Crie as Tabelas:** Use o banco de dados recém-criado e execute o script SQL abaixo:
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
      `forma_pagamento` ENUM('Pix', 'Boleto', 'Cartão de Crédito', 'Dinheiro') NULL,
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

    -- Tabela para autenticação
    CREATE TABLE `usuarios` (
      `id` INT PRIMARY KEY AUTO_INCREMENT,
      `nome` VARCHAR(255) NOT NULL,
      `email` VARCHAR(255) NOT NULL UNIQUE,
      `senha` VARCHAR(255) NOT NULL, -- Armazena a senha criptografada
      `aprovado` BOOLEAN NOT NULL DEFAULT FALSE, -- Controle de aprovação
      `data_cadastro` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ```

---

### Passo 2: Configuração do Backend (Servidor)

1.  **Navegue até a pasta `backend`** no seu terminal:
    ```bash
    cd backend
    ```

2.  **(Se o `package.json` foi perdido)** Inicie um novo `package.json`:
    ```bash
    npm init -y
    ```

3.  **Instale as dependências do servidor:**
    ```bash
    npm install express mysql2 cors dotenv jsonwebtoken bcryptjs
    ```
    *(Se o `package.json` já existia e estava correto, você pode rodar apenas `npm install`)*

4.  **Configure as Variáveis de Ambiente:** Crie um arquivo chamado `.env` na pasta `backend`. Copie e cole o conteúdo abaixo, ajustando os valores do seu banco de dados e criando uma chave secreta segura.
    ```env
    # Configuração do Banco de Dados
    DB_HOST='localhost'
    DB_USER='root'
    DB_PASSWORD=''
    DB_NAME='aplicacao-de-pedidos-comerciais-g10-plasticos'

    # Porta da API
    API_PORT=3001

    # Chave secreta para JWT (use uma string longa e aleatória)
    JWT_SECRET='seu-segredo-super-secreto-e-longo-aqui-12345'
    ```

---

### Passo 3: Configuração do Frontend (Aplicação React)

1.  **Navegue até a pasta `frontend`** em um **novo terminal**:
    ```bash
    cd frontend
    ```

2.  **(Se o `package.json` foi perdido)** Inicie um novo `package.json`:
    ```bash
    npm init -y
    ```

3.  **Instale as dependências de Produção:**
    ```bash
    npm install react react-dom react-router-dom lucide-react recharts axios
    ```

4.  **Instale as dependências de Desenvolvimento:**
    ```bash
    npm install -D vite @vitejs/plugin-react tailwindcss postcss autoprefixer
    ```
    *(Se o `package.json` já existia e estava correto, você pode rodar apenas `npm install`)*

5.  **Configure as Variáveis de Ambiente:** Crie um arquivo chamado `.env` na pasta `frontend`. Copie e cole o conteúdo abaixo.
    ```env
    VITE_API_BASE_URL=http://localhost:3001/api
    ```

---

### Passo 4: Executando a Aplicação

Você precisará de **dois terminais abertos** para rodar o projeto completo.

1.  **No terminal do Backend:**
    - Verifique se está na pasta `backend`.
    - Inicie o servidor:
    ```bash
    node server.js
    ```
    (Ou `npm start` se você configurou o script no `package.json`)
    - Confirme a mensagem: `Servidor backend rodando na porta 3001`

2.  **No terminal do Frontend:**
    - Verifique se está na pasta `frontend`.
    - Inicie a aplicação React:
    ```bash
    npm run dev
    ```
    - Abra seu navegador e acesse o endereço fornecido (geralmente `http://localhost:5173`).

---

### ⚠️ Primeiro Login (Administrador)

Como o sistema agora requer aprovação do administrador:(Lembrando que isso é uma sugestão e todas as senhas devem ser alteradas para maior segurança!)

1.  Acesse `http://localhost:5173/register` e crie a sua conta de administrador.
2.  **Acesse o banco de dados diretamente** (ex: usando phpMyAdmin, DBeaver, MySQL Workbench, etc.).
3.  Encontre a tabela `usuarios` e localize o usuário que você acabou de registrar.
4.  **Altere o valor da coluna `aprovado` de `0` (ou `FALSE`) para `1` (ou `TRUE`)**.
5.  Salve a alteração no banco de dados.
6.  Agora você pode ir para `http://localhost:5173/login` e fazer login com as credenciais que você registrou.

Este passo manual só é necessário para o primeiro administrador. Futuramente, você pode criar uma interface de administração para aprovar novos usuários.

---

Agora a aplicação completa, com autenticação e todas as funcionalidades, deve estar funcionando!
