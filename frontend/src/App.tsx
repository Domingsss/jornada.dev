import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/Layout/AppShell';
import { RankMap } from './components/RankMap/RankMap';
import { TopicStudy, type StudyStep } from './components/TopicStudy/TopicStudy';
import { EmptyState, ErrorBanner, LoadingSkeleton } from './components/Common/FeedbackStates';
import { apiClient } from './services/apiClient';
import type {
  ExerciseValidationResponse,
  QuestionAnswerResponse,
  RanksResponse,
  TopicDetailResponse,
} from './types/api';

function resolveInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') {
    return 'dark';
  }
  const stored = window.localStorage.getItem('jornadas-theme');
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  return 'dark';
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(resolveInitialTheme);
  const [ranksData, setRanksData] = useState<RanksResponse | null>(null);
  const [activeTopic, setActiveTopic] = useState<TopicDetailResponse | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [studyStep, setStudyStep] = useState<StudyStep>('reading');
  const [persistenceMode, setPersistenceMode] = useState<'supabase' | 'local-fallback' | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('jornadas-theme', theme);
  }, [theme]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [ranks, health] = await Promise.all([apiClient.getRanks(), apiClient.getHealth()]);
      setRanksData(ranks);
      setPersistenceMode(health.persistenceMode);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao carregar trilha de ranks.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTopic = useCallback(async (slug: string) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const detail = await apiClient.getTopic(slug);
      setActiveTopic(detail);
      setSelectedSlug(slug);
      setStudyStep('reading');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao abrir tópico.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function handleBackToMap() {
    setActiveTopic(null);
    setSelectedSlug(null);
    setStudyStep('reading');
    await loadOverview();
  }

  async function handleCompleteReading(slug: string) {
    await apiClient.updateProgress(slug, { readingDone: true });
    setActiveTopic((prev) =>
      prev && prev.topic.slug === slug
        ? { ...prev, progress: { ...prev.progress, readingDone: true } }
        : prev,
    );
  }

  async function handleAnswerQuestion(
    questionId: number,
    selectedIndex: number,
  ): Promise<QuestionAnswerResponse> {
    const result = await apiClient.answerQuestion(questionId, selectedIndex);
    if (result.isCorrect) {
      setActiveTopic((prev) => {
        if (!prev) {
          return prev;
        }
        const nextIds = Array.from(new Set([...prev.progress.answeredQuestionIds, questionId]));
        return {
          ...prev,
          progress: {
            ...prev.progress,
            answeredQuestionIds: nextIds,
            questionsDone: result.questionsDone,
          },
        };
      });
    }
    return result;
  }

  async function handleValidateExercise(
    exerciseId: number,
    code: string,
  ): Promise<ExerciseValidationResponse> {
    const result = await apiClient.validateExercise(exerciseId, code);
    setActiveTopic((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        progress: {
          ...prev.progress,
          lastCode: code,
          practiceDone: result.practiceDone,
        },
      };
    });
    return result;
  }

  return (
    <AppShell
      totalTopics={ranksData?.totalTopics ?? 0}
      completedTopics={ranksData?.completedTopics ?? 0}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      onGoHome={() => void handleBackToMap()}
      showHomeButton={activeTopic !== null}
      persistenceMode={persistenceMode}
      wideLayout={activeTopic !== null && studyStep === 'practice'}
    >
      {loading && <LoadingSkeleton />}

      {!loading && errorMessage && (
        <ErrorBanner
          message={errorMessage}
          onRetry={() => (selectedSlug ? void loadTopic(selectedSlug) : void loadOverview())}
        />
      )}

      {!loading && !errorMessage && activeTopic && (
        <TopicStudy
          detail={activeTopic}
          theme={theme}
          onBackToMap={() => void handleBackToMap()}
          onCompleteReading={handleCompleteReading}
          onAnswerQuestion={handleAnswerQuestion}
          onValidateExercise={handleValidateExercise}
          onStepChange={setStudyStep}
        />
      )}

      {!loading && !errorMessage && !activeTopic && ranksData && ranksData.ranks.length === 0 && (
        <EmptyState
          title="Nenhum rank encontrado"
          description="Não encontramos módulos cadastrados no servidor local."
          actionLabel="Recarregar"
          onAction={() => void loadOverview()}
        />
      )}

      {!loading && !errorMessage && !activeTopic && ranksData && ranksData.ranks.length > 0 && (
        <RankMap
          ranks={ranksData.ranks}
          recommendedNextTopic={ranksData.recommendedNextTopic}
          onSelectTopic={(slug) => void loadTopic(slug)}
        />
      )}
    </AppShell>
  );
}

export default App;
