# Task API

API REST de tarefas com cadastro, login (JWT) e CRUD por usuário.

**Stack:** Node.js, Express, SQLite (`node:sqlite`), JWT e bcrypt.

## Como rodar

Requer Node.js 22.13 ou superior.

```bash
npm install
cp .env.example .env   # troque o JWT_SECRET
node --env-file=.env src/server.js
```

## Rotas

| Método | Rota | Descrição | Token |
|---|---|---|---|
| POST | `/auth/register` | Cria usuário (`email`, `password`) | Não |
| POST | `/auth/login` | Retorna o token | Não |
| GET | `/tasks` | Lista tarefas | Sim |
| POST | `/tasks` | Cria tarefa (`title`) | Sim |
| PATCH | `/tasks/:id` | Atualiza `title` e/ou `done` | Sim |
| DELETE | `/tasks/:id` | Remove tarefa | Sim |

Envie o token no cabeçalho `Authorization: Bearer <token>`.

## Testes

```bash
npm test
```
