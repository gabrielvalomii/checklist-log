# API CheckList

API do sistema **CheckList**. O front é um app Next em
`../front-checklist`; esta API atende só a ele por enquanto.

A base foi copiada da `api-ccd` (branch `feature/ccd-painel`) em 16/12/2026: mesma arquitetura, login, sessão,
banco, tratamento de erros, docs e testes. Os módulos de negócio do CCD
(cartões, níveis, transições, setores, responsáveis de planta) **não** vieram.

## O que é o CheckList

Regras de negócio ainda não definidas. Quando forem, documentar em
`docs/regras-de-negocio.md` e consultar esse arquivo antes de modelar tabelas.

## Decisões herdadas da api-ccd

- **Três schemas no banco compartilhado** (SQL Server):
  - `[core]`: cadastro único de todas as aplicações (`core.Country`,
    `core.Plant`, `core.WorkCenter`, `core.[User]`). Só leitura
    (`db/core-schema.ts`). **Exceção:** o login **insere** a pessoa em
    `core.[User]` no primeiro acesso e nunca altera uma linha existente.
  - `[portal]`: acesso e ligação app ↔ core. `portal.AppUserRole` diz quem é
    ADMIN; `portal.AppPlant`/`portal.AppWorkCenter` dizem quais plantas e
    work centers o CheckList usa (`AppId = PORTAL_APP_ID`). Só leitura
    (`db/portal-schema.ts`, nunca em `db/schema/index.ts`).
  - `[checklist]`: tabelas próprias, em `db/schema/index.ts` (ainda vazio).
- **Autenticação (módulo `auth`):** pessoa identificada pela **matrícula**
  (só dígitos, sem zeros à esquerda). Dois logins, um use case
  (`Authenticate`) com um `AuthProvider` cada: `POST /auth/login/myhd`
  (matrícula + PIN) e `POST /auth/login/ad` (LDAP; sem configuração responde
  503). Qualquer login válido entra como `USER`; `ADMIN` vem do portal.
  `core.[User].Active = 0` bloqueia o login. Sessão = JWT em cookie
  `HttpOnly` (`checklist_session`); o `requireAuth` relê os papéis no portal
  com cache de `AUTH_ROLES_CACHE_SECONDS`.
- **Login de teste:** `AUTH_DEV_MODE=true` troca o MyHD por um falso
  (qualquer matrícula + `AUTH_DEV_PASSWORD`, nada gravado em `core.[User]`).
  A API não sobe com isso em `NODE_ENV=production`.
- "Linha" no negócio = **work center** no código e no banco.
- Nomes no banco: tabelas e colunas em **PascalCase**, id `int identity`. No
  TypeScript as chaves ficam em camelCase com o nome da coluna explícito
  (`active: bit('Active')`).
- Testes com Vitest nos use cases (repositórios in-memory) e nas rotas
  (`createTestApp` em `src/test`). Todo use case novo ganha seu `.spec.ts`.
- Banco local para desenvolvimento e testes: SQL Server em Docker
  (`docker-compose.yml`, só o banco por enquanto). Nele dá para criar e
  apagar tabelas; a regra de não escrever no banco vale para o da empresa.
  `.env.local` (lido antes do `.env`) aponta a API para ele.
  `npm run db:local:up` sobe o container; `npm run db:local:reset` apaga e
  recria o banco `CheckList` (cópia mínima de core/portal em
  `db-local/01-core-portal.sql`, tabelas do `schema/index.ts` geradas na hora,
  dados em `db-local/03-seed.sql`: 1001 ADMIN, 1002 USER).

## Ainda em aberto (não assumir, perguntar)

- Regras de negócio do CheckList e suas tabelas.
- `PORTAL_APP_ID` real do CheckList no `portal.App` (padrão `checklist`, a
  confirmar) e as plantas/work centers ligados a ele.
- Banco e login que a API vai usar, e quem roda os scripts SQL.

## Como trabalhamos

- **Quem administra o banco executa o código de criação das tabelas.** Eu
  ajudo a desenhar o modelo e gero o SQL para revisão. Nunca rodar
  migration, DDL ou escrita contra o banco por conta própria.
- Não usar `drizzle-kit push` nem `migrate`: o banco é compartilhado. Só
  `npm run db:generate` (gera o SQL sem conectar).
- Preferir explicar o motivo de uma decisão de arquitetura, não só aplicar.
- Responder em português.

## Stack

Node 24+, Fastify 5, Drizzle ORM **1.0 RC** (fixado em `1.0.0-rc.5`, a versão
estável não tem SQL Server), `mssql`, zod 4 com `fastify-type-provider-zod`,
`@fastify/jwt`, Swagger + Scalar em `/docs`, Vitest, Biome, ESM (imports
relativos com `.js`), **npm**.

Particularidades do Drizzle com SQL Server:
- Os nomes das colunas vão explícitos (`bit('Active')`).
- Tabelas que não são nossas (`core`, `portal`) ficam em `db/core-schema.ts` e
  `db/portal-schema.ts`, **nunca** em `db/schema/index.ts`.
- Sem `RETURNING`: use `.output()`.
- `OFFSET/FETCH` exige `ORDER BY`.

## Arquitetura

Detalhes e passo a passo de uma funcionalidade nova em
[docs/architecture.md](docs/architecture.md).

- `modules/<m>/routes` (só HTTP) → `modules/<m>/use-cases` (regra) →
  interfaces em `repositories/` → `repositories/mssql/` (real) ou
  `repositories/in-memory/` (testes).
- Use case sempre, mesmo para uma consulta simples: é onde a permissão e o
  teste ficam.
- `container.ts` é o único ponto que liga repositórios e use cases; o
  `app.ts` recebe tudo por parâmetro e passa a cada rota só o que ela usa.
- Um erro de negócio por arquivo em `src/_errors/<módulo>-errors/`, herdando
  de `AppError`; o handler global responde `{ error: { code, message } }`.
- Toda rota declara schema zod de entrada e saída (alimenta o `/docs`).
- Consultas independentes vão juntas com `Promise.all` (banco remoto,
  ~260 ms por consulta).

## Ambiente de desenvolvimento (máquina corporativa)

- PowerShell bloqueia scripts `.ps1`: use `node node_modules/<pkg>/bin/...` ou
  `npx.cmd`.
- Executáveis nativos (`biome.exe`, `esbuild.exe`) podem sumir do
  `node_modules` (provável antivírus). Se `npm run dev` ou o Biome falharem
  com `ENOENT`, é isso.
