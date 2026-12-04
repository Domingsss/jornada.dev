import type { ReactNode } from 'react';
import { Compass, Moon, Sun, TerminalSquare } from 'lucide-react';

interface AppShellProps {
  totalTopics: number;
  completedTopics: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onGoHome: () => void;
  showHomeButton: boolean;
  persistenceMode: 'supabase' | 'local-fallback' | null;
  wideLayout?: boolean;
  children: ReactNode;
}

/**
 * Estrutura principal da aplicação: skip link, barra superior estilo dev studio e área de foco única.
 */
export function AppShell({
  totalTopics,
  completedTopics,
  theme,
  onToggleTheme,
  onGoHome,
  showHomeButton,
  persistenceMode,
  wideLayout = false,
  children,
}: AppShellProps) {
  const percent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const containerWidth = wideLayout ? 'max-w-6xl' : 'max-w-4xl';

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <a href="#conteudo-principal" className="skip-link">
        Pular para o conteúdo principal
      </a>

      <header className="sticky top-0 z-20 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur">
        <div
          className={`mx-auto flex ${containerWidth} flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-sm)] px-2 text-left font-bold tracking-tight text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                <TerminalSquare className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight">
                <span>Jornadas.dev</span>
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  AdvPL &amp; TLPP
                </span>
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {totalTopics > 0 && (
              <div
                className="flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-code)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                aria-label={`Progresso geral: ${completedTopics} de ${totalTopics} tópicos concluídos`}
              >
                <span className="font-mono text-[var(--text-primary)]">
                  {completedTopics}/{totalTopics}
                </span>
                <span className="hidden sm:inline">aulas</span>
                <span className="font-semibold text-[var(--accent-primary)]">{percent}%</span>
              </div>
            )}

            {showHomeButton && (
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Mapa de Ranks</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-[var(--status-warm-text)]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className={`mx-auto ${containerWidth} px-4 py-7 sm:px-6`}
      >
        {children}
      </main>

      <footer className={`mx-auto ${containerWidth} px-4 pb-8 pt-2 text-xs text-[var(--text-secondary)] sm:px-6`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] pt-4">
          <span>Sem pressa, sem cronômetro e sem punições — estude uma aula por vez.</span>
          {persistenceMode && (
            <span className="rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
              {persistenceMode === 'supabase' ? 'Supabase PostgreSQL' : 'Persistência local'}
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}
