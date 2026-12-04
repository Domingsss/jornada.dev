import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// Resolve dependências instaladas em backend/node_modules independente do CWD atual
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDistDir = path.join(rootDir, 'frontend', 'dist');
const workDir = path.join(rootDir, 'dist-exe');
const releaseDir = path.join(rootDir, 'release');

const requireFromBackend = createRequire(path.join(backendDir, 'package.json'));
const esbuild = requireFromBackend('esbuild');
const { inject } = requireFromBackend('postject');

function collectFilesRecursively(baseDir, currentDir = baseDir) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const assets = {};

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      Object.assign(assets, collectFilesRecursively(baseDir, fullPath));
    } else if (entry.isFile()) {
      const relPosix = path.relative(baseDir, fullPath).split(path.sep).join('/');
      assets[`frontend/${relPosix}`] = fullPath;
    }
  }

  return assets;
}

function readPublicSupabaseDefaults() {
  const defaults = {
    url: 'https://seu-projeto.supabase.co',
    publishableKey: 'sb_publishable_xxx',
  };
  const backendEnvPath = path.join(backendDir, '.env');
  if (!fs.existsSync(backendEnvPath)) {
    return defaults;
  }

  const lines = fs.readFileSync(backendEnvPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (key === 'SUPABASE_URL' && value) {
      defaults.url = value;
    } else if (key === 'SUPABASE_PUBLISHABLE_KEY' && value) {
      defaults.publishableKey = value;
    }
  }
  return defaults;
}

async function buildExe() {
  if (!fs.existsSync(path.join(frontendDistDir, 'index.html'))) {
    throw new Error(
      'frontend/dist/index.html não encontrado. Execute "npm --prefix frontend run build" antes.',
    );
  }

  fs.mkdirSync(workDir, { recursive: true });
  fs.mkdirSync(releaseDir, { recursive: true });

  const bundleOutfile = path.join(workDir, 'server.cjs');
  console.log('[1/5] Empacotando backend Fastify + currículo AdvPL/TLPP via esbuild...');
  await esbuild.build({
    entryPoints: [path.join(backendDir, 'src', 'server.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node24',
    outfile: bundleOutfile,
    logLevel: 'warning',
  });

  console.log('[2/5] Mapeando assets compilados do frontend/dist...');
  const frontendAssets = collectFilesRecursively(frontendDistDir);
  const blobPath = path.join(workDir, 'sea-prep.blob');
  const seaConfigPath = path.join(workDir, 'sea-config.json');

  fs.writeFileSync(
    seaConfigPath,
    JSON.stringify(
      {
        main: bundleOutfile,
        output: blobPath,
        disableExperimentalSEAWarning: true,
        useSnapshot: false,
        useCodeCache: false,
        assets: frontendAssets,
      },
      null,
      2,
    ),
    'utf-8',
  );

  console.log('[3/5] Gerando blob Node SEA...');
  execFileSync(process.execPath, ['--experimental-sea-config', seaConfigPath], {
    stdio: 'inherit',
  });

  console.log('[4/5] Copiando runtime Node.js e injetando blob via postject...');
  const exePath = path.join(releaseDir, 'jornadas-advpl-tlpp.exe');
  fs.copyFileSync(process.execPath, exePath);

  const blobBuffer = fs.readFileSync(blobPath);
  await inject(exePath, 'NODE_SEA_BLOB', blobBuffer, {
    sentinelFuse: 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2',
    overwrite: true,
  });

  console.log('[5/5] Gravando .env.example e guia LEIA-ME.txt na pasta release...');
  const supabaseDefaults = readPublicSupabaseDefaults();
  const envExampleContent = [
    '# Copie este arquivo para ".env" na mesma pasta do .exe para sincronizar seu progresso no Supabase.',
    '# Se preferir usar 100% offline no trabalho, deixe sem ".env" (salva em data/local-progress.json).',
    'PORT=3000',
    'HOST=127.0.0.1',
    'OPEN_BROWSER=true',
    `SUPABASE_URL=${supabaseDefaults.url}`,
    `SUPABASE_PUBLISHABLE_KEY=${supabaseDefaults.publishableKey}`,
    'SUPABASE_SECRET_KEY=',
    '',
  ].join('\n');

  const readmeContent = [
    'JORNADAS.DEV — ADVPL & TLPP (VERSÃO PORTÁTIL .EXE)',
    '================================================',
    '',
    '1. COMO USAR NO PC DO TRABALHO:',
    '   - Copie esta pasta (ou o arquivo jornadas-advpl-tlpp.exe) para qualquer diretório do seu computador.',
    '   - Dê dois cliques em jornadas-advpl-tlpp.exe.',
    '   - O servidor local será iniciado e abrirá automaticamente no navegador (ex: http://127.0.0.1:3000).',
    '   - Mantenha a janela preta aberta enquanto estiver estudando; ao fechar a janela, o servidor encerra.',
    '',
    '2. SINCRONIZAR PROGRESSO COM O SUPABASE (CASA <-> TRABALHO):',
    '   - Renomeie/copie ".env.example" para ".env" ao lado do .exe.',
    '   - Preencha SUPABASE_SECRET_KEY=... com a sua chave secreta do projeto Supabase.',
    '   - Se o firewall/proxy da empresa bloquear o acesso ao Supabase, o app continua funcionando normalmente',
    '     e salva seu progresso no arquivo local "data/local-progress.json" ao lado do .exe.',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(releaseDir, '.env.example'), envExampleContent, 'utf-8');
  fs.writeFileSync(path.join(releaseDir, 'LEIA-ME.txt'), readmeContent, 'utf-8');

  const sizeMb = (fs.statSync(exePath).size / (1024 * 1024)).toFixed(2);
  console.log(`Executável portátil pronto: ${exePath} (${sizeMb} MB)`);
}

buildExe().catch((err) => {
  console.error('Falha ao gerar executável portátil:', err);
  process.exit(1);
});
