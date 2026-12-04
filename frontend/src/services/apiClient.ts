import type {
  ExerciseValidationResponse,
  HealthResponse,
  QuestionAnswerResponse,
  RanksResponse,
  TopicDetailResponse,
} from '../types/api';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = 'Não foi possível comunicar com o servidor local.';
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) {
        message = errBody.error;
      }
    } catch {
      // Mantém mensagem amigável padrão se o corpo não for JSON
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

// Cliente HTTP enxuto para conversar exclusivamente com a API local Fastify
export const apiClient = {
  getRanks(): Promise<RanksResponse> {
    return requestJson<RanksResponse>('/api/ranks');
  },

  getTopic(slug: string): Promise<TopicDetailResponse> {
    return requestJson<TopicDetailResponse>(`/api/topics/${encodeURIComponent(slug)}`);
  },

  answerQuestion(questionId: number, selectedIndex: number): Promise<QuestionAnswerResponse> {
    return requestJson<QuestionAnswerResponse>(`/api/questions/${questionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ selectedIndex }),
    });
  },

  validateExercise(exerciseId: number, code: string): Promise<ExerciseValidationResponse> {
    return requestJson<ExerciseValidationResponse>(`/api/exercises/${exerciseId}/validate`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  updateProgress(
    slug: string,
    patch: { readingDone?: boolean; lastCode?: string | null },
  ): Promise<void> {
    return requestJson<void>(`/api/progress/${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  getHealth(): Promise<HealthResponse> {
    return requestJson<HealthResponse>('/api/health');
  },
};
