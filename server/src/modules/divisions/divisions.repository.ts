import type { Division } from './division.types.js';

export interface DivisionRepository {
  list(): Promise<Division[]>;
  findBySlug(slug: string): Promise<Division | null>;
}
