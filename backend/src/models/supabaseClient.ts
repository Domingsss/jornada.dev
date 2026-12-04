import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppConfig } from './config.js';

export interface SupabaseClients {
  publicClient: SupabaseClient | null;
  adminClient: SupabaseClient | null;
  hasPublicRead: boolean;
  hasCloudWrite: boolean;
}

/**
 * Inicializa clientes Supabase separados por privilégio:
 * - publicClient usa apenas publishable key (leitura de catálogo com RLS)
 * - adminClient usa secret key apenas no servidor local para persistir progresso
 */
export function createSupabaseClients(config: AppConfig): SupabaseClients {
  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    return {
      publicClient: null,
      adminClient: null,
      hasPublicRead: false,
      hasCloudWrite: false,
    };
  }

  const publicClient = createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Nunca reutilizar publishable key para escrita quando tabelas mutáveis bloqueiam anon via RLS
  const adminClient = config.supabaseSecretKey
    ? createClient(config.supabaseUrl, config.supabaseSecretKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

  return {
    publicClient,
    adminClient,
    hasPublicRead: true,
    hasCloudWrite: adminClient !== null,
  };
}
