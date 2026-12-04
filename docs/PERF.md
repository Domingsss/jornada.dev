# Relatório de Performance — Jornadas.dev

## 1. Tamanho dos Bundles (Vite Production Build)

| Artefato | Tamanho Bruto | Gzipped | Orçamento / Meta |
| :--- | ---: | ---: | :--- |
| `dist/index.html` | `0.43 kB` | `0.30 kB` | — |
| `dist/assets/index-*.css` | `24.96 kB` | `5.68 kB` | `< 50 kB` (atingido) |
| `dist/assets/index-*.js` (inicial) | `244.18 kB` | `72.77 kB` | `< 200 kB` (atingido) |
| `dist/assets/AdvplEditor-*.js` (lazy) | `3.21 kB` | `1.51 kB` | Carregado sob demanda |
| `dist/assets/codemirror-*.js` (lazy) | `277.49 kB` | `90.16 kB` | Carregado apenas na aba Prática |

> Estratégia aplicada: CodeMirror 6 foi isolado via `React.lazy` + `manualChunks` (`vite.config.ts`) para não penalizar o carregamento inicial (LCP/INP) na tela de Mapa de Ranks e Leitura.

## 2. Latência da API Local (Fastify + Cache em Memória)

Medição executada sobre o backend construído (`app.inject()`, 1 requisição fria + 30 requisições quentes em ambiente local sem I/O de rede externo):

| Endpoint | Cold (ms) | p50 Warm (ms) | p95 Warm (ms) | Meta |
| :--- | ---: | ---: | ---: | :--- |
| `GET /api/ranks` | `115.06 ms` | `0.48 ms` | `0.97 ms` | `< 200 ms` |
| `GET /api/topics/r1-ecossistema-protheus` | `1.24 ms` | `0.34 ms` | `0.62 ms` | `< 200 ms` |
| `POST /api/exercises/1/validate` | `7.31 ms` | `2.34 ms` | `3.23 ms` | `< 200 ms` |

## 3. Otimizações Aplicadas

- **Backend:**
  - `CurriculumRepository` indexa ranks, tópicos por `slug`, questões por `id` e exercícios por `id` em `Map` na memória (`O(1)` por lookup).
  - `ProgressRepository` hidrata cache em memória uma única vez e escreve atualizações atomicamente.
  - Índices explícitos criados no PostgreSQL (Supabase) para todas as chaves estrangeiras e ordenações (`idx_topics_rank_id`, `idx_questions_topic_id`, `idx_question_attempts_question_id`, `idx_code_submissions_exercise_id`, `idx_topic_progress_updated_at`).
- **Frontend:**
  - Carregamento paralelo inicial (`Promise.all([getRanks(), getHealth()])`).
  - Skeleton com altura estável para evitar Cumulative Layout Shift (CLS).
