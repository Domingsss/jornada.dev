import fs from 'node:fs';
import path from 'node:path';
import Fastify, { type FastifyInstance, type FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import type { AppConfig } from './models/config.js';
import { createSupabaseClients } from './models/supabaseClient.js';
import { CurriculumRepository } from './models/curriculum/curriculumRepository.js';
import { ProgressRepository } from './models/progressRepository.js';
import {
  isSeaRuntime,
  loadEmbeddedFrontendAssets,
  type EmbeddedAsset,
} from './models/seaRuntime.js';
import { registerRanksController } from './controllers/ranksController.js';
import { registerPracticeController } from './controllers/practiceController.js';
import { registerProgressController } from './controllers/progressController.js';

declare module 'fastify' {
  interface FastifyRequest {
    startTimeNs?: bigint;
  }
}

function sendEmbeddedAsset(asset: EmbeddedAsset, reply: FastifyReply) {
  return reply
    .header('Content-Type', asset.contentType)
    .header('Cache-Control', asset.cacheControl)
    .send(asset.content);
}

/**
 * Monta e configura a aplicação Fastify seguindo MVC, headers de segurança e medição de latência.
 */
export async function buildApp(config: AppConfig): Promise<FastifyInstance> {
  const app = Fastify({
    logger: config.nodeEnv !== 'test' && !isSeaRuntime(),
    bodyLimit: 64 * 1024, // 64KB máximo para prevenir abuso de memória
  });

  // Medição precisa de tempo de resposta para observabilidade e auditoria de performance
  app.addHook('onRequest', async (request) => {
    request.startTimeNs = process.hrtime.bigint();
  });

  app.addHook('onSend', async (request, reply) => {
    if (request.startTimeNs !== undefined) {
      const elapsedMs = Number(process.hrtime.bigint() - request.startTimeNs) / 1_000_000;
      reply.header('X-Response-Time-Ms', elapsedMs.toFixed(2));
    }
  });

  // Em servidor local HTTP (127.0.0.1/localhost), upgrade-insecure-requests e HSTS fariam
  // o navegador tentar buscar /assets/* em HTTPS e quebrar o carregamento da página.
  await app.register(helmet, {
    hsts: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
  });

  // Aceita origens configuradas e qualquer porta loopback local (inclui fallback de porta no .exe)
  const allowedOrigins = new Set<string>([
    ...config.corsOrigins,
    `http://127.0.0.1:${config.port}`,
    `http://localhost:${config.port}`,
    'http://127.0.0.1:5173',
    'http://localhost:5173',
  ]);
  const loopbackOriginRegex = /^http:\/\/(127\.0\.0\.1|localhost):\d{1,5}$/;

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin) || loopbackOriginRegex.test(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  });

  await app.register(rateLimit, {
    max: 180,
    timeWindow: '1 minute',
  });

  const supabase = createSupabaseClients(config);
  const curriculum = new CurriculumRepository();
  const progressRepo = new ProgressRepository(
    supabase.adminClient,
    config.dataFilePath,
    curriculum.getQuestionTopicMap(),
  );

  registerRanksController(app, curriculum, progressRepo);
  registerPracticeController(app, curriculum, progressRepo);
  registerProgressController(app, curriculum, progressRepo);

  // Tratador genérico de erros — nunca expõe stack traces ou detalhes internos ao cliente
  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    if (reply.sent) {
      return;
    }
    const statusCode =
      typeof error === 'object' &&
      error !== null &&
      typeof (error as { statusCode?: unknown }).statusCode === 'number'
        ? ((error as { statusCode: number }).statusCode >= 400
            ? (error as { statusCode: number }).statusCode
            : 500)
        : 500;

    const clientMessage =
      statusCode >= 500
        ? 'Erro interno ao processar a solicitação.'
        : error instanceof Error
          ? error.message
          : 'Solicitação inválida.';

    return reply.status(statusCode).send({
      error: clientMessage,
    });
  });

  // Modo executável único (.exe SEA): serve frontend compilado diretamente da memória
  const embeddedAssets = loadEmbeddedFrontendAssets();
  if (embeddedAssets && embeddedAssets.size > 0) {
    const indexAsset = embeddedAssets.get('/index.html');

    app.get('/', (_request, reply) => {
      if (!indexAsset) {
        return reply.status(404).send({ error: 'index.html não embutido' });
      }
      return sendEmbeddedAsset(indexAsset, reply);
    });

    app.setNotFoundHandler((request, reply) => {
      const cleanPath = request.url.split('?')[0] ?? '/';
      if (cleanPath.startsWith('/api/')) {
        return reply.status(404).send({ error: 'Rota da API não encontrada' });
      }
      const matched = embeddedAssets.get(cleanPath);
      if (matched) {
        return sendEmbeddedAsset(matched, reply);
      }
      if (indexAsset) {
        return sendEmbeddedAsset(indexAsset, reply);
      }
      return reply.status(404).send({ error: 'Recurso não encontrado' });
    });

    return app;
  }

  // Modo padrão de desenvolvimento / produção em disco: serve o dist do frontend
  const distCandidates = [
    path.resolve(process.cwd(), '..', 'frontend', 'dist'),
    path.resolve(process.cwd(), 'frontend', 'dist'),
  ];
  const frontendDistPath = distCandidates.find((candidate) =>
    fs.existsSync(path.join(candidate, 'index.html')),
  );

  if (frontendDistPath) {
    await app.register(fastifyStatic, {
      root: frontendDistPath,
      prefix: '/',
    });

    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith('/api/')) {
        return reply.status(404).send({ error: 'Rota da API não encontrada' });
      }
      return reply.sendFile('index.html');
    });
  }

  return app;
}
