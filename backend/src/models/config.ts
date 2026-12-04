import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';
import { getRuntimeBaseDir, isSeaRuntime } from './seaRuntime.js';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  HOST: z.string().min(1).default('127.0.0.1'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  SUPABASE_PUBLISHABLE_KEY: z.string().optional().default(''),
  SUPABASE_SECRET_KEY: z.string().optional().default(''),
  OPEN_BROWSER: z.enum(['true', 'false']).optional(),
});

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  host: string;
  corsOrigins: string[];
  supabaseUrl: string;
  supabasePublishableKey: string;
  supabaseSecretKey: string;
  openBrowser: boolean;
  dataFilePath: string;
}

/**
 * Valida variáveis de ambiente na borda de inicialização para falhar cedo em caso de erro.
 * No executável portátil, lê `.env` ao lado do `.exe` sem sobrescrever variáveis já definidas.
 */
export function loadConfig(overrides: Partial<NodeJS.ProcessEnv> = {}): AppConfig {
  const baseDir = getRuntimeBaseDir();
  dotenv.config({ path: path.resolve(baseDir, '.env'), override: false });

  const parsed = envSchema.parse({ ...process.env, ...overrides });
  const corsOrigins = parsed.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return {
    nodeEnv: parsed.NODE_ENV,
    port: parsed.PORT,
    host: parsed.HOST,
    corsOrigins,
    supabaseUrl: parsed.SUPABASE_URL ?? '',
    supabasePublishableKey: parsed.SUPABASE_PUBLISHABLE_KEY,
    supabaseSecretKey: parsed.SUPABASE_SECRET_KEY,
    openBrowser:
      parsed.OPEN_BROWSER !== undefined ? parsed.OPEN_BROWSER === 'true' : isSeaRuntime(),
    dataFilePath: path.resolve(baseDir, 'data', 'local-progress.json'),
  };
}
