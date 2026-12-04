import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb } from 'lucide-react';
import type { ReadingCard, TopicLanguage } from '../../types/api';
import { CodeBlock } from '../Common/CodeBlock';

interface ReadingDeckProps {
  cards: ReadingCard[];
  language?: TopicLanguage;
  readingDone: boolean;
  onCompleteReading: () => Promise<void>;
  onGoToQuestions: () => void;
}

/**
 * Apresenta um micro-cartão de leitura por vez para manter foco e calma (TDA),
 * com exemplos destacados pelo CodeBlock leve.
 */
export function ReadingDeck({
  cards,
  language = 'advpl',
  readingDone,
  onCompleteReading,
  onGoToQuestions,
}: ReadingDeckProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const current = cards[cardIndex];
  if (!current) {
    return null;
  }

  const isFirst = cardIndex === 0;
  const isLast = cardIndex === cards.length - 1;

  async function handleFinishReading() {
    setSaving(true);
    try {
      if (!readingDone) {
        await onCompleteReading();
      }
      onGoToQuestions();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="leitura-cartao-titulo" className="space-y-6">
      <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
        <span className="font-mono">
          Cartão {cardIndex + 1} de {cards.length}
        </span>
        {readingDone && (
          <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-2.5 py-1 text-[var(--status-success-text)]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Leitura concluída
          </span>
        )}
      </div>

      {/* Barra visual discreta para situar progresso sem cronômetro */}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-200"
          style={{ width: `${Math.round(((cardIndex + 1) / cards.length) * 100)}%` }}
        />
      </div>

      <article className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <h2 id="leitura-cartao-titulo" className="text-xl font-bold text-[var(--text-primary)]">
          {current.title}
        </h2>

        <p className="text-base leading-relaxed text-[var(--text-primary)]">{current.body}</p>

        {current.codeExample && (
          <CodeBlock
            code={current.codeExample}
            language={language}
            title="Exemplo prático"
          />
        )}

        {current.tip && (
          <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 text-sm text-[var(--text-primary)]">
            <Lightbulb
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <p>{current.tip}</p>
          </div>
        )}
      </article>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Cartão anterior</span>
        </button>

        {!isLast ? (
          <button
            type="button"
            onClick={() => setCardIndex((prev) => Math.min(cards.length - 1, prev + 1))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-5 py-2 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
          >
            <span>Próximo cartão</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleFinishReading()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-5 py-2 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
          >
            <span>{saving ? 'Salvando...' : 'Ir para as questões'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
