import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { CurriculumRepository } from '../models/curriculum/curriculumRepository.js';
import type { ProgressRepository } from '../models/progressRepository.js';
import { formatRanksOverview, formatTopicDetail } from '../views/apiViews.js';

const slugParamsSchema = z.object({
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
});

/**
 * Controlador de leitura da trilha de ranks e tópicos de estudo.
 */
export function registerRanksController(
  app: FastifyInstance,
  curriculum: CurriculumRepository,
  progressRepo: ProgressRepository,
): void {
  app.get('/api/ranks', async (_request, reply) => {
    const progressMap = await progressRepo.listAllProgress();
    const payload = formatRanksOverview(curriculum.getAllRanks(), progressMap);
    return reply.status(200).send(payload);
  });

  app.get('/api/topics/:slug', async (request, reply) => {
    const parsed = slugParamsSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(422).send({
        error: 'Parâmetro inválido',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const found = curriculum.findTopicBySlug(parsed.data.slug);
    if (!found) {
      return reply.status(404).send({ error: 'Tópico não encontrado' });
    }

    const progress = await progressRepo.getTopicProgress(found.topic.slug);
    return reply.status(200).send(formatTopicDetail(found.rank, found.topic, progress));
  });
}
