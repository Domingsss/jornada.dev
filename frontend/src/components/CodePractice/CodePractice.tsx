import { Suspense, lazy, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileCode2,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { ExerciseValidationResponse, TopicExercise } from '../../types/api';
import { CodeBlock } from '../Common/CodeBlock';

// Carrega o chunk do CodeMirror 6 apenas quando o usuário entra na aba Prática
const LazyAdvplEditor = lazy(() => import('./AdvplEditor'));

interface CodePracticeProps {
  exercise: TopicExercise;
  savedCode: string | null;
  practiceDone: boolean;
  theme: 'light' | 'dark';
  onValidateCode: (exerciseId: number, code: string) => Promise<ExerciseValidationResponse>;
}

/**
 * Área de prática ativa em layout split-screen no desktop (instruções/dicas à esquerda,
 * editor CodeMirror + console de saída à direita) e feedback calmo baseado no SonarQube TOTVS.
 */
export function CodePractice({
  exercise,
  savedCode,
  practiceDone,
  theme,
  onValidateCode,
}: CodePracticeProps) {
  const [code, setCode] = useState<string>(savedCode ?? exercise.starterCode);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validation, setValidation] = useState<ExerciseValidationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setCode(savedCode ?? exercise.starterCode);
    setRevealedHints(0);
    setShowSolution(false);
    setValidation(null);
    setErrorMsg(null);
  }, [exercise.id, exercise.starterCode, savedCode]);

  async function handleValidate() {
    setValidating(true);
    setErrorMsg(null);
    try {
      const response = await onValidateCode(exercise.id, code);
      setValidation(response);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao validar o código.');
    } finally {
      setValidating(false);
    }
  }

  function handleReset() {
    setCode(exercise.starterCode);
    setValidation(null);
    setErrorMsg(null);
  }

  function handleRevealNextHint() {
    setRevealedHints((prev) => Math.min(exercise.hints.length, prev + 1));
  }

  const ideLang = exercise.language === 'tlpp' ? 'tlpp' : 'advpl';

  return (
    <section aria-labelledby="pratica-titulo" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Painel esquerdo: objetivo, checklist, dicas graduais e referência */}
      <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              Prática em {exercise.language.toUpperCase()} ({exercise.fileExtension})
            </p>
            <h2 id="pratica-titulo" className="mt-0.5 text-lg font-bold text-[var(--text-primary)]">
              {exercise.title}
            </h2>
          </div>

          {practiceDone && (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success-text)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Prática concluída
            </span>
          )}
        </div>

        <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--text-primary)]">
          {exercise.instructions.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            disabled={revealedHints >= exercise.hints.length}
            onClick={handleRevealNextHint}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-45"
          >
            <HelpCircle className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              Pedir dica ({revealedHints}/{exercise.hints.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSolution((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>{showSolution ? 'Ocultar solução' : 'Ver solução'}</span>
          </button>
        </div>

        {revealedHints > 0 && (
          <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 text-sm text-[var(--text-primary)]">
            <p className="font-semibold">Dicas graduais:</p>
            <ol className="list-decimal space-y-1.5 pl-5">
              {exercise.hints.slice(0, revealedHints).map((hint, idx) => (
                <li key={idx}>{hint}</li>
              ))}
            </ol>
          </div>
        )}

        {showSolution && (
          <CodeBlock
            code={exercise.solutionCode}
            language={ideLang}
            title={`solucao${exercise.fileExtension}`}
            compact
          />
        )}
      </div>

      {/* Painel direito: barra IDE, editor CodeMirror e console de validação */}
      <div className="space-y-4 lg:col-span-7">
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-code)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <FileCode2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="font-mono">exercicio{exercise.fileExtension}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resetar</span>
              </button>

              <button
                type="button"
                disabled={validating}
                onClick={() => void handleValidate()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-3.5 py-1 text-xs font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{validating ? 'Validando...' : 'Validar código'}</span>
              </button>
            </div>
          </div>

          <Suspense
            fallback={
              <textarea
                aria-label={`Editor de código ${exercise.title}`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={12}
                className="w-full bg-[var(--bg-code)] p-4 font-mono text-sm text-[var(--text-primary)]"
              />
            }
          >
            <LazyAdvplEditor
              value={code}
              onChange={setCode}
              theme={theme}
              ariaLabel={`Editor de código ${exercise.title}`}
            />
          </Suspense>

          <div className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-xs text-[var(--text-secondary)]">
            Dica de teclado (WCAG): pressione <kbd className="rounded border px-1">Esc</kbd> e depois{' '}
            <kbd className="rounded border px-1">Tab</kbd> para sair do editor com o teclado.
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="text-sm font-medium text-[var(--status-warm-text)]">
            {errorMsg}
          </p>
        )}

        <div aria-live="polite">
          {validation && (
            <div
              className={`space-y-4 rounded-[var(--radius-lg)] border p-5 text-sm ${
                validation.passed
                  ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                  : 'border-[var(--status-warm-border)] bg-[var(--status-warm-bg)] text-[var(--status-warm-text)]'
              }`}
            >
              <div>
                <p className="font-bold">{validation.summary}</p>
                <p className="mt-1">{validation.gentleTip}</p>
              </div>

              {validation.checks.length > 0 && (
                <ul className="space-y-1.5">
                  {validation.checks.map((item) => (
                    <li key={item.id} className="flex items-start gap-2">
                      <span className="font-bold" aria-hidden="true">
                        {item.passed ? '✓' : '•'}
                      </span>
                      <div>
                        <span className="font-semibold">{item.label}</span>
                        {!item.passed && <span className="block text-xs">{item.hint}</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {validation.sonarAlerts.length > 0 && (
                <div className="space-y-2 border-t border-current/20 pt-3">
                  <p className="inline-flex items-center gap-1.5 font-semibold">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    <span>Alertas TOTVS / SonarQube encontrados:</span>
                  </p>
                  <ul className="space-y-1.5">
                    {validation.sonarAlerts.map((alert, idx) => (
                      <li key={`${alert.ruleId}-${idx}`} className="text-xs">
                        <strong>
                          [{alert.ruleId} · {alert.severity}]
                        </strong>{' '}
                        {alert.title} — {alert.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
