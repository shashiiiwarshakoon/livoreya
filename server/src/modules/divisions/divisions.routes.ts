import { Router } from 'express';
import { notFound } from '../../lib/errors.js';
import type { DivisionRepository } from './divisions.repository.js';

export function divisionsRouter(divisions: DivisionRepository): Router {
  const router = Router();

  // GET /api/divisions -> the 13 divisions in a fixed order
  router.get('/', async (_req, res) => {
    res.json({ divisions: await divisions.list() });
  });

  // GET /api/divisions/maharagama -> one division
  router.get('/:slug', async (req, res) => {
    const division = await divisions.findBySlug(req.params.slug);
    if (!division)
      throw notFound('We cover 13 divisions of the Colombo District. This is not one of them.');
    res.json({ division });
  });

  return router;
}
