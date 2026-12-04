import { execFile } from 'node:child_process';
import type { AddressInfo } from 'node:net';
import type { FastifyInstance } from 'fastify';
import { loadConfig } from './models/config.js';
import { isSeaRuntime } from './models/seaRuntime.js';
import { buildApp } from './app.js';

async function runSmokeTest(): Promise<void> {
  const config = loadConfig({ NODE_ENV: 'test', OPEN_BROWSER: 'false' });
  const app = await buildApp(config);

  try {
    const healthRes = await app.inject({ method: 'GET', url: '/api/health' });
    const ranksRes = await app.inject({ method: 'GET', url: '/api/ranks' });
    const rootRes = await app.inject({
      method: 'GET',
      url: '/',
      headers: { origin: 'http://127.0.0.1:3000' },
    });

    const html = rootRes.body;
    const match = html.match(/\/assets\/index-[^"']+\.js/);
    const assetPath = match ? match[0] : '/assets/index.js';
    const assetRes = await app.inject({
      method: 'GET',
      url: assetPath,
      headers: { origin: 'http://127.0.0.1:3000' },
    });

    const healthJson = healthRes.json() as { persistenceMode?: string };
    const ranksJson = ranksRes.json() as { totalTopics?: number };

    const result = {
      sea: isSeaRuntime(),
      healthStatus: healthRes.statusCode,
      persistenceMode: healthJson.persistenceMode ?? null,
      ranksStatus: ranksRes.statusCode,
      totalTopics: ranksJson.totalTopics ?? 0,
      rootStatus: rootRes.statusCode,
      assetPath,
      assetStatus: assetRes.statusCode,
    };

    console.log(JSON.stringify(result));

    const allOk =
      result.healthStatus === 200 &&
      result.ranksStatus === 200 &&
      result.totalTopics === 36 &&
      result.rootStatus === 200 &&
      result.assetStatus === 200;

    process.exitCode = allOk ? 0 : 1;
  } finally {
    await app.close();
  }
}

async function listenWithFallback(
  app: FastifyInstance,
  host: string,
  preferredPort: number,
): Promise<number> {
  for (let offset = 0; offset <= 10; offset++) {
    const candidatePort = preferredPort + offset;
    try {
      await app.listen({ port: candidatePort, host });
      const addr = app.server.address() as AddressInfo | null;
      return addr?.port ?? candidatePort;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== 'EADDRINUSE') {
        throw error;
      }
    }
  }

  await app.listen({ port: 0, host });
  const addr = app.server.address() as AddressInfo | null;
  return addr?.port ?? preferredPort;
}

function openLocalBrowser(url: string): void {
  if (process.platform !== 'win32') {
    return;
  }
  execFile('cmd.exe', ['/c', 'start', '', url], () => {
    // Falha silenciosa se o ambiente não permitir abrir navegador automaticamente
  });
}

async function start(): Promise<void> {
  if (process.env.JORNADAS_SMOKE_TEST === '1') {
    await runSmokeTest();
    return;
  }

  const config = loadConfig();
  const app = await buildApp(config);

  const shutdown = async () => {
    await app.close();
    process.exit(0);
  };
  process.once('SIGINT', () => void shutdown());
  process.once('SIGTERM', () => void shutdown());

  try {
    const boundPort = await listenWithFallback(app, config.host, config.port);
    const url = `http://${config.host}:${boundPort}`;

    console.log('');
    console.log('======================================================');
    console.log('  Jornadas.dev — AdvPL & TLPP ativo');
    console.log(`  Acesse no navegador: ${url}`);
    console.log(
      config.supabaseSecretKey
        ? '  Progresso: Supabase PostgreSQL (com fallback local)'
        : '  Progresso: Modo local offline (data/local-progress.json)',
    );
    console.log('  Mantenha esta janela aberta enquanto estiver estudando.');
    console.log('======================================================');
    console.log('');

    if (config.openBrowser) {
      openLocalBrowser(url);
    }
  } catch (error) {
    console.error('Erro ao iniciar o servidor local Jornadas.dev:', error);
    process.exit(1);
  }
}

void start();
