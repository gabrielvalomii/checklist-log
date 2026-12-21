# Arquitetura

Mesmo padrão do `api-binder` e do `api-ccd`: **use cases** com a regra de negócio,
**repositórios por interface** (implementação real em SQL Server e outra em
memória para os testes) e um **container** que liga tudo num lugar só.

## Fluxo de uma requisição

```
route (HTTP) → use case (regra) → repository (interface) → mssql/ ou in-memory/
```

| Camada                  | Pode                                                        | Não pode                                  |
| ----------------------- | ----------------------------------------------------------- | ----------------------------------------- |
| `modules/<m>/routes`    | validar entrada (Zod), chamar o use case, montar a resposta | acessar o banco, conter regra de negócio  |
| `modules/<m>/use-cases` | aplicar regras, lançar erros de `_errors/`                  | conhecer Fastify/HTTP ou importar o banco |
| `repositories/mssql`    | consultar o banco (Drizzle)                                 | conter regra de negócio                   |

- **Use cases não importam o banco:** recebem as interfaces de
  `repositories/` no construtor. Por isso os testes trocam o SQL Server por
  `repositories/in-memory/` sem mudar nada no use case.
- **`container.ts` é o único lugar** que escolhe as implementações
  (`createContainer`) e monta os use cases (`createUseCases`, usado também
  pelos testes).
- **`app.ts` recebe tudo por parâmetro** (`buildApp({ container, session, ... })`):
  não lê `env` nem abre o banco. O `server.ts` é quem lê o `env`, conecta e
  chama o `buildApp`. Os testes de rota chamam o mesmo `buildApp` com dados em
  memória.
- **Cada rota recebe o que usa** por opção do plugin (o use case e o
  `requireAuth`), nunca importa o container.

## Erros

Cada erro de negócio é uma classe em `src/_errors/<módulo>-errors/`, herdando
de `AppError` (com `statusCode` e `code`). O handler global
(`shared/http/error-handler.ts`) converte em HTTP, então as rotas não têm
`try/catch`. Formato de toda resposta de erro:

```json
{ "error": { "code": "USER_INACTIVE", "message": "...", "details": [] } }
```

`details` só aparece em erro de validação (400).

## Autenticação

- **Sessão:** JWT (`@fastify/jwt`) num cookie `HttpOnly`, `SameSite=Lax` e
  `Secure` em produção. O token guarda **só a matrícula** (`sub`).
- **`requireAuth`** (preHandler) valida o token e **relê os papéis no portal a
  cada request** (`GetAuthenticatedUser`). Tirar o acesso de alguém vale na
  próxima request, sem esperar a sessão vencer. Ele responde "quem é você"
  (401); "pode fazer isso" (403) fica em cada use case, com `request.user`.
- **Acesso:** qualquer pessoa com login válido da empresa entra como `USER`.
  `ADMIN` vem de `portal.App` + `portal.AppUserRole` (`app_id = PORTAL_APP_ID`).
  A matrícula vai só com dígitos e sem zeros à esquerda (`"0123"` → `"123"`),
  o formato do `core.[User]` e do `identity_key` do portal.
- **Login (igual ao binder):** dois métodos, um use case (`Authenticate`) com um
  `AuthProvider` cada (`src/providers/auth`): `POST /auth/login/myhd`
  (matrícula + PIN, `MyhdAuthProvider`) e `POST /auth/login/ad` (conta de rede,
  `ActiveDirectoryAuthProvider`, dois binds no LDAP; sem `LDAP_*` responde 503).
  Os dois chegam à mesma pessoa pela matrícula. No **primeiro** login a pessoa
  é gravada no `core.[User]` (só insere; linha existente nunca muda) e
  `core.[User].Active = 0` bloqueia o login (403 `USER_INACTIVE`).
- **Login de teste:** com `AUTH_DEV_MODE=true` o MyHD é trocado por um falso
  (`providers/auth/dev/fake-myhd.ts`): qualquer matrícula entra com
  `AUTH_DEV_PASSWORD`, e **nada** é gravado no `core.[User]` (o nome falso
  ficaria lá para sempre). Proibido em produção.
- **Defesas:** rate limit no login, checagem de `Origin` nas escritas
  (`shared/http/require-allowed-origin.ts`), logs sem cookie/authorization.

## Banco (SQL Server)

- Drizzle com SQL Server só existe na linha **1.0 RC**: a versão está fixada
  (`1.0.0-rc.5`). Leia o changelog antes de atualizar.
- **Três schemas:**

  | Schema        | O que tem                                                                        | No código             | O CheckList                         |
  | ------------- | -------------------------------------------------------------------------------- | --------------------- | ----------------------------------- |
  | `[core]`      | cadastro único de todas as aplicações: `Country`, `Plant`, `WorkCenter`, `User`  | `db/core-schema.ts`   | só lê; insere em `User` no 1º login |
  | `[portal]`    | acesso (`App`, `AppUserRole`) e ligação app ↔ core (`AppPlant`, `AppWorkCenter`) | `db/portal-schema.ts` | só lê                               |
  | `[checklist]` | tabelas próprias do CheckList                                                    | `db/schema/index.ts`  | lê e escreve                        |

- O CheckList só enxerga as plantas e os work centers **ligados a ele** no portal
  (`AppId = PORTAL_APP_ID`), e ativos no `core` e na ligação: os repositórios
  fazem `core.X JOIN portal.AppX`.
- Tabelas do `[checklist]` criadas à mão (ver README), com os mesmos nomes do
  `core`: tabelas e colunas em `PascalCase` (`checklist.Item`, `Id`, `PlantId`,
  `Active`, `CreatedAt`), id `int identity`. Elas apontam para o `core` por FK,
  importando a tabela de `db/core-schema.ts`.
- `core` e `portal` **nunca** entram em `db/schema/index.ts`: o drizzle-kit
  trataria as tabelas como nossas e geraria SQL para criá-las ou alterá-las.
- Sem `RETURNING`: use `.output()` no insert/update/delete.
- Paginação com `OFFSET/FETCH` exige `ORDER BY`.
- O banco é remoto (~260 ms por consulta a partir da máquina de dev): o que
  manda no tempo é o número de consultas **em sequência**. Consultas
  independentes vão juntas com `Promise.all`.

## Criando uma funcionalidade nova

Exemplo: listar setores de uma planta.

1. **Tabela:** `db/schema/index.ts` (+ `relations.ts`), `npm run db:generate`,
   SQL revisado e executado no banco.
2. **Repositório:** interface em `repositories/sectors-repository.ts`,
   `repositories/mssql/mssql-sectors-repository.ts` e
   `repositories/in-memory/in-memory-sectors-repository.ts`.
3. **Erros:** um arquivo por erro em `_errors/sectors-errors/`.
4. **Use case + teste:** `modules/sectors/use-cases/get-sectors.ts` e
   `get-sectors.spec.ts` (com o repositório in-memory).
5. **Rota:** `modules/sectors/schemas.ts` e
   `modules/sectors/routes/get-sectors.ts`.
6. **Ligar:** o repositório e o use case em `container.ts`, a rota em
   `app.ts`.
7. `npm run typecheck`, `npm run lint` e `npm test`.
