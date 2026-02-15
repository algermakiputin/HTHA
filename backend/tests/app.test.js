const request = require('supertest');

describe('Properties API', () => {
  beforeEach(() => {
    // Use in-memory SQLite for tests and reset modules so store re-initializes
    process.env.SQLITE_DB = ':memory:';
    jest.resetModules();
  });

  test('POST /properties and GET by suburb returns relation', async () => {
    const app = require('../src/app');
    const store = require('../src/store');
    await store.reset();
    const agent = request.agent(app);

    // Add two properties in same suburb
    const p1 = { address: { street: '1 A St', suburb: 'Testville', state: 'TS', postcode: '0001' }, salePrice: 500000, suburb: 'Testville' };
    const p2 = { address: { street: '2 B St', suburb: 'Testville', state: 'TS', postcode: '0002' }, salePrice: 700000, suburb: 'Testville' };

    const res1 = await agent.post('/properties').send(p1).expect(201);
    expect(res1.body).toMatchObject({ salePrice: 500000 });

    const res2 = await agent.post('/properties').send(p2).expect(201);
    expect(res2.body).toMatchObject({ salePrice: 700000 });

    // Search by suburb
    const sr = await agent.get('/properties').query({ suburb: 'Testville' }).expect(200);
    expect(sr.body.count).toBe(2);
    const results = sr.body.results;
    // avg is (500k + 700k) / 2 = 600k
    const map = {};
    results.forEach(r => (map[r.salePrice] = r.relationToSuburbAvg));
    expect(map['500000']).toBe('below');
    expect(map['700000']).toBe('above');
  });

  test('GET /properties without suburb returns relations per property suburb and pagination', async () => {
    const app = require('../src/app');
    const store = require('../src/store');
    await store.reset();
    const agent = request.agent(app);

    await agent.post('/properties').send({ address: { street: '10 C', suburb: 'Alpha' }, salePrice: 200000, suburb: 'Alpha' }).expect(201);
    await agent.post('/properties').send({ address: { street: '11 C', suburb: 'Alpha' }, salePrice: 200000, suburb: 'Alpha' }).expect(201);
    await agent.post('/properties').send({ address: { street: '1 D', suburb: 'Beta' }, salePrice: 300000, suburb: 'Beta' }).expect(201);

    const r = await agent.get('/properties').query({ page: 1, limit: 2 }).expect(200);
    expect(r.body.count).toBe(3);
    expect(r.body.results.length).toBe(2);
    // Alpha avg 200000 -> equal
    const all = await agent.get('/properties').expect(200);
    const alpha = all.body.results.find(x => x.address && x.address.suburb === 'Alpha');
    expect(alpha.relationToSuburbAvg).toBe('equal');
  });

  test('DELETE /properties/:id removes a property', async () => {
    const app = require('../src/app');
    const store = require('../src/store');
    await store.reset();
    const agent = request.agent(app);

    const p = { address: { street: '99 X', suburb: 'DeleteTown' }, salePrice: 123456, suburb: 'DeleteTown' };
    const created = (await agent.post('/properties').send(p).expect(201)).body;
    const allBefore = (await agent.get('/properties').expect(200)).body.count;

    await agent.delete(`/properties/${created.id}`).expect(204);

    const allAfter = (await agent.get('/properties').expect(200)).body.count;
    expect(allAfter).toBe(allBefore - 1);
  });

  test('DELETE /properties removes all properties', async () => {
    const app = require('../src/app');
    const store = require('../src/store');
    await store.reset();
    const agent = request.agent(app);

    await agent.post('/properties').send({ address: { street: '1 Z', suburb: 'AllTown' }, salePrice: 100000, suburb: 'AllTown' }).expect(201);
    await agent.post('/properties').send({ address: { street: '2 Z', suburb: 'AllTown' }, salePrice: 200000, suburb: 'AllTown' }).expect(201);

    const before = (await agent.get('/properties').expect(200)).body.count;
    expect(before).toBeGreaterThanOrEqual(2);

    await agent.delete('/properties').expect(204);

    const after = (await agent.get('/properties').expect(200)).body.count;
    expect(after).toBe(0);
  });
});
