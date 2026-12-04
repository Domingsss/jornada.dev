import fs from 'node:fs/promises';
import path from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';

export interface TopicProgressRecord {
  topicSlug: string;
  readingDone: boolean;
  questionsDone: boolean;
  practiceDone: boolean;
  answeredQuestionIds: number[];
  lastCode: string | null;
  completedAt: string | null;
  updatedAt: string;
}

interface LocalProgressStore {
  topics: Record<string, TopicProgressRecord>;
}

export type PersistenceMode = 'supabase' | 'local-fallback';

export interface ProgressPatch {
  readingDone?: boolean;
  questionsDone?: boolean;
  practiceDone?: boolean;
  answeredQuestionId?: number;
  lastCode?: string | null;
}

/**
 * Gerencia leitura e gravação do progresso do aluno.
 * Prioriza PostgreSQL no Supabase quando a secret key está configurada e degrada
 * graciosamente para arquivo JSON local caso esteja offline ou bloqueado por firewall.
 */
export class ProgressRepository {
  private readonly adminClient: SupabaseClient | null;
  private readonly localFilePath: string;
  private readonly questionTopicById: Map<number, string>;
  private memoryCache = new Map<string, TopicProgressRecord>();
  private hydrated = false;
  private cloudAvailable: boolean;

  constructor(
    adminClient: SupabaseClient | null,
    localFilePath: string,
    questionTopicById: Map<number, string> = new Map(),
  ) {
    this.adminClient = adminClient;
    this.localFilePath = localFilePath;
    this.questionTopicById = questionTopicById;
    this.cloudAvailable = adminClient !== null;
  }

  getMode(): PersistenceMode {
    return this.adminClient && this.cloudAvailable ? 'supabase' : 'local-fallback';
  }

  async listAllProgress(): Promise<Map<string, TopicProgressRecord>> {
    await this.ensureHydrated();
    return new Map(this.memoryCache);
  }

  async getTopicProgress(topicSlug: string): Promise<TopicProgressRecord | null> {
    await this.ensureHydrated();
    return this.memoryCache.get(topicSlug) ?? null;
  }

  async upsertTopicProgress(
    topicSlug: string,
    patch: ProgressPatch,
  ): Promise<TopicProgressRecord> {
    await this.ensureHydrated();

    const now = new Date().toISOString();
    const existing = this.memoryCache.get(topicSlug);

    const answeredSet = new Set<number>(existing?.answeredQuestionIds ?? []);
    if (patch.answeredQuestionId !== undefined) {
      answeredSet.add(patch.answeredQuestionId);
    }

    const readingDone = patch.readingDone ?? existing?.readingDone ?? false;
    const questionsDone = patch.questionsDone ?? existing?.questionsDone ?? false;
    const practiceDone = patch.practiceDone ?? existing?.practiceDone ?? false;
    const isCompleted = readingDone && questionsDone && practiceDone;

    const updated: TopicProgressRecord = {
      topicSlug,
      readingDone,
      questionsDone,
      practiceDone,
      answeredQuestionIds: Array.from(answeredSet),
      lastCode: patch.lastCode !== undefined ? patch.lastCode : (existing?.lastCode ?? null),
      completedAt: isCompleted ? (existing?.completedAt ?? now) : null,
      updatedAt: now,
    };

    this.memoryCache.set(topicSlug, updated);
    await this.persistRecord(updated);
    return updated;
  }

  async recordQuestionAttempt(
    questionId: number,
    selectedIndex: number,
    isCorrect: boolean,
  ): Promise<void> {
    if (!this.adminClient || !this.cloudAvailable) {
      return;
    }

    try {
      const { error } = await this.adminClient.from('question_attempts').insert({
        question_id: questionId,
        selected_index: selectedIndex,
        is_correct: isCorrect,
      });

      if (error) {
        this.markCloudUnavailable(error.message);
      }
    } catch (err) {
      this.markCloudUnavailable(err instanceof Error ? err.message : 'erro de rede');
    }
  }

  async recordCodeSubmission(
    exerciseId: number,
    submittedCode: string,
    passed: boolean,
    findings: unknown,
  ): Promise<void> {
    if (!this.adminClient || !this.cloudAvailable) {
      return;
    }

    try {
      const { error } = await this.adminClient.from('code_submissions').insert({
        exercise_id: exerciseId,
        submitted_code: submittedCode,
        passed,
        findings,
      });

      if (error) {
        this.markCloudUnavailable(error.message);
      }
    } catch (err) {
      this.markCloudUnavailable(err instanceof Error ? err.message : 'erro de rede');
    }
  }

  private markCloudUnavailable(reason: string): void {
    if (this.cloudAvailable) {
      this.cloudAvailable = false;
      console.warn(
        `[Jornadas.dev] Supabase indisponível (${reason}); usando persistência local em ${this.localFilePath}.`,
      );
    }
  }

  private async ensureHydrated(): Promise<void> {
    if (this.hydrated) {
      return;
    }

    if (this.adminClient && this.cloudAvailable) {
      try {
        const [progressRes, attemptsRes] = await Promise.all([
          this.adminClient
            .from('topic_progress')
            .select(
              'topic_slug, reading_done, questions_done, practice_done, last_code, completed_at, updated_at',
            ),
          this.adminClient
            .from('question_attempts')
            .select('question_id')
            .eq('is_correct', true),
        ]);

        if (!progressRes.error && Array.isArray(progressRes.data)) {
          const answeredBySlug = new Map<string, Set<number>>();
          if (!attemptsRes.error && Array.isArray(attemptsRes.data)) {
            for (const attempt of attemptsRes.data) {
              const qId = Number(attempt.question_id);
              const slug = this.questionTopicById.get(qId);
              if (slug) {
                const set = answeredBySlug.get(slug) ?? new Set<number>();
                set.add(qId);
                answeredBySlug.set(slug, set);
              }
            }
          }

          for (const row of progressRes.data) {
            const slug = String(row.topic_slug);
            this.memoryCache.set(slug, {
              topicSlug: slug,
              readingDone: Boolean(row.reading_done),
              questionsDone: Boolean(row.questions_done),
              practiceDone: Boolean(row.practice_done),
              answeredQuestionIds: Array.from(answeredBySlug.get(slug) ?? []),
              lastCode: typeof row.last_code === 'string' ? row.last_code : null,
              completedAt: typeof row.completed_at === 'string' ? row.completed_at : null,
              updatedAt:
                typeof row.updated_at === 'string' ? row.updated_at : new Date().toISOString(),
            });
          }
          this.hydrated = true;
          return;
        }

        if (progressRes.error) {
          this.markCloudUnavailable(progressRes.error.message);
        }
      } catch (err) {
        this.markCloudUnavailable(err instanceof Error ? err.message : 'erro de conexão');
      }
    }

    await this.loadFromLocalFile();
    this.hydrated = true;
  }

  private async persistRecord(record: TopicProgressRecord): Promise<void> {
    if (this.adminClient && this.cloudAvailable) {
      try {
        const { error } = await this.adminClient.from('topic_progress').upsert(
          {
            topic_slug: record.topicSlug,
            reading_done: record.readingDone,
            questions_done: record.questionsDone,
            practice_done: record.practiceDone,
            last_code: record.lastCode,
            completed_at: record.completedAt,
            updated_at: record.updatedAt,
          },
          { onConflict: 'topic_slug' },
        );

        if (!error) {
          await this.saveToLocalFile().catch(() => {});
          return;
        }
        this.markCloudUnavailable(error.message);
      } catch (err) {
        this.markCloudUnavailable(err instanceof Error ? err.message : 'erro de conexão');
      }
    }

    await this.saveToLocalFile();
  }

  private async loadFromLocalFile(): Promise<void> {
    try {
      const raw = await fs.readFile(this.localFilePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<LocalProgressStore>;
      if (!parsed.topics || typeof parsed.topics !== 'object') {
        return;
      }
      for (const [slug, value] of Object.entries(parsed.topics)) {
        if (value && typeof value === 'object') {
          this.memoryCache.set(slug, value);
        }
      }
    } catch {
      // Arquivo ainda não existe na primeira execução; inicia cache vazio sem erro
    }
  }

  private async saveToLocalFile(): Promise<void> {
    const dir = path.dirname(this.localFilePath);
    await fs.mkdir(dir, { recursive: true });

    const payload: LocalProgressStore = {
      topics: Object.fromEntries(this.memoryCache.entries()),
    };

    // Escrita via arquivo temporário + rename evita corromper o JSON em interrupção brusca
    const tempPath = `${this.localFilePath}.${process.pid}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(payload, null, 2), 'utf-8');
    await fs.rename(tempPath, this.localFilePath);
  }
}
