# Online Shop

Sistema de loja online com frontend React + Vite e backend Spring Boot. O projeto inclui autenticacao, RBAC, CRUDs administrativos, persistencia relacional com Hibernate, dashboard com graficos, internacionalizacao automatica e documentacao de API.

## Para que serve

O Online Shop simula uma loja virtual com area publica para clientes e area administrativa para gerenciamento do sistema. A versao atual evoluiu uma loja online feita anteriormente em Topicos Especiais de Programacao para um sistema mais completo, com login, cadastro, perfis de acesso, backend proprio, banco de dados e relatorios administrativos.

## Tecnologias

- Frontend: React, Vite, React Router, Redux Toolkit, Ant Design, Recharts, Vitest.
- Backend: Java, Spring Boot, Spring Data JPA, Hibernate, H2 Database, Bean Validation, Swagger/OpenAPI.
- Persistencia: banco relacional H2 em arquivo local usando Hibernate ORM.

## Como Rodar

Frontend:

```bash
npm install
npm run dev
```

Aplicacao: http://127.0.0.1:3000

Backend:

```bash
cd backend
.\mvnw.cmd spring-boot:run
```

API: http://127.0.0.1:8080/api

Swagger/OpenAPI: http://127.0.0.1:8080/swagger-ui.html

Console H2: http://127.0.0.1:8080/h2-console

JDBC URL: `jdbc:h2:file:./data/online-shop`

## Credenciais

- ADMIN: `admin@onlineshop.com` / `Admin@123`
- CLIENTE: `cliente@onlineshop.com` / `Cliente@123`

## Funcionalidades Implementadas

- Tela exclusiva de login com e-mail, senha e link de recuperacao.
- Tela de cadastro com nome completo, e-mail, telefone, senha e confirmacao de senha.
- Validacao de cadastro e bloqueio de e-mail duplicado.
- Autenticacao com token JWT e senhas criptografadas com BCrypt no backend.
- Controle de acesso por perfil:
  - ADMIN: dashboard, clientes, produtos, usuarios, relatorios e configuracoes.
  - CLIENTE: loja, produtos e carrinho, sem acesso a paginas administrativas.
- Protecao de rotas privadas no frontend.
- Logout seguro.
- CRUD administrativo de clientes.
- CRUD administrativo de produtos.
- Gerenciamento administrativo de usuarios.
- Dashboard administrativo com cards, graficos e tabelas.
- Relatorios administrativos com graficos usando Recharts.
- Backend REST com Spring Boot, DTOs, services, repositories e controllers.
- Persistencia relacional com Spring Data JPA, Hibernate e H2.
- Internacionalizacao automatica em portugues, ingles e espanhol.
- Documentacao de API com Swagger/OpenAPI e Javadoc.

## Funcionalidades Desejadas / ToDo

- Implementar fluxo real de envio de e-mail para recuperacao de senha.
- Adicionar upload de imagem para produtos, em vez de usar somente URL.
- Criar tela de pedidos do cliente.
- Implementar checkout completo com status de pagamento.
- Adicionar refresh token e expiracao configuravel no backend.
- Expandir testes automatizados de componentes e endpoints.
- Preparar deploy em ambiente externo com banco persistente.

## Documentacao

Gerar Javadoc do backend:

```bash
cd backend
.\mvnw.cmd javadoc:javadoc
```

Saida: `backend/target/site/apidocs/index.html`

## Criterios Atendidos

- MVP: entidades principais `UserAccount`, `Client`, `Product` e `Sale`, com servicos, repositorios e controladores.
- Persistencia: Spring Data JPA + Hibernate + H2 relacional.
- Relatorios/Graficos: dashboard administrativo com cards, graficos e tabelas.
- Internacionalizacao: deteccao automatica de idioma do navegador para PT, EN e ES.
- Docs de API: Javadoc nos principais tipos Java e Swagger/OpenAPI via springdoc.
- Acessibilidade: menus principais possuem botoes semanticos, icones e atalhos `accessKey`.
- Devlog: relatorio PDF em `docs/Relatorio_Devlog_Online_Shop.pdf`.
- Colaboracao em repositorio: nao se aplica, pois o projeto foi desenvolvido individualmente por Vanderlei Junior.
