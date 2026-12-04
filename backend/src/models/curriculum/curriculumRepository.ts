import {
  CURRICULUM_RANKS,
  type IndexedExercise,
  type IndexedQuestion,
  type IndexedTopic,
  type RankDefinition,
} from './index.js';

// Mantém índices em memória (O(1)) para eliminar buscas lineares repetidas por requisição
export class CurriculumRepository {
  private readonly ranks: readonly RankDefinition[];
  private readonly topicBySlug = new Map<string, IndexedTopic>();
  private readonly questionById = new Map<number, IndexedQuestion>();
  private readonly exerciseById = new Map<number, IndexedExercise>();
  private readonly orderedTopics: IndexedTopic[] = [];

  constructor(ranks: readonly RankDefinition[] = CURRICULUM_RANKS) {
    this.ranks = ranks;

    for (const rank of ranks) {
      for (const topic of rank.topics) {
        const indexedTopic: IndexedTopic = { rank, topic };
        this.topicBySlug.set(topic.slug, indexedTopic);
        this.orderedTopics.push(indexedTopic);

        for (const question of topic.questions) {
          this.questionById.set(question.id, { rank, topic, question });
        }

        this.exerciseById.set(topic.exercise.id, {
          rank,
          topic,
          exercise: topic.exercise,
        });
      }
    }
  }

  getAllRanks(): readonly RankDefinition[] {
    return this.ranks;
  }

  getOrderedTopics(): readonly IndexedTopic[] {
    return this.orderedTopics;
  }

  findTopicBySlug(slug: string): IndexedTopic | null {
    return this.topicBySlug.get(slug) ?? null;
  }

  findQuestionById(id: number): IndexedQuestion | null {
    return this.questionById.get(id) ?? null;
  }

  findExerciseById(id: number): IndexedExercise | null {
    return this.exerciseById.get(id) ?? null;
  }

  // Mapeia IDs das questões para o slug da aula para hidratar acertos vindos do Supabase
  getQuestionTopicMap(): Map<number, string> {
    const map = new Map<number, string>();
    for (const [questionId, indexed] of this.questionById.entries()) {
      map.set(questionId, indexed.topic.slug);
    }
    return map;
  }
}
