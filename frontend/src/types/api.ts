// Contratos de dados da API local Jornadas.dev (espelho estrito de backend/src/views/apiViews.ts)

export type TopicLanguage = 'advpl' | 'tlpp' | 'ambos';
export type ExerciseLanguage = 'advpl' | 'tlpp';

export interface RankTopicSummary {
  slug: string;
  topicOrder: number;
  title: string;
  language: TopicLanguage;
  estimatedMinutes: number;
  summary: string;
  tags: string[];
  readingDone: boolean;
  questionsDone: boolean;
  practiceDone: boolean;
  completed: boolean;
}

export interface RankOverview {
  slug: string;
  rankOrder: number;
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  completedTopics: number;
  totalTopics: number;
  topics: RankTopicSummary[];
}

export interface RecommendedTopic {
  rankSlug: string;
  rankTitle: string;
  topicSlug: string;
  topicTitle: string;
  estimatedMinutes: number;
}

export interface RanksResponse {
  totalTopics: number;
  completedTopics: number;
  recommendedNextTopic: RecommendedTopic | null;
  ranks: RankOverview[];
}

export interface ReadingCard {
  id: string;
  title: string;
  body: string;
  codeExample?: string;
  tip?: string;
}

export interface TopicQuestion {
  id: number;
  questionOrder: number;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
}

export interface TopicExercise {
  id: number;
  title: string;
  language: ExerciseLanguage;
  fileExtension: '.prw' | '.tlpp';
  instructions: string[];
  starterCode: string;
  hints: [string, string, string];
  solutionCode: string;
}

export interface TopicDetailResponse {
  rank: {
    slug: string;
    rankOrder: number;
    title: string;
    badge: string;
  };
  topic: {
    slug: string;
    topicOrder: number;
    title: string;
    language: TopicLanguage;
    estimatedMinutes: number;
    summary: string;
    tags: string[];
    readingCards: ReadingCard[];
    questions: TopicQuestion[];
    exercise: TopicExercise;
  };
  progress: {
    readingDone: boolean;
    questionsDone: boolean;
    practiceDone: boolean;
    answeredQuestionIds: number[];
    lastCode: string | null;
  };
}

export interface QuestionAnswerResponse {
  questionId: number;
  isCorrect: boolean;
  explanation: string;
  questionsDone: boolean;
}

export interface CheckItemResult {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

export interface SonarAlert {
  ruleId: string;
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR' | 'INFO';
  title: string;
  message: string;
}

export interface ExerciseValidationResponse {
  passed: boolean;
  summary: string;
  checks: CheckItemResult[];
  sonarAlerts: SonarAlert[];
  gentleTip: string;
  practiceDone: boolean;
}

export interface HealthResponse {
  status: string;
  persistenceMode: 'supabase' | 'local-fallback';
  ranksCount: number;
  topicsCount: number;
}
