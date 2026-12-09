# 🐾 S.O.S. Patas

Aplicativo mobile e web para adoção responsável de animais, desenvolvido como trabalho final da disciplina de **Engenharia de Software**.

---

## 📋 Sobre o Projeto

O **S.O.S. Patas** tem como objetivo conectar pessoas interessadas em adotar um animal de estimação a instituições responsáveis, permitindo o cadastro, a consulta e o acompanhamento de pets disponíveis para adoção.

---

## 🛠️ Tecnologias Utilizadas

- **React Native** com **Expo**
- **TypeScript**
- **Firebase** (Authentication e Cloud Firestore)

---

## ⚙️ Pré-requisitos

Antes de executar o projeto, certifique-se de ter as seguintes ferramentas instaladas em sua máquina:

- [Node.js](https://nodejs.org/) (versão LTS recomendada)
- **npm** (gerenciador de pacotes instalado junto com o Node.js)
- [Git](https://git-scm.com/)
- Aplicativo [Expo Go](https://expo.dev/go?sdkVersion=54&platform=android&device=true) instalado no smartphone (Android ou iOS) especificamente na versão 54.0.8

---

## 🚀 Manual de Execução

Siga o passo a passo abaixo para baixar, configurar e rodar a aplicação localmente:

### 1. Clonar o repositório

Abra o terminal e execute o comando:

```bash
git clone [https://github.com/Iaralice/S.O.S.-Patas.git](https://github.com/Iaralice/S.O.S.-Patas.git)
```

### 2. Acessar o diretório do projeto

Abra a pasta do projeto:

```bash
cd S.O.S.-Patas
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Iniciar o servidor de desenvolvimento

Execute o comando abaixo na raiz do projeto:

```bash
npx expo start
```

### 5. Executar o aplicativo

- **No celular:** abra o aplicativo **Expo Go** e leia o QR Code exibido no terminal (o celular e o computador devem estar conectados à mesma rede Wi-Fi).
- **Web:** acesse o navegador em http://localhost , por padrão, usa-se a porta 8081. Caso esta porta esteja indisponível, verifique no terminal a porta que está sendo utilizada.

---

## ✨ Funcionalidades Principais

- Cadastro e autenticação de usuários
- Listagem e visualização de detalhes dos animais disponíveis para adoção
- Cadastro de novos pets para adoção
- Solicitação e acompanhamento de interesse em adoção

---

## 👥 Equipe

- **Clarice Rodrigues**
- **Iaralice Lira**
- **Isabelly Ingrid**

## Testes Unitários — Módulo 2

Este repositório contém a implementação das validações e os **12 testes unitários automatizados** do **Módulo 2** utilizando **Jest** e **TypeScript**.

### Arquivos do Módulo 2

- `utils/adocao-validation.ts`: Funções puras de validação de cadastro de pets, formatação de idade/status, filtros da vitrine de adoção, elegibilidade de candidatura e ordenação de prioridade da fila.
- `__tests__/adocao-validation.test.ts`: Suíte com 12 testes unitários cobrindo casos de sucesso, valores-limite, normalização de texto sem acento, regras de saúde/castração e integridade da fila.

### Passo a passo para executar os testes

1. Clone o repositório e acesse a pasta:

   ```bash
   git clone [https://github.com/isbly/sos-patas-testes-modulo2.git](https://github.com/isbly/sos-patas-testes-modulo2.git)
   cd sos-patas-testes-modulo2
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Execute os testes unitários do Módulo 2:
   ```bash
   npx jest __tests__/adocao-validation.test.ts --verbose
   ```
