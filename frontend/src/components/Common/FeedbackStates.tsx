import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react';

/**
 * Esqueleto de carregamento calmo para evitar mudanças bruscas de layout (CLS).
 */
export function LoadingSkeleton({ label = 'Carregando conteúdo...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
    >
      <div className="h-6 w-2/5 rounded bg-[var(--bg-subtle)]" />
      <div className="h-4 w-4/5 rounded bg-[var(--bg-subtle)]" />
      <div className="h-28 w-full rounded bg-[var(--bg-subtle)]" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

/**
 * Banner de erro acessível em tom acolhedor com ação clara de recuperação.
 */
export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--status-warm-border)] bg-[var(--status-warm-bg)] p-5 text-[var(--status-warm-text)] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Algo saiu do esperado</p>
          <p className="text-sm">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--status-warm-border)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Tentar novamente
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      role="status"
      className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-10 text-center"
    >
      <BookOpen
        className="mx-auto h-10 w-10 text-[var(--accent-primary)]"
        aria-hidden="true"
      />
      <h2 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
