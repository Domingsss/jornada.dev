import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { CurriculumRepository } from '../models/curriculum/curriculumRepository.js';
import type { ProgressRepository } from '../models/progressRepository.js';
import { MAX_CODE_LENGTH } from '../models/advplValidator.js';

const slugParamsSchema = z.object({
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
});

const progressPatchSchema = z
  .object({
    readingDone: z.boolean().optional(),
    questionsDone: z.boolean().optional(),
    practiceDone: z.boolean().optional(),
    lastCode: z.string().max(MAX_CODE_LENGTH).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envie ao menos um campo para atualização',
  });

/**
 * Controlador de progresso por tópico e verificação de saúde da API local.
 */
export function registerProgressController(
  app: FastifyInstance,
  curriculum: CurriculumRepository,
  progressRepo: ProgressRepository,
): void {
  app.patch('/api/progress/:slug', async (request, reply) => {
    const paramsResult = slugParamsSchema.safeParse(request.params);
    if (!paramsResult.success) {
      return reply.status(422).send({
        error: 'Slug de tópico inválido',
        details: paramsResult.error.flatten().fieldErrors,
      });
    }

    const bodyResult = progressPatchSchema.safeParse(request.body);
    if (!bodyResult.success) {
      return reply.status(422).send({
        error: 'Payload de progresso inválido',
        details: bodyResult.error.flatten().fieldErrors,
      });
    }

    const found = curriculum.findTopicBySlug(paramsResult.data.slug);
    if (!found) {
      return reply.status(404).send({ error: 'Tópico não encontrado' });
    }

    const patch = {
      ...(bodyResult.data.readingDone !== undefined
        ? { readingDone: bodyResult.data.readingDone }
        : {}),
      ...(bodyResult.data.questionsDone !== undefined
        ? { questionsDone: bodyResult.data.questionsDone }
        : {}),
      ...(bodyResult.data.practiceDone !== undefined
        ? { practiceDone: bodyResult.data.practiceDone }
        : {}),
      ...(bodyResult.data.lastCode !== undefined ? { lastCode: bodyResult.data.lastCode } : {}),
    };

    const updated = await progressRepo.upsertTopicProgress(found.topic.slug, patch);

    return reply.status(200).send({
      topicSlug: updated.topicSlug,
      readingDone: updated.readingDone,
      questionsDone: updated.questionsDone,
      practiceDone: updated.practiceDone,
      completedAt: updated.completedAt,
      updatedAt: updated.updatedAt,
    });
  });

  app.get('/api/health', async (_request, reply) => {
    return reply.status(200).send({
      status: 'ok',
      persistenceMode: progressRepo.getMode(),
      ranksCount: curriculum.getAllRanks().length,
      topicsCount: curriculum.getOrderedTopics().length,
    });
  });
}
