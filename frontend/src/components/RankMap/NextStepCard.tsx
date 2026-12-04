import { ArrowRight, Clock, Sparkles } from 'lucide-react';
import type { RankOverview, RecommendedTopic } from '../../types/api';

interface NextStepCardProps {
  recommended: RecommendedTopic | null;
  ranks?: RankOverview[];
  onSelectTopic: (slug: string) => void;
}

const RANK_ACCENTS: Record<number, string> = {
  1: 'var(--rank-1)',
  2: 'var(--rank-2)',
  3: 'var(--rank-3)',
  4: 'var(--rank-4)',
  5: 'var(--rank-5)',
  6: 'var(--rank-6)',
};

/**
 * Cartão único de foco para reduzir sobrecarga de decisão (TDA):
 * destaca apenas o próximo passo recomendado e exibe a barra segmentada dos 6 ranks.
 */
export function NextStepCard({ recommended, ranks = [], onSelectTopic }: NextStepCardProps) {
  if (!recommended) {
    return (
      <section
        aria-label="Jornada concluída"
        className="rounded-[var(--radius-lg)] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-6 text-[var(--status-success-text)]"
      >
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold">Todos os 6 ranks foram concluídos!</h2>
            <p className="mt-1 text-sm">
              Você pode revisar qualquer função ou padrão de AdvPL e TLPP abaixo sempre que surgir
              uma demanda no Protheus.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="proximo-passo-titulo"
      className="rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--bg-surface)] p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            <span>Próximo passo recomendado · {recommended.rankTitle}</span>
          </div>

          <h2 id="proximo-passo-titulo" className="text-xl font-bold text-[var(--text-primary)]">
            {recommended.topicTitle}
          </h2>

          <p className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
            <Clock className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Sessão curta de ~{recommended.estimatedMinutes} min (Leitura + 3 Questões + Código)</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTopic(recommended.topicSlug)}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
        >
          <span>Continuar agora</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {ranks.length > 0 && (
        <div className="mt-5 border-t border-[var(--border-default)] pt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Progresso pelos 6 ranks</span>
            <span className="font-mono">
              {ranks.reduce((acc, r) => acc + r.completedTopics, 0)}/
              {ranks.reduce((acc, r) => acc + r.totalTopics, 0)} aulas
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
            {ranks.map((rank) => {
              const color = RANK_ACCENTS[rank.rankOrder] ?? 'var(--accent-primary)';
              const pct =
                rank.totalTopics > 0
                  ? Math.round((rank.completedTopics / rank.totalTopics) * 100)
                  : 0;
              return (
                <div key={rank.slug} className="space-y-1">
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(pct, rank.completedTopics > 0 ? 12 : 0)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
