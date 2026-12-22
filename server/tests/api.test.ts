import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';

describe('general API behaviour', () => {
  it('reports health', async () => {
    const res = await request(makeTestApp().app).get('/api/health').expect(200);
    expect(res.body).toMatchObject({ status: 'ok', db: 'up' });
  });

  it('sends security headers and hides the framework name', async () => {
    const res = await request(makeTestApp().app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('allows the React app origin to send cookies (CORS)', async () => {
    const res = await request(makeTestApp().app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('answers unknown routes with a JSON 404', async () => {
    const res = await request(makeTestApp().app).get('/api/nothing-here').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/divisions', () => {
  it('lists the 13 Colombo District divisions in order', async () => {
    const res = await request(makeTestApp().app).get('/api/divisions').expect(200);
    expect(res.body.divisions).toHaveLength(13);
    expect(res.body.divisions[0]).toEqual({
      order: 1,
      slug: 'colombo',
      name: 'Colombo',
      nameSi: 'කොළඹ',
    });
    expect(res.body.divisions.at(-1).slug).toBe('seethawaka');
  });

  it('returns one division by slug, in any letter case', async () => {
    const res = await request(makeTestApp().app).get('/api/divisions/Maharagama').expect(200);
    expect(res.body.division.name).toBe('Maharagama');
  });

  it('answers 404 for a place outside the 13 divisions', async () => {
    const res = await request(makeTestApp().app).get('/api/divisions/kandy').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
