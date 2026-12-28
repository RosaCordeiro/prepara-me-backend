# Preparame API

API backend para o sistema Preparame desenvolvida com Node.js, TypeScript e PostgreSQL.

## Banco de dados (PostgreSQL no WSL)

O PostgreSQL roda **localmente no WSL** (sem Docker), em `~/.local/pgsql/data`.

### Setup inicial

```bash
./scripts/setup-wsl-postgres.sh
```

Isso instala os binários, cria o banco `preparame` e atualiza o `.env`.

### Subir o PostgreSQL

```bash
./scripts/start-postgres.sh
```

### Restaurar dump

```bash
./dumps/restore-dump.sh "/caminho/para/backup.sql"
```

Script de criação do banco (reutilizável): `scripts/create-database.sql`

Conexões:
- **WSL / Node local:** `localhost:5432` (Postgres WSL) ou `localhost:5435` (Postgres no Compose)
- **App no Docker Compose:** host `database`, porta `5432` (serviço `database` na rede `preparame`)

## 🚀 Início Rápido

### Pré-requisitos

-   Docker no WSL (usuário no grupo `docker`)
-   Node.js no WSL (para o frontend)

### Como executar

```bash
# Backend + Postgres (Docker)
cd prepara-me-backend
docker compose up --build -d

# Frontend (WSL)
cd ../preparame-platform
npm run dev
```

API: http://localhost:3334 · Frontend: http://localhost:8080

Logs da API: `docker compose logs -f app`

### Anonimato (relatórios RH)

Variável no `.env.exemple` (opcional no `.env`; default **5** no código):

```bash
SURVEY_ANONYMITY_MIN_RESPONDENTS=5
```

Para `COMPANY_ADMIN`, se o filtro tiver ≤ esse número de respondentes com pesquisa respondida:
- a API retorna `insufficientSample: true`
- métricas do filtro vêm como **`Sem informações`** (não usa mais `N/A` / `lessThanFive`)
- respostas qualitativas do filtro vêm vazias

`ADMIN` da plataforma não está sujeito ao limiar neste MVP. Reinicie a API após alterar a env.

Endpoint (inalterado): `GET` reports `/npsSurveyAnswers`.

### Segmento / Subsegmento + Open to Work

Cadastros Admin e classificação opcional da empresa; filtros/colunas no OTW.

**Migration:** `CreateSegmentsAndSubsegments1772500000000` — rodar após pull:

```bash
docker compose exec app npm run typeorm migration:run
```

| Método | Path | Auth |
|--------|------|------|
| GET/POST/DELETE | `/segments`, `/segments/:id` | Autenticado; **POST/DELETE = ADMIN** |
| GET/POST/DELETE | `/subsegments`, `/subsegments/:id` | Autenticado; **POST/DELETE = ADMIN**; GET aceita `?segmentId=` |
| POST/GET | `/companies` | Aceita `segmentId` / `subsegmentId` opcionais no body |
| GET | `/companies/employees/open-to-work` | Autenticado; query opcional `position`, `department`, `city`, `state`, `segmentId`, `subsegmentId`. Resposta com `segmentName`/`subsegmentName`, **sem** dados de empresa |

- Elegíveis: permissão OTW permitir (`true`/nulo), não realocados, **LinkedIn não obrigatório**.
- `COMPANY_ADMIN`: exclui automaticamente a própria empresa.

Sem novas variáveis de ambiente. Sem `@clamed/logger` / `light-node-metrics` neste MVP.

Specs: [`2026-07-22-rh-segmento-subsegmento`](docs/desenvolvimento/especificacoes/2026-07-22-rh-segmento-subsegmento.md) · [`2026-07-21-rh-open-to-work-melhorias`](docs/desenvolvimento/especificacoes/2026-07-21-rh-open-to-work-melhorias.md).

### Funcionário — update sem duplicar mentorias

`POST /companies/:id/employees` (create e update no mesmo endpoint).

No **update** (`id` no body), créditos `userProductsAvailable` (mentorias) só são concedidos de novo se o **plano mudou** (nome resolvido ≠ `employee.plan`). Salvar a ficha reenviando o mesmo `planId` **não** duplica mentorias.

- Create com plano: comportamento inalterado (concede uma vez).
- Sem novas env / migrations.
- Sem `@clamed/logger` / `light-node-metrics` neste fix.

CORR/design: [`2026-08-16-employee-update-duplica-mentorias`](docs/desenvolvimento/correcoes/2026-08-16-employee-update-duplica-mentorias.md) · [`-design`](docs/desenvolvimento/correcoes/2026-08-16-employee-update-duplica-mentorias-design.md).

### Admin — parâmetros da empresa (`/companies/config/:id`)

`GET /companies/config/:id` (autenticado).

Ids inválidos (`null`, `"null"`, `"undefined"`, vazio) passam a retornar **400** `Invalid id` **antes** de consultar UUID no Postgres (evita 500 `invalid input syntax for type uuid: "null"`). Agregados `TUDO` / `B2B` / `B2C` inalterados.

- Sem novas env / migrations.
- Sem `@clamed/logger` / `light-node-metrics` neste fix.

CORR: [`2026-08-16-admin-import-survey-uuid-null`](docs/desenvolvimento/correcoes/2026-08-16-admin-import-survey-uuid-null.md).

### Testes (anonimato + listagem)

```bash
npm test -- --testPathPattern=NPSSurveyAnswersUseCase.spec --coverage=false
npm test -- --testPathPattern=ListCompanyEmployeeUseCase --coverage=false
```

Suite geral da API:

```bash
npm test
```

Testes do fix de update de Funcionário (créditos/mentoria):

```bash
npm test -- --testPathPattern=CreateCompanyEmployeeUseCase.spec --coverage=false
```

Testes do harden de `companies/config` (UUID `"null"`):

```bash
npm test -- --testPathPattern=GetCompanyParametersUseCase.spec --coverage=false
```

Spec/design anonimato: [`docs/desenvolvimento/especificacoes/2026-07-21-rh-anonimato-limite-amostra.md`](docs/desenvolvimento/especificacoes/2026-07-21-rh-anonimato-limite-amostra.md).

### Modo Debug (Desenvolvimento)

O modo debug é perfeito para desenvolvimento com debugger:

1. **Execute o script:**

    ```bash
    ./start.sh
    ```

    - Selecione a opção **2) 🐛 Modo Debug**

2. **No VS Code:**

    - Pressione `F5` ou vá em Run > Start Debugging
    - Escolha a configuração "Debug Preparame API"
    - Coloque breakpoints no código
    - API rodará em modo debug em http://localhost:3334

3. **Vantagens:**
    - Breakpoints funcionam perfeitamente
    - Hot reload automático
    - Logs diretos no terminal VS Code
    - Banco isolado no Docker

### Comandos Tradicionais

```bash
# Ainda funcionam se preferir
docker-compose up --build
docker-compose down
```

## 📊 Restaurar Banco de Dados

### 1. Colocar arquivo .sql na pasta dumps/

```bash
cp meu_backup.sql dumps/
```

### 2. Executar o script de restore

```bash
./dumps/restore-dump.sh
```

O script irá:

-   Mostrar arquivos .sql disponíveis
-   Limpar o banco atual (com confirmação)
-   Restaurar o dump selecionado

## 🔧 Comandos Úteis

```bash
# Ver logs da aplicação
docker-compose logs -f app

# Ver logs do banco
docker-compose logs -f database

# Acessar o banco diretamente
docker-compose exec database psql -U docker -d preparame

# Acessar shell da aplicação
docker-compose exec app bash

# Executar migrações manualmente
docker-compose exec app npm run typeorm migration:run
```

## 🌍 Configurações

### Portas da Aplicação

-   API: http://localhost:3334
-   Debug: 9230

### Variáveis de ambiente

Os nomes estão em `.env.exemple`: `FORGOT_MAIL_URL`, `APP_API_URL`, `APP_API_URL_PLATFORM`, credenciais AWS, `disk`, `MAIL_PROVIDER`, calendário Google e `TIMEZONE`. O Canal de Denúncias não introduz variável nova.

## Canal de Denúncias

Prefixo autenticado: `/whistleblowing`. Sem token: 401. Não há rota anônima neste canal.

| Método | Caminho | Perfil |
| --- | --- | --- |
| GET | `/whistleblowing/categories` | USER |
| GET | `/whistleblowing/reports/mine` | USER |
| GET | `/whistleblowing/reports/mine/:id` | USER |
| POST | `/whistleblowing/reports` | USER |
| PUT | `/whistleblowing/reports/mine/:id/resolve` | USER |
| GET | `/whistleblowing/report` | COMPANY_ADMIN |
| GET/POST/PUT/PATCH | `/whistleblowing/admin/categories` | ADMIN |
| GET | `/whistleblowing/admin/reports` e `/whistleblowing/admin/reports/:id` | ADMIN |

O RH recebe só totais por categoria da própria empresa, e só se a categoria tiver pelo menos 5 registros. Migration: `1775000000000-CreateWhistleblowing`. Recorte de teste: `npm test -- src/modules/whistleblowing` (o contrato 401 precisa da API em `127.0.0.1:3334`). A suite completa ainda falha em specs antigas de outros módulos.

Documentação de operação no front: `preparame-platform/docs/entregas/pre-7-pre-8-denuncias/OPERACAO-canal-denuncias.md`.

## 🛠️ Desenvolvimento

### Problemas Comuns

**Erro "no such file or directory":**

-   No Windows, converta arquivos para LF: `dos2unix scripts/*.sh`
-   Ou use WSL2

**Erro de permissão:**

```bash
chmod +x scripts/*.sh dumps/*.sh
```

**Limpar tudo e recomeçar:**

```bash
docker-compose down -v
docker system prune -f
docker-compose up --build
```
