import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Search,
  X,
} from 'lucide-react';
import type { RankOverview, RecommendedTopic, TopicLanguage } from '../../types/api';
import { NextStepCard } from './NextStepCard';

interface RankMapProps {
  ranks: RankOverview[];
  recommendedNextTopic: RecommendedTopic | null;
  onSelectTopic: (slug: string) => void;
}

type LanguageFilter = 'all' | 'advpl' | 'tlpp';

const LANGUAGE_LABEL: Record<TopicLanguage, string> = {
  advpl: 'AdvPL',
  tlpp: 'TLPP',
  ambos: 'AdvPL & TLPP',
};

const RANK_STYLE: Record<number, { color: string; softBg: string }> = {
  1: { color: 'var(--rank-1)', softBg: 'var(--rank-1-soft)' },
  2: { color: 'var(--rank-2)', softBg: 'var(--rank-2-soft)' },
  3: { color: 'var(--rank-3)', softBg: 'var(--rank-3-soft)' },
  4: { color: 'var(--rank-4)', softBg: 'var(--rank-4-soft)' },
  5: { color: 'var(--rank-5)', softBg: 'var(--rank-5-soft)' },
  6: { color: 'var(--rank-6)', softBg: 'var(--rank-6-soft)' },
};

function matchesFilter(
  topic: RankOverview['topics'][number],
  query: string,
  langFilter: LanguageFilter,
): boolean {
  const langOk =
    langFilter === 'all' || topic.language === langFilter || topic.language === 'ambos';
  if (!langOk) {
    return false;
  }
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return true;
  }
  const tagsText = (topic.tags ?? []).join(' ').toLowerCase();
  return (
    topic.title.toLowerCase().includes(trimmed) ||
    topic.summary.toLowerCase().includes(trimmed) ||
    tagsText.includes(trimmed)
  );
}

/**
 * Mapa completo dos 6 ranks com busca discreta por função/tema, filtro de linguagem
 * e identidade visual própria por rank. Todas as aulas permanecem livres para consulta.
 */
export function RankMap({ ranks, recommendedNextTopic, onSelectTopic }: RankMapProps) {
  const defaultOpenSlug = recommendedNextTopic?.rankSlug ?? ranks[0]?.slug ?? '';
  const [openSlugs, setOpenSlugs] = useState<Set<string>>(() => new Set([defaultOpenSlug]));
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>('all');

  const hasActiveFilter = searchQuery.trim().length > 0 || languageFilter !== 'all';

  const filteredRanks = useMemo(() => {
    return ranks
      .map((rank) => {
        const topics = rank.topics.filter((t) => matchesFilter(t, searchQuery, languageFilter));
        return { ...rank, filteredTopics: topics };
      })
      .filter((rank) => !hasActiveFilter || rank.filteredTopics.length > 0);
  }, [ranks, searchQuery, languageFilter, hasActiveFilter]);

  const totalMatchingTopics = useMemo(
    () => filteredRanks.reduce((sum, rank) => sum + rank.filteredTopics.length, 0),
    [filteredRanks],
  );

  function toggleRank(slug: string) {
    setOpenSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) {
        next.delete(slug);
      } else {
        next.add(slug);
      }
      return next;
    });
  }

  function clearFilters() {
    setSearchQuery('');
    setLanguageFilter('all');
  }

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Trilha de AdvPL &amp; TLPP por Ranks
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          Siga a trilha sugerida ou busque qualquer função e recurso do Protheus livremente. Cada
          aula traz leitura curta, 3 questões e prática no editor.
        </p>
      </div>

      <NextStepCard
        recommended={recommendedNextTopic}
        ranks={ranks}
        onSelectTopic={onSelectTopic}
      />

      <section aria-labelledby="todos-ranks-titulo" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="todos-ranks-titulo" className="text-base font-semibold text-[var(--text-primary)]">
            Hierarquia completa de ranks (Ferro ao Diamante)
          </h2>

          {/* Barra discreta de busca rápida e filtro apenas na visão de mapa */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar função, classe ou tema..."
                aria-label="Buscar aula ou função AdvPL e TLPP"
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div
              role="group"
              aria-label="Filtrar por linguagem"
              className="inline-flex rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
            >
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'advpl', label: 'AdvPL' },
                  { id: 'tlpp', label: 'TLPP' },
                ] as const
              ).map((item) => {
                const active = languageFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLanguageFilter(item.id)}
                    className={`min-h-[36px] rounded-[var(--radius-sm)] px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {hasActiveFilter && (
          <div
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]"
          >
            <span>
              {totalMatchingTopics === 0
                ? 'Nenhuma aula corresponde ao filtro atual.'
                : `${totalMatchingTopics} aula(s) encontrada(s).`}
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpar filtros</span>
            </button>
          </div>
        )}

        <div className="space-y-3">
          {filteredRanks.map((rank) => {
            const isOpen = hasActiveFilter || openSlugs.has(rank.slug);
            const panelId = `rank-panel-${rank.slug}`;
            const allDone = rank.totalTopics > 0 && rank.completedTopics === rank.totalTopics;
            const rankTheme = RANK_STYLE[rank.rankOrder] ?? {
              color: 'var(--accent-primary)',
              softBg: 'var(--accent-soft)',
            };
            const progressPct =
              rank.totalTopics > 0
                ? Math.round((rank.completedTopics / rank.totalTopics) * 100)
                : 0;

            return (
              <div
                key={rank.slug}
                style={{ borderLeftColor: rankTheme.color }}
                className="overflow-hidden rounded-[var(--radius-lg)] border border-l-4 border-[var(--border-default)] bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleRank(rank.slug)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--bg-subtle)]"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-bold text-[var(--text-primary)]">
                        {rank.title}
                      </span>
                      <span
                        style={{
                          color: rankTheme.color,
                          backgroundColor: rankTheme.softBg,
                        }}
                        className="rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2.5 py-0.5 text-xs font-semibold"
                      >
                        {rank.badge}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{rank.subtitle}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden flex-col items-end gap-1 sm:flex">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          allDone
                            ? 'text-[var(--status-success-text)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {rank.completedTopics}/{rank.totalTopics} concluídos
                      </span>
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${progressPct}%`,
                            backgroundColor: allDone
                              ? 'var(--status-success-text)'
                              : rankTheme.color,
                          }}
                        />
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div id={panelId} className="border-t border-[var(--border-default)] bg-[var(--bg-page)] p-3 sm:p-4">
                    <ul className="space-y-2.5">
                      {rank.filteredTopics.map((topic) => {
                        const isRecommended = recommendedNextTopic?.topicSlug === topic.slug;

                        return (
                          <li key={topic.slug}>
                            <button
                              type="button"
                              onClick={() => onSelectTopic(topic.slug)}
                              className={`flex min-h-[44px] w-full flex-col justify-between gap-3 rounded-[var(--radius-md)] border p-4 text-left transition-colors sm:flex-row sm:items-center ${
                                isRecommended
                                  ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                                  : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                {topic.completed ? (
                                  <CheckCircle2
                                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-success-text)]"
                                    aria-label="Concluído"
                                  />
                                ) : (
                                  <Circle
                                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--border-strong)]"
                                    aria-label="Pendente"
                                  />
                                )}
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      {topic.topicOrder}. {topic.title}
                                    </span>
                                    {isRecommended && (
                                      <span className="rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                                        Recomendado
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-[var(--text-secondary)]">
                                    {topic.summary}
                                  </p>
                                  {topic.tags && topic.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                      {topic.tags.slice(0, 4).map((tag) => (
                                        <span
                                          key={tag}
                                          className="rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-code)] px-2 py-0.5 font-mono text-[11px] text-[var(--syn-directive)]"
                                        >
                                          {tag}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 text-xs sm:pl-0">
                                <span className="rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 py-1 font-medium text-[var(--text-primary)]">
                                  {LANGUAGE_LABEL[topic.language]}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                  {topic.estimatedMinutes} min
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
