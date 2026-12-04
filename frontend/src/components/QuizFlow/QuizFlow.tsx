import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import type { QuestionAnswerResponse, TopicLanguage, TopicQuestion } from '../../types/api';
import { CodeBlock } from '../Common/CodeBlock';

interface QuizFlowProps {
  questions: TopicQuestion[];
  language?: TopicLanguage;
  answeredQuestionIds: number[];
  questionsDone: boolean;
  onSubmitAnswer: (questionId: number, selectedIndex: number) => Promise<QuestionAnswerResponse>;
  onGoToPractice: () => void;
}

/**
 * Fluxo de questões focado em 1 pergunta por vez, com feedback calmo em âmbar
 * quando precisa ajustar e zero punições por tentar novamente.
 */
export function QuizFlow({
  questions,
  language = 'advpl',
  answeredQuestionIds,
  questionsDone,
  onSubmitAnswer,
  onGoToPractice,
}: QuizFlowProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resultsByQuestion, setResultsByQuestion] = useState<
    Record<number, QuestionAnswerResponse>
  >({});

  const current = questions[questionIndex];
  if (!current) {
    return null;
  }

  const currentResult = resultsByQuestion[current.id];
  const alreadyAnsweredCorrectly =
    answeredQuestionIds.includes(current.id) || Boolean(currentResult?.isCorrect);
  const isLast = questionIndex === questions.length - 1;

  async function handleConfirmAnswer() {
    if (selectedOption === null || !current) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await onSubmitAnswer(current.id, selectedOption);
      setResultsByQuestion((prev) => ({ ...prev, [current.id]: response }));
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erro ao enviar resposta.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSelectQuestion(nextIdx: number) {
    setQuestionIndex(nextIdx);
    setSelectedOption(null);
    setSubmitError(null);
  }

  return (
    <section aria-labelledby="questao-titulo" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--text-secondary)]">
        <span className="font-mono">
          Questão {questionIndex + 1} de {questions.length}
        </span>

        <div className="flex items-center gap-2">
          {questions.map((q, idx) => {
            const done = answeredQuestionIds.includes(q.id) || resultsByQuestion[q.id]?.isCorrect;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuestion(idx)}
                aria-label={`Ir para questão ${idx + 1}${done ? ' (concluída)' : ''}`}
                className={`min-h-[40px] min-w-[40px] rounded-[var(--radius-sm)] border px-2.5 text-xs font-semibold ${
                  idx === questionIndex
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : done
                      ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                Q{idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <fieldset className="space-y-4">
          <legend id="questao-titulo" className="text-lg font-bold text-[var(--text-primary)]">
            {current.prompt}
          </legend>

          {current.codeSnippet && (
            <CodeBlock
              code={current.codeSnippet}
              language={language}
              title="Trecho analisado"
              compact
            />
          )}

          <div className="space-y-2.5">
            {current.options.map((optionText, idx) => {
              const inputId = `q-${current.id}-opt-${idx}`;
              const isSelected = selectedOption === idx;
              return (
                <label
                  key={inputId}
                  htmlFor={inputId}
                  className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border p-3.5 text-sm transition-colors ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={`question-${current.id}`}
                    checked={isSelected}
                    onChange={() => setSelectedOption(idx)}
                    className="h-4 w-4 accent-[var(--accent-primary)]"
                  />
                  <span>{optionText}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={selectedOption === null || submitting}
            onClick={() => void handleConfirmAnswer()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submitting ? 'Verificando...' : 'Confirmar resposta'}
          </button>

          {alreadyAnsweredCorrectly && !isLast && (
            <button
              type="button"
              onClick={() => handleSelectQuestion(questionIndex + 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <span>Próxima questão</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {(questionsDone || (alreadyAnsweredCorrectly && isLast)) && (
            <button
              type="button"
              onClick={onGoToPractice}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent-primary)] hover:opacity-90"
            >
              <span>Ir para a prática no editor</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {submitError && (
          <p role="alert" className="text-sm font-medium text-[var(--status-warm-text)]">
            {submitError}
          </p>
        )}

        <div aria-live="polite">
          {currentResult && (
            <div
              className={`rounded-[var(--radius-md)] border p-4 text-sm ${
                currentResult.isCorrect
                  ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                  : 'border-[var(--status-warm-border)] bg-[var(--status-warm-bg)] text-[var(--status-warm-text)]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {currentResult.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <div className="space-y-1">
                  <p className="font-bold">
                    {currentResult.isCorrect
                      ? 'Resposta certa!'
                      : 'Ainda não foi essa — sem problema, veja o porquê e tente outra opção:'}
                  </p>
                  <p>{currentResult.explanation}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
