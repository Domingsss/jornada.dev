import type { RankDefinition, TopicDefinition } from '../models/curriculum/types.js';
import type { TopicProgressRecord } from '../models/progressRepository.js';
import type { ValidationResult } from '../models/advplValidator.js';

export interface RankTopicSummaryDto {
  slug: string;
  topicOrder: number;
  title: string;
  language: TopicDefinition['language'];
  estimatedMinutes: number;
  summary: string;
  tags: string[];
  readingDone: boolean;
  questionsDone: boolean;
  practiceDone: boolean;
  completed: boolean;
}

export interface RankOverviewDto {
  slug: string;
  rankOrder: number;
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  completedTopics: number;
  totalTopics: number;
  topics: RankTopicSummaryDto[];
}

export interface RecommendedTopicDto {
  rankSlug: string;
  rankTitle: string;
  topicSlug: string;
  topicTitle: string;
  estimatedMinutes: number;
}

export interface RanksResponseDto {
  totalTopics: number;
  completedTopics: number;
  recommendedNextTopic: RecommendedTopicDto | null;
  ranks: RankOverviewDto[];
}

/**
 * Formata o panorama de ranks sem expor estruturas internas ou soluções antecipadas.
 */
export function formatRanksOverview(
  ranks: readonly RankDefinition[],
  progressMap: Map<string, TopicProgressRecord>,
): RanksResponseDto {
  let totalTopics = 0;
  let completedTopicsCount = 0;
  let recommendedNextTopic: RecommendedTopicDto | null = null;

  const formattedRanks: RankOverviewDto[] = ranks.map((rank) => {
    let rankCompleted = 0;

    const formattedTopics: RankTopicSummaryDto[] = rank.topics.map((topic) => {
      totalTopics += 1;
      const progress = progressMap.get(topic.slug);
      const readingDone = progress?.readingDone ?? false;
      const questionsDone = progress?.questionsDone ?? false;
      const practiceDone = progress?.practiceDone ?? false;
      const completed = readingDone && questionsDone && practiceDone;

      if (completed) {
        rankCompleted += 1;
        completedTopicsCount += 1;
      } else if (!recommendedNextTopic) {
        recommendedNextTopic = {
          rankSlug: rank.slug,
          rankTitle: rank.title,
          topicSlug: topic.slug,
          topicTitle: topic.title,
          estimatedMinutes: topic.estimatedMinutes,
        };
      }

      return {
        slug: topic.slug,
        topicOrder: topic.topicOrder,
        title: topic.title,
        language: topic.language,
        estimatedMinutes: topic.estimatedMinutes,
        summary: topic.summary,
        tags: topic.tags,
        readingDone,
        questionsDone,
        practiceDone,
        completed,
      };
    });

    return {
      slug: rank.slug,
      rankOrder: rank.rankOrder,
      title: rank.title,
      badge: rank.badge,
      subtitle: rank.subtitle,
      description: rank.description,
      completedTopics: rankCompleted,
      totalTopics: rank.topics.length,
      topics: formattedTopics,
    };
  });

  return {
    totalTopics,
    completedTopics: completedTopicsCount,
    recommendedNextTopic,
    ranks: formattedRanks,
  };
}

/**
 * Formata os dados de um tópico para estudo ativo.
 * Omitimos `correctIndex` das questões para que a correção aconteça somente no servidor.
 */
export function formatTopicDetail(
  rank: RankDefinition,
  topic: TopicDefinition,
  progress: TopicProgressRecord | null,
) {
  return {
    rank: {
      slug: rank.slug,
      rankOrder: rank.rankOrder,
      title: rank.title,
      badge: rank.badge,
    },
    topic: {
      slug: topic.slug,
      topicOrder: topic.topicOrder,
      title: topic.title,
      language: topic.language,
      estimatedMinutes: topic.estimatedMinutes,
      summary: topic.summary,
      tags: topic.tags,
      readingCards: topic.readingCards,
      questions: topic.questions.map((q) => ({
        id: q.id,
        questionOrder: q.questionOrder,
        prompt: q.prompt,
        ...(q.codeSnippet !== undefined ? { codeSnippet: q.codeSnippet } : {}),
        options: q.options,
      })),
      exercise: {
        id: topic.exercise.id,
        title: topic.exercise.title,
        language: topic.exercise.language,
        fileExtension: topic.exercise.fileExtension,
        instructions: topic.exercise.instructions,
        starterCode: topic.exercise.starterCode,
        hints: topic.exercise.hints,
        solutionCode: topic.exercise.solutionCode,
      },
    },
    progress: {
      readingDone: progress?.readingDone ?? false,
      questionsDone: progress?.questionsDone ?? false,
      practiceDone: progress?.practiceDone ?? false,
      answeredQuestionIds: progress?.answeredQuestionIds ?? [],
      lastCode: progress?.lastCode ?? null,
    },
  };
}

export function formatQuestionResult(
  questionId: number,
  isCorrect: boolean,
  explanation: string,
  allQuestionsCompleted: boolean,
) {
  return {
    questionId,
    isCorrect,
    explanation,
    questionsDone: allQuestionsCompleted,
  };
}

export function formatValidationResult(result: ValidationResult, practiceDone: boolean) {
  return {
    ...result,
    practiceDone,
  };
}
