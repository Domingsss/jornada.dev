import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig, type AppConfig } from '../models/config.js';

const tempDirs: string[] = [];

async function createTestConfig(): Promise<AppConfig> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'jornadas-test-'));
  tempDirs.push(dir);

  return {
    nodeEnv: 'test',
    port: 0,
    host: '127.0.0.1',
    corsOrigins: ['http://localhost:5173'],
    supabaseUrl: '',
    supabasePublishableKey: '',
    supabaseSecretKey: '',
    openBrowser: false,
    dataFilePath: path.join(dir, 'progress.json'),
  };
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

describe('API HTTP Jornadas.dev', () => {
  it('retorna os 6 ranks com 36 tópicos, tags de funções e headers de segurança', async () => {
    const app = await buildApp(await createTestConfig());
    const response = await app.inject({ method: 'GET', url: '/api/ranks' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-response-time-ms']).toBeDefined();

    const body = response.json();
    expect(body.ranks).toHaveLength(6);
    expect(body.totalTopics).toBe(36);
    expect(body.ranks[0].topics).toHaveLength(6);
    expect(Array.isArray(body.ranks[0].topics[0].tags)).toBe(true);
    expect(body.ranks[0].topics[0].tags.length).toBeGreaterThan(0);
    expect(body.recommendedNextTopic?.topicSlug).toBe('r1-ecossistema-protheus');
    await app.close();
  });

  it('não expõe correctIndex no detalhe do tópico e valida questões no backend', async () => {
    const app = await buildApp(await createTestConfig());

    const topicRes = await app.inject({ method: 'GET', url: '/api/topics/r1-ecossistema-protheus' });
    expect(topicRes.statusCode).toBe(200);
    const topicBody = topicRes.json();
    expect(topicBody.topic.questions).toHaveLength(3);
    expect(topicBody.topic.questions[0].correctIndex).toBeUndefined();

    const wrongRes = await app.inject({
      method: 'POST',
      url: '/api/questions/1/answer',
      payload: { selectedIndex: 0 },
    });
    expect(wrongRes.statusCode).toBe(200);
    expect(wrongRes.json().isCorrect).toBe(false);

    const rightRes1 = await app.inject({
      method: 'POST',
      url: '/api/questions/1/answer',
      payload: { selectedIndex: 1 },
    });
    expect(rightRes1.json().isCorrect).toBe(true);
    expect(rightRes1.json().questionsDone).toBe(false);

    const rightRes2 = await app.inject({
      method: 'POST',
      url: '/api/questions/2/answer',
      payload: { selectedIndex: 2 },
    });
    expect(rightRes2.json().isCorrect).toBe(true);
    expect(rightRes2.json().questionsDone).toBe(false);

    const rightRes3 = await app.inject({
      method: 'POST',
      url: '/api/questions/37/answer',
      payload: { selectedIndex: 2 },
    });
    expect(rightRes3.json().isCorrect).toBe(true);
    expect(rightRes3.json().questionsDone).toBe(true);

    await app.close();
  });

  it('rejeita slugs maliciosos ou payloads acima do limite com 422 (sem vazar stack trace)', async () => {
    const app = await buildApp(await createTestConfig());

    const badSlug = await app.inject({ method: 'GET', url: '/api/topics/invalid_slug!' });
    expect(badSlug.statusCode).toBe(422);

    const badAnswer = await app.inject({
      method: 'POST',
      url: '/api/questions/1/answer',
      payload: { selectedIndex: 99 },
    });
    expect(badAnswer.statusCode).toBe(422);

    const missingTopic = await app.inject({ method: 'GET', url: '/api/topics/nao-existe' });
    expect(missingTopic.statusCode).toBe(404);

    await app.close();
  });

  it('persiste validação de exercício e avança o próximo tópico recomendado', async () => {
    const app = await buildApp(await createTestConfig());

    const markRead = await app.inject({
      method: 'PATCH',
      url: '/api/progress/r1-ecossistema-protheus',
      payload: { readingDone: true },
    });
    expect(markRead.statusCode).toBe(200);

    await app.inject({
      method: 'POST',
      url: '/api/questions/1/answer',
      payload: { selectedIndex: 1 },
    });
    await app.inject({
      method: 'POST',
      url: '/api/questions/2/answer',
      payload: { selectedIndex: 2 },
    });
    await app.inject({
      method: 'POST',
      url: '/api/questions/37/answer',
      payload: { selectedIndex: 2 },
    });

    const validateRes = await app.inject({
      method: 'POST',
      url: '/api/exercises/1/validate',
      payload: {
        code: '#include "totvs.ch"\nUser Function R1ECO01()\n  Local cTabela := "SB1"\nReturn .T.\n',
      },
    });
    expect(validateRes.statusCode).toBe(200);
    expect(validateRes.json().passed).toBe(true);
    expect(validateRes.json().practiceDone).toBe(true);

    const ranksAfter = await app.inject({ method: 'GET', url: '/api/ranks' });
    const afterBody = ranksAfter.json();
    expect(afterBody.completedTopics).toBe(1);
    expect(afterBody.recommendedNextTopic?.topicSlug).toBe('r1-arquitetura-appserver-rpo');

    await app.close();
  });

  it('não força HTTPS (sem HSTS/upgrade-insecure-requests) e aceita origens locais do servidor sem erro 500', async () => {
    const baseConfig = await createTestConfig();
    const app = await buildApp({ ...baseConfig, port: 3000 });

    const res127 = await app.inject({
      method: 'GET',
      url: '/api/ranks',
      headers: { origin: 'http://127.0.0.1:3000' },
    });
    expect(res127.statusCode).toBe(200);
    expect(res127.headers['access-control-allow-origin']).toBe('http://127.0.0.1:3000');
    expect(res127.headers['strict-transport-security']).toBeUndefined();
    expect(String(res127.headers['content-security-policy'])).not.toContain(
      'upgrade-insecure-requests',
    );

    const resLocalhost = await app.inject({
      method: 'GET',
      url: '/api/ranks',
      headers: { origin: 'http://localhost:3000' },
    });
    expect(resLocalhost.statusCode).toBe(200);
    expect(resLocalhost.headers['access-control-allow-origin']).toBe('http://localhost:3000');

    const resEvil = await app.inject({
      method: 'GET',
      url: '/api/ranks',
      headers: { origin: 'https://evil.example' },
    });
    expect(resEvil.statusCode).toBe(200);
    expect(resEvil.headers['access-control-allow-origin']).toBeUndefined();

    // Aceita porta dinâmica loopback (ex: fallback de porta do .exe) e mantém openBrowser false em teste
    const resFallbackPort = await app.inject({
      method: 'GET',
      url: '/api/ranks',
      headers: { origin: 'http://127.0.0.1:3005' },
    });
    expect(resFallbackPort.statusCode).toBe(200);
    expect(resFallbackPort.headers['access-control-allow-origin']).toBe('http://127.0.0.1:3005');

    const loaded = loadConfig({ NODE_ENV: 'test' });
    expect(loaded.openBrowser).toBe(false);

    await app.close();
  });
});
