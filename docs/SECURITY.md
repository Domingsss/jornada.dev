# Segurança e Hardening — Jornadas.dev

## 1. Modelo de Ameaças (STRIDE) e Fronteiras de Confiança

- **Fronteira 1 — Entrada HTTP (`POST /api/questions/:id/answer`, `POST /api/exercises/:id/validate`, `PATCH /api/progress/:slug`, `GET /api/topics/:slug`)**:
  - Validação estrita com **Zod** na borda (rejeita com `422` estruturado).
  - Limite de corpo HTTP (`64KB` no Fastify) e limite específico de `20.000` caracteres no campo `code`.
  - **Zero execução de código do usuário**: `advplValidator.ts` usa análise léxica/estrutural estática sem `eval`, sem `new Function` e sem spawn de processos externos.
- **Fronteira 2 — Navegador / Cabeçalhos HTTP**:
  - `@fastify/helmet` configurado com `Content-Security-Policy` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`). `hsts: false` e `upgradeInsecureRequests: null` são aplicados **exclusivamente para o servidor local HTTP (`127.0.0.1`/`localhost`)**, evitando que o navegador force HTTPS sem certificado local e bloqueie os assets da SPA.
  - CORS restrito à allowlist explícita (`CORS_ORIGIN` + origens locais do próprio servidor/Vite para suportar `<script type="module" crossorigin>`), recusando origens externas sem gerar erro 500.
  - `@fastify/rate-limit` ativo (`180 req/min`) e tratamento genérico de erro que nunca devolve stack traces ao cliente.
- **Fronteira 3 — Banco de Dados (Supabase PostgreSQL)**:
  - **RLS habilitado em todas as 7 tabelas** do schema `public`.
  - `anon` e `authenticated` possuem apenas política de `SELECT` nas 4 tabelas estáticas (`ranks`, `topics`, `questions`, `exercises`).
  - Tabelas mutáveis (`topic_progress`, `question_attempts`, `code_submissions`) não possuem políticas de escrita para `anon`; somente o backend local autenticado via `SUPABASE_SECRET_KEY` (ou fallback em `backend/data/local-progress.json` quando ausente) pode escrever.
  - Segredos mantidos exclusivamente em `backend/.env` (ignorado pelo `.gitignore`), nunca no bundle `frontend/`.

## 2. Auditoria de Dependências (`npm audit`)

- **Ação executada:** Upgrade seguro de `fastify` (`5.3.2` → `5.12.8`), `@fastify/static` (`8.3.0` → `11.0.0`) e `vitest` (`3.1.2` → `3.2.7`), eliminando todas as vulnerabilidades conhecidas de `fastify` e `@fastify/static` em runtime.
- **Triagem dos achados restantes após upgrade:**
  - `zod@3.24.3` (`high`, runtime): vulnerabilidade de exaustão de memória ao validar coleções restritas muito grandes (correção exigiria semver major `zod@4.6.7`). **Mitigação aplicada:** nenhum endpoint aceita coleções/arrays grandes; o payload máximo HTTP é `64KB` e o texto do código é limitado a `20KB`.
  - `vitest` / `@vitest/mocker` / `tinypool` (`critical`/`moderate`, `devDependencies` apenas): não fazem parte do runtime de produção nem são expostos pela aplicação (`vitest UI` nunca é iniciado).
