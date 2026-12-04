import { rank1 } from './rank1.js';
import { rank1ExtraTopics } from './rank1Extra.js';
import { rank2 } from './rank2.js';
import { rank2ExtraTopics } from './rank2Extra.js';
import { rank3 } from './rank3.js';
import { rank3ExtraTopics } from './rank3Extra.js';
import { rank4 } from './rank4.js';
import { rank4ExtraTopics } from './rank4Extra.js';
import { rank5 } from './rank5.js';
import { rank5ExtraTopics } from './rank5Extra.js';
import { rank6 } from './rank6.js';
import { rank6ExtraTopics } from './rank6Extra.js';
import type { RankDefinition, TopicDefinition, QuestionDefinition, ExerciseDefinition } from './types.js';

// Catálogo completo em ordem hierárquica de ranks (6 ranks, 36 aulas, 108 questões, 36 exercícios)
export const CURRICULUM_RANKS: readonly RankDefinition[] = [
  { ...rank1, topics: [...rank1.topics, ...rank1ExtraTopics] },
  { ...rank2, topics: [...rank2.topics, ...rank2ExtraTopics] },
  { ...rank3, topics: [...rank3.topics, ...rank3ExtraTopics] },
  { ...rank4, topics: [...rank4.topics, ...rank4ExtraTopics] },
  { ...rank5, topics: [...rank5.topics, ...rank5ExtraTopics] },
  { ...rank6, topics: [...rank6.topics, ...rank6ExtraTopics] },
];

export interface IndexedTopic {
  rank: RankDefinition;
  topic: TopicDefinition;
}

export interface IndexedQuestion {
  rank: RankDefinition;
  topic: TopicDefinition;
  question: QuestionDefinition;
}

export interface IndexedExercise {
  rank: RankDefinition;
  topic: TopicDefinition;
  exercise: ExerciseDefinition;
}

export * from './types.js';
