import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { CurriculumRepository } from '../models/curriculum/curriculumRepository.js';
import type { ProgressRepository } from '../models/progressRepository.js';
import { MAX_CODE_LENGTH, validateExerciseCode } from '../models/advplValidator.js';
import { formatQuestionResult, formatValidationResult } from '../views/apiViews.js';

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const answerBodySchema = z.object({
  selectedIndex: z.number().int().min(0).max(3),
});

const validateBodySchema = z.object({
  code: z.string().max(MAX_CODE_LENGTH, `Código excede o limite de ${MAX_CODE_LENGTH} caracteres`),
});

/**
 * Controlador de prática ativa: correção de questões e validação estática do editor.
 */
export function registerPracticeController(
  app: FastifyInstance,
  curriculum: CurriculumRepository,
  progressRepo: ProgressRepository,
): void {
  app.post('/api/questions/:id/answer', async (request, reply) => {
    const paramsResult = idParamsSchema.safeParse(request.params);
    if (!paramsResult.success) {
      return reply.status(422).send({
        error: 'Identificador de questão inválido',
        details: paramsResult.error.flatten().fieldErrors,
      });
    }

    const bodyResult = answerBodySchema.safeParse(request.body);
    if (!bodyResult.success) {
      return reply.status(422).send({
        error: 'Resposta em formato inválido',
        details: bodyResult.error.flatten().fieldErrors,
      });
    }

    const indexed = curriculum.findQuestionById(paramsResult.data.id);
    if (!indexed) {
      return reply.status(404).send({ error: 'Questão não encontrada' });
    }

    const { topic, question } = indexed;
    const isCorrect = bodyResult.data.selectedIndex === question.correctIndex;

    await progressRepo.recordQuestionAttempt(
      question.id,
      bodyResult.data.selectedIndex,
      isCorrect,
    );

    let questionsDone = false;
    if (isCorrect) {
      const updated = await progressRepo.upsertTopicProgress(topic.slug, {
        answeredQuestionId: question.id,
      });

      const allAnswered = topic.questions.every((q) =>
        updated.answeredQuestionIds.includes(q.id),
      );
      if (allAnswered && !updated.questionsDone) {
        const finalized = await progressRepo.upsertTopicProgress(topic.slug, {
          questionsDone: true,
        });
        questionsDone = finalized.questionsDone;
      } else {
        questionsDone = updated.questionsDone;
      }
    } else {
      const current = await progressRepo.getTopicProgress(topic.slug);
      questionsDone = current?.questionsDone ?? false;
    }

    return reply
      .status(200)
      .send(
        formatQuestionResult(question.id, isCorrect, question.explanation, questionsDone),
      );
  });

  app.post('/api/exercises/:id/validate', async (request, reply) => {
    const paramsResult = idParamsSchema.safeParse(request.params);
    if (!paramsResult.success) {
      return reply.status(422).send({
        error: 'Identificador de exercício inválido',
        details: paramsResult.error.flatten().fieldErrors,
      });
    }

    const bodyResult = validateBodySchema.safeParse(request.body);
    if (!bodyResult.success) {
      return reply.status(422).send({
        error: 'Código enviado em formato inválido',
        details: bodyResult.error.flatten().fieldErrors,
      });
    }

    const indexed = curriculum.findExerciseById(paramsResult.data.id);
    if (!indexed) {
      return reply.status(404).send({ error: 'Exercício não encontrado' });
    }

    const { topic, exercise } = indexed;
    const result = validateExerciseCode(exercise, bodyResult.data.code);

    const existing = await progressRepo.getTopicProgress(topic.slug);
    const practiceDone = Boolean(existing?.practiceDone || result.passed);

    await progressRepo.upsertTopicProgress(topic.slug, {
      lastCode: bodyResult.data.code,
      practiceDone,
    });

    await progressRepo.recordCodeSubmission(exercise.id, bodyResult.data.code, result.passed, {
      checks: result.checks,
      sonarAlerts: result.sonarAlerts,
    });

    return reply.status(200).send(formatValidationResult(result, practiceDone));
  });
}
