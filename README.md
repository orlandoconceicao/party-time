# Party Time

Aplicação web para organizar festas e eventos, com cadastro de serviços e gerenciamento completo das festas.

## Sobre o projeto

O Party Time permite manter um catálogo de serviços e montar festas selecionando os serviços que farão parte de cada evento. A aplicação acompanha o ciclo de gerenciamento: criação, consulta, edição e exclusão de serviços e festas.

## Funcionalidades

- Consultar o catálogo de serviços disponível no banco de dados.
- Criar festas associadas aos serviços escolhidos.
- Listar todas as festas e visualizar os detalhes de uma festa.
- Editar e excluir festas existentes.
- Navegar entre as páginas da aplicação.

## Tecnologias

- JavaScript
- React e React Router no frontend.
- Node.js no backend.
- SQLite para persistir festas, serviços e seus relacionamentos.

## Como funciona

1. Cadastre os serviços disponíveis para os eventos.
2. Crie uma festa e selecione os serviços desejados.
3. Consulte a lista ou os detalhes da festa e atualize ou remova os registros quando necessário.

O projeto cobre operações CRUD (criar, consultar, atualizar e excluir) para serviços e festas, incluindo a associação entre festas e serviços.

## Desenvolvimento local

O projeto está preparado com React, TypeScript e Vite no frontend e Express com SQLite no backend.

1. Em `backend`, instale as dependências com `npm install` e inicie a API com `npm run dev`.
2. Em `frontend`, instale as dependências com `npm install` e inicie o Vite com `npm run dev`.
3. A API fica disponível em `http://localhost:3000`; `GET /health` verifica a conexão com o SQLite.
4. O Vite fica disponível em `http://localhost:5173`. Configure `VITE_API_URL` usando `frontend/.env` com base em `frontend/.env.example`.

O arquivo do banco é criado em `backend/database/party_time.db` por padrão. O backend usa `backend/.env`; não versione arquivos `.env`.

## API de festas

As rotas abaixo usam o prefixo `/api`:

- `GET /api/services`: lista os serviços existentes no banco, incluindo nome, descrição e preço.
- `GET /api/parties`: lista festas e os IDs dos serviços associados.
- `POST /api/parties`: cria uma festa com título, organizador, descrição, orçamento e IDs existentes em `services`; imagem é opcional.
- `GET /api/parties/:id`: consulta uma festa pelo ID.
- `PUT /api/parties/:id`: atualiza título, organizador, descrição, orçamento, imagem e a lista de IDs em `services`.
- `DELETE /api/parties/:id`: exclui a festa e seus relacionamentos; retorna `204` quando concluído.

IDs de serviços inválidos retornam `400`, registros inexistentes retornam `404`; criação e atualização da festa e dos relacionamentos com serviços são realizadas na mesma transação SQLite.

## Autor

**Orlando Conceição Vilhalba de Almeida**

Desenvolvedor Backend em formação, com foco em Python, Django, Django REST Framework, PostgreSQL, APIs REST e Docker, utilizando React como tecnologia complementar para integração das aplicações.

GitHub: https://github.com/orlandoconceicao

LinkedIn: https://www.linkedin.com/in/orlando-concei%C3%A7%C3%A3o-582234315

Portfólio: https://orlandoconceicao.github.io/
