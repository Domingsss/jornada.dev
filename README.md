<p align="center">
  <img src="docs/assets/banner.png" alt="jornada.dev: plataforma local de aprendizado AdvPL e TLPP (TOTVS Protheus) com Fastify, React, acessibilidade WCAG 2.2 AA e build executável" width="100%" />
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8-3767A8?style=flat-square&labelColor=1B2632&logo=typescript&logoColor=white">
  <img alt="Fastify" src="https://img.shields.io/badge/API-Fastify_5-2F8A5B?style=flat-square&labelColor=1B2632&logo=fastify&logoColor=white">
  <img alt="React + Vite" src="https://img.shields.io/badge/Web-React_%2B_Vite-5A4BD1?style=flat-square&labelColor=1B2632&logo=react&logoColor=white">
  <img alt="WCAG 2.2 AA" src="https://img.shields.io/badge/A11y-WCAG_2.2_AA-8A6A3F?style=flat-square&labelColor=1B2632">
  <img alt="Testes" src="https://img.shields.io/badge/tests-Vitest-F38020?style=flat-square&labelColor=1B2632&logo=vitest&logoColor=white">
</p>

**Plataforma de aprendizado para AdvPL & TLPP (TOTVS Protheus)**: estude por trilhas e ranks, responda quizzes e valide código **AdvPL/TLPP** com feedback imediato — projetada com acessibilidade **WCAG 2.2 AA**, UX pensada para foco/TDA e empacotamento opcional em executável único (`.exe`).

```mermaid
flowchart LR
    UI["Frontend (React + Vite)"] -->|HTTP / JSON| API["Backend Fastify (MVC + Zod)"]
    API --> Curriculo["Currículo AdvPL / TLPP"]
    API --> Validador["Validador Estático (advplValidator.ts)"]
    API --> Progress{"Persistência"}
    Progress -->|Com SUPABASE_SECRET_KEY| Supa[("Supabase PostgreSQL")]
    Progress -->|Modo local| JSON[("local-progress.json")]
```

<p align="center"><sub>Visão simplificada da arquitetura. Detalhes de segurança, performance e acessibilidade em <a href="#arquitetura-e-decisões">Arquitetura e Decisões</a>.</sub></p>

## Como rodar

Requer **Node.js 22+** e **npm**.

```sh
git clone https://github.com/Domingsss/jornada.dev && cd jornada.dev
npm --prefix backend install && npm --prefix frontend install
cp backend/.env.example backend/.env
```

Suba o back-end e o front-end em terminais separados:

```sh
npm run dev:backend     # API Fastify em http://127.0.0.1:3000
npm run dev:frontend    # Vite em http://localhost:5173
```

Para validar tipagem, testes e build completo:

```sh
npm run typecheck
npm test
npm run build
```

*(Opcional) Gerar executável único Windows (`.exe`) via Node.js SEA embutindo os assets do front-end:*

```sh
npm --prefix backend run build:exe
```

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Verifica disponibilidade da API |
| `GET` | `/api/ranks` | Lista trilhas e ranks da jornada |
| `GET` | `/api/topics/:slug` | Retorna conteúdo, leitura e exercícios de um tópico |
| `PATCH` | `/api/progress/:slug` | Atualiza progresso do usuário no tópico |
| `POST` | `/api/questions/:id/answer` | Corrige resposta de quiz |
| `POST` | `/api/exercises/:id/validate` | Valida código AdvPL/TLPP submetido pelo aluno |

## Arquitetura e Decisões

| Responsabilidade | Como funciona | Onde está |
|---|---|---|
| **Backend MVC & Segurança** | Fastify 5 com `@fastify/helmet` (CSP restrita sem `upgrade-insecure-requests` em HTTP local), CORS limitado a origens loopback, body limit de 64 KB e rate limit de 180 req/min | [`backend/src/app.ts`](backend/src/app.ts), [`docs/SECURITY.md`](docs/SECURITY.md) |
| **Validador AdvPL / TLPP** | Análise estática dedicada para validar sintaxe e regras dos exercícios práticos no servidor | [`advplValidator.ts`](backend/src/models/advplValidator.ts) |
| **Persistência flexível** | Salva progresso no **Supabase** quando `SUPABASE_SECRET_KEY` está configurada ou faz fallback transparente para `backend/data/local-progress.json` | [`progressRepository.ts`](backend/src/models/progressRepository.ts), [`supabaseClient.ts`](backend/src/models/supabaseClient.ts) |
| **Observabilidade** | Medição de latência por requisição com `process.hrtime.bigint()` exposta no header `X-Response-Time-Ms` | [`backend/src/app.ts`](backend/src/app.ts), [`docs/PERF.md`](docs/PERF.md) |
| **Distribuição (.exe)** | Empacotamento via Node.js Single Executable Application (SEA) com assets do Vite embutidos em memória | [`seaRuntime.ts`](backend/src/models/seaRuntime.ts), [`build-exe.mjs`](scripts/build-exe.mjs) |
| **Frontend & A11y** | React + Vite organizado por fluxo (`RankMap`, `TopicStudy`, `ReadingDeck`, `QuizFlow`, `CodePractice`) seguindo WCAG 2.2 AA | [`frontend/src/components/`](frontend/src/components/), [`docs/A11Y.md`](docs/A11Y.md) |
| **Testes** | Suíte Vitest cobrindo rotas da API, validador AdvPL/TLPP e interface React | [`backend/src/tests/`](backend/src/tests/), [`frontend/src/tests/`](frontend/src/tests/) |

## Estrutura do repositório

```text
.
├── backend/
│   ├── src/
│   │   ├── app.ts              # Fastify, Helmet CSP, CORS loopback e rate-limit
│   │   ├── controllers/        # Ranks, Practice e Progress controllers
│   │   ├── models/             # Currículo, validador AdvPL/TLPP, Supabase e SEA
│   │   └── tests/              # Testes da API e do validador (Vitest)
│   └── .env.example            # Configuração local e credenciais Supabase
├── frontend/
│   └── src/
│       ├── components/         # RankMap, TopicStudy, ReadingDeck, QuizFlow, CodePractice
│       ├── services/           # Cliente HTTP tipado (apiClient.ts)
│       └── styles/             # Design tokens (tokens.css)
├── docs/                       # Documentação de Segurança, Performance e Acessibilidade
└── scripts/build-exe.mjs       # Empacotamento SEA (.exe)
```
