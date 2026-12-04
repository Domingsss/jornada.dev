// Tipos de domínio do currículo de ensino AdvPL & TLPP (camada Model)

export type TopicLanguage = 'advpl' | 'tlpp' | 'ambos';
export type ExerciseLanguage = 'advpl' | 'tlpp';
export type FileExtension = '.prw' | '.tlpp';

export interface ReadingCard {
  id: string;
  title: string;
  body: string;
  codeExample?: string;
  tip?: string;
}

export interface QuestionDefinition {
  id: number;
  questionOrder: number;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ValidationRulePattern {
  id: string;
  label: string;
  pattern: string;
  flags?: string;
  hint: string;
}

export interface ExerciseValidationRules {
  requiredPatterns: ValidationRulePattern[];
  forbiddenPatterns?: ValidationRulePattern[];
  recommendedPatterns?: ValidationRulePattern[];
  requireBalancedBlocks: boolean;
  enforceSonarRules: boolean;
}

export interface ExerciseDefinition {
  id: number;
  title: string;
  language: ExerciseLanguage;
  fileExtension: FileExtension;
  instructions: string[];
  starterCode: string;
  solutionCode: string;
  hints: [string, string, string];
  validationRules: ExerciseValidationRules;
}

export interface TopicDefinition {
  id: number;
  slug: string;
  topicOrder: number;
  title: string;
  language: TopicLanguage;
  estimatedMinutes: number;
  summary: string;
  tags: string[];
  readingCards: ReadingCard[];
  questions: QuestionDefinition[];
  exercise: ExerciseDefinition;
}

export interface RankDefinition {
  id: number;
  slug: string;
  rankOrder: number;
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  topics: TopicDefinition[];
}
