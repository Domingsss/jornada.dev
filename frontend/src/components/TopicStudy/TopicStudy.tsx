import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Code2, FileText, HelpCircle } from 'lucide-react';
import type {
  ExerciseValidationResponse,
  QuestionAnswerResponse,
  TopicDetailResponse,
} from '../../types/api';
import { ReadingDeck } from '../ReadingDeck/ReadingDeck';
import { QuizFlow } from '../QuizFlow/QuizFlow';
import { CodePractice } from '../CodePractice/CodePractice';

export type StudyStep = 'reading' | 'questions' | 'practice';

interface TopicStudyProps {
  detail: TopicDetailResponse;
  theme: 'light' | 'dark';
  onBackToMap: () => void;
  onCompleteReading: (slug: string) => Promise<void>;
  onAnswerQuestion: (questionId: number, selectedIndex: number) => Promise<QuestionAnswerResponse>;
  onValidateExercise: (exerciseId: number, code: string) => Promise<ExerciseValidationResponse>;
  onStepChange?: (step: StudyStep) => void;
}

const RANK_COLOR: Record<number, { color: string; softBg: string }> = {
  1: { color: 'var(--rank-1)', softBg: 'var(--rank-1-soft)' },
  2: { color: 'var(--rank-2)', softBg: 'var(--rank-2-soft)' },
  3: { color: 'var(--rank-3)', softBg: 'var(--rank-3-soft)' },
  4: { color: 'var(--rank-4)', softBg: 'var(--rank-4-soft)' },
  5: { color: 'var(--rank-5)', softBg: 'var(--rank-5-soft)' },
  6: { color: 'var(--rank-6)', softBg: 'var(--rank-6-soft)' },
};

/**
 * Área de estudo limpa de uma aula (zero busca/distrações), mantendo estritamente
 * 1 etapa visível por vez (Leitura -> Questões -> Prática).
 */
export function TopicStudy({
  detail,
  theme,
  onBackToMap,
  onCompleteReading,
  onAnswerQuestion,
  onValidateExercise,
  onStepChange,
}: TopicStudyProps) {
  const [step, setStep] = useState<StudyStep>('reading');
  const { rank, topic, progress } = detail;

  useEffect(() => {
    setStep('reading');
  }, [topic.slug]);

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const rankStyle = RANK_COLOR[rank.rankOrder] ?? {
    color: 'var(--accent-primary)',
    softBg: 'var(--accent-soft)',
  };

  const steps: { id: StudyStep; label: string; done: boolean; icon: typeof FileText }[] = [
    { id: 'reading', label: '1. Leitura', done: progress.readingDone, icon: FileText },
    { id: 'questions', label: '2. Questões', done: progress.questionsDone, icon: HelpCircle },
    { id: 'practice', label: '3. Prática', done: progress.practiceDone, icon: Code2 },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] px-2 text-sm font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar ao Mapa de Ranks</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
          <span
            style={{ color: rankStyle.color, backgroundColor: rankStyle.softBg }}
            className="rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2.5 py-0.5"
          >
            {rank.title} ({rank.badge})
          </span>
          <span>·</span>
          <span>~{topic.estimatedMinutes} min</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {topic.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{topic.summary}</p>
      </div>

      {/* Stepper acessível para navegar livremente entre as 3 etapas */}
      <nav aria-label="Etapas do tópico" className="grid grid-cols-3 gap-2">
        {steps.map((item) => {
          const Icon = item.icon;
          const isCurrent = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => setStep(item.id)}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-sm font-semibold transition-colors ${
                isCurrent
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                  : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {item.done ? (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {step === 'reading' && (
        <ReadingDeck
          cards={topic.readingCards}
          language={topic.language}
          readingDone={progress.readingDone}
          onCompleteReading={() => onCompleteReading(topic.slug)}
          onGoToQuestions={() => setStep('questions')}
        />
      )}

      {step === 'questions' && (
        <QuizFlow
          questions={topic.questions}
          language={topic.language}
          answeredQuestionIds={progress.answeredQuestionIds}
          questionsDone={progress.questionsDone}
          onSubmitAnswer={onAnswerQuestion}
          onGoToPractice={() => setStep('practice')}
        />
      )}

      {step === 'practice' && (
        <CodePractice
          exercise={topic.exercise}
          savedCode={progress.lastCode}
          practiceDone={progress.practiceDone}
          theme={theme}
          onValidateCode={onValidateExercise}
        />
      )}
    </div>
  );
}
