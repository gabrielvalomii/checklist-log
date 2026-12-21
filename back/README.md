# API CheckList

API do **CheckList**: Node 24+, Fastify 5, Drizzle ORM (SQL
Server) e Zod. O front (Next) fica em `../front-checklist`. A base (login,
sessão, banco, erros, docs e testes) veio da `api-ccd` (branch
`feature/ccd-painel`). A organização do código está em
[docs/architecture.md](docs/architecture.md).

## Rodando

```bash
npm install
cp .env.example .env   # preencha DB_*, JWT_SECRET, AUTH_DEV_PASSWORD e LDAP_*
npm run db:check       # confere banco, login e o que o CheckList usa (só SELECT)
npm run dev
```

- Docs interativas (Scalar): http://localhost:3333/docs (com `DOCS_ENABLED=true`)
- Login: `POST /auth/login/myhd { employeeNumber, password }` (matrícula +
  PIN) ou `POST /auth/login/ad { username, password }` (conta de rede). Com
  `AUTH_DEV_MODE=true` o MyHD é falso: qualquer matrícula entra com
  `AUTH_DEV_PASSWORD`, sem gravar no `core.[User]`.
- Liveness: `GET /health` · Readiness (testa o banco): `GET /health/ready`
- Rota de exemplo (logado): `GET /plants`, as plantas ligadas ao CheckList no
  portal.

## Banco de dados

Não há banco local nem Docker: a API usa direto o SQL Server da empresa
compartilhado com outros projetos. Três schemas
importam para o CheckList:

- **`core`**: cadastro único de todas as aplicações (`core.Country`,
  `core.Plant`, `core.WorkCenter`, `core.[User]`). O CheckList só lê (exceto
  o login, que insere a pessoa em `core.[User]` no primeiro acesso).
- **`portal`**: quem é ADMIN (`portal.AppUserRole`) e quais plantas e work
  centers o CheckList usa (`portal.AppPlant`, `portal.AppWorkCenter`), com
  `AppId = PORTAL_APP_ID`. O CheckList só lê.
- **`checklist`**: as tabelas próprias do CheckList (ainda nenhuma).

As tabelas são criadas **à mão**, por script SQL revisado e executado por
quem administra o banco. [src/db/schema/index.ts](src/db/schema/index.ts) é
o espelho das tabelas do `checklist` no Drizzle e precisa bater com o banco
(tabelas e colunas `PascalCase`, como no `core`).

Para uma tabela nova ou alteração:

1. Altere `src/db/schema/index.ts`.
2. `npm run db:generate` gera o SQL em `src/db/migrations/` (não conecta no
   banco).
3. Revise o `migration.sql` gerado e rode no banco da empresa.

**Nunca rode `drizzle-kit push` nem `drizzle-kit migrate` contra esse banco.**

## Scripts

| Script                            | O que faz                               |
| --------------------------------- | --------------------------------------- |
| `npm run dev`                     | servidor com reload (`tsx watch`)       |
| `npm run build` / `npm start`     | compila para `dist/` e roda em produção |
| `npm run typecheck`               | `tsc --noEmit`                          |
| `npm run lint` / `npm run format` | Biome                                   |
| `npm test` / `npm run test:watch` | Vitest                                  |
| `npm run db:check`                | diagnóstico de conexão, só leitura      |
| `npm run db:latency`              | mede a latência até o banco             |
| `npm run db:generate`             | gera o SQL de uma mudança no schema     |

## Estrutura

```
src/
├─ server.ts              # liga o banco, monta o container e sobe o HTTP
├─ app.ts                 # buildApp(): plugins, hooks e registro das rotas
├─ container.ts           # único ponto que liga repositórios aos use cases
├─ _errors/<módulo>-errors/   # um erro de negócio por arquivo (AppError)
├─ db/
│  ├─ index.ts            # pool do SQL Server + drizzle
│  ├─ schema/index.ts     # tabelas do schema [checklist] (espelho do banco)
│  ├─ core-schema.ts      # tabelas do [core], só leitura
│  ├─ portal-schema.ts    # tabelas do [portal] que o CheckList só lê
│  ├─ relations.ts        # relações para db.query.*
│  └─ check-connection.ts # npm run db:check
├─ modules/<módulo>/
│  ├─ routes/ (ou routes.ts)  # só HTTP: valida, chama o use case, responde
│  ├─ use-cases/          # uma classe por regra de negócio (+ .spec.ts)
│  └─ schemas.ts          # contrato HTTP em Zod (alimenta o /docs)
├─ providers/auth/        # MyHD, Active Directory e o MyHD falso de dev
├─ repositories/
│  ├─ <nome>-repository.ts    # interface (o que o use case conhece)
│  ├─ mssql/              # implementação real (Drizzle)
│  └─ in-memory/          # implementação de teste (arrays)
├─ shared/                # env, logger, erros base e HTTP compartilhado
└─ test/create-test-app.ts    # app real com dados em memória, para testes de rota
```
