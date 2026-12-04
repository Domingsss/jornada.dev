import path from 'node:path';
import * as sea from 'node:sea';

export interface EmbeddedAsset {
  content: Buffer;
  contentType: string;
  cacheControl: string;
}

const MIME_BY_EXTENSION: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

/**
 * Indica se a aplicação está executando empacotada como Node Single Executable (SEA).
 */
export function isSeaRuntime(): boolean {
  try {
    return typeof sea.isSea === 'function' && sea.isSea();
  } catch {
    return false;
  }
}

/**
 * Retorna a pasta base para leitura de `.env` e gravação de dados locais:
 * no `.exe` usa a pasta do executável (mesmo quando aberto via atalho).
 */
export function getRuntimeBaseDir(): string {
  return isSeaRuntime() ? path.dirname(process.execPath) : process.cwd();
}

/**
 * Carrega os arquivos estáticos do frontend embutidos no binário SEA em memória O(1).
 */
export function loadEmbeddedFrontendAssets(): Map<string, EmbeddedAsset> | null {
  if (!isSeaRuntime()) {
    return null;
  }

  const assets = new Map<string, EmbeddedAsset>();
  const prefix = 'frontend/';

  const seaModule = sea as typeof sea & {
    getAssetKeys?: () => string[];
  };
  if (typeof seaModule.getAssetKeys !== 'function') {
    return assets;
  }

  for (const key of seaModule.getAssetKeys()) {
    if (!key.startsWith(prefix)) {
      continue;
    }

    const normalizedPath = `/${key.slice(prefix.length).replace(/\\/g, '/')}`;
    const ext = path.posix.extname(normalizedPath).toLowerCase();
    const contentType = MIME_BY_EXTENSION[ext] ?? 'application/octet-stream';
    const cacheControl = normalizedPath.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache';

    assets.set(normalizedPath, {
      content: Buffer.from(sea.getRawAsset(key)),
      contentType,
      cacheControl,
    });
  }

  return assets;
}
