import { DivisionModel } from './division.model.js';
import type { Division } from './division.types.js';
import type { DivisionRepository } from './divisions.repository.js';

const FIELDS = { _id: 0, slug: 1, name: 1, nameSi: 1, order: 1 } as const;

export class MongoDivisionRepository implements DivisionRepository {
  list(): Promise<Division[]> {
    return DivisionModel.find({}, FIELDS).sort({ order: 1 }).lean<Division[]>().exec();
  }

  findBySlug(slug: string): Promise<Division | null> {
    return DivisionModel.findOne({ slug: slug.toLowerCase() }, FIELDS).lean<Division>().exec();
  }
}
