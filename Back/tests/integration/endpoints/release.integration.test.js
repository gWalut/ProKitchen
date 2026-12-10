const request = require('supertest');
const { app } = require('../../../src/app');
const users = require('../../../src/features/auth/users.model');

describe('Обязательные сценарии выпуска', () => {
    const api = request(app);
    let a, b, admin, bId;
    const password = 'TestPass123';
    const register = async email => {
        const r = await api.post('/api/v1/auth/register').send({ email, password, passwordConfirm: password, acceptPrivacyPolicy: true }).expect(201);
        return r.body.data;
    };
    beforeAll(async () => {
        const first = await register('release-a@example.com');
        const second = await register('release-b@example.com');
        a = `Bearer ${first.accessToken}`;
        b = `Bearer ${second.accessToken}`;
        bId = second.user.id;
        await users.partialUpdate(first.user.id, { role: 'admin' });
        const login = await api.post('/api/v1/auth/login').send({ email: 'release-a@example.com', password }).expect(200);
        admin = `Bearer ${login.body.data.accessToken}`;
    });
    test('FR-4: поиск, обновление, изоляция и удаление', async () => {
        const item = { name: 'Картофель тест', portions: 2, ingredients: [{ name: 'Картофель', weight: 200, unit: 'г', pricePerUnit: 0.05 }], total_cost: 10, cost_per_portion: 5 };
        const created = await api.post('/api/v1/custom-dishes').set('Authorization', a).send(item).expect(201);
        const id = created.body.data.id;
        const found = await api.get('/api/v1/custom-dishes').set('Authorization', a).query({ search: 'Картофель' }).expect(200);
        expect(found.body.data.map(d => d.id)).toContain(id);
        await api.get(`/api/v1/custom-dishes/${id}`).set('Authorization', b).expect(403);
        await api.put(`/api/v1/custom-dishes/${id}`).set('Authorization', b).send({ portions: 4 }).expect(403);
        const updated = await api.put(`/api/v1/custom-dishes/${id}`).set('Authorization', a).send({ portions: 4 }).expect(200);
        expect(updated.body.data.cost_per_portion).toBe(2.5);
        await api.delete(`/api/v1/custom-dishes/${id}`).set('Authorization', a).expect(200);
        await api.get(`/api/v1/custom-dishes/${id}`).set('Authorization', a).expect(404);
    });
    test('FR-8: администратор меняет роль, обычному пользователю доступ запрещён', async () => {
        await api.get('/api/v1/admin/users').set('Authorization', b).expect(403);
        const listing = await api.get('/api/v1/admin/users').set('Authorization', admin).expect(200);
        expect(JSON.stringify(listing.body)).not.toContain('password_hash');
        await api.patch(`/api/v1/admin/users/${bId}/role`).set('Authorization', admin).send({ role: 'admin' }).expect(200);
        const login = await api.post('/api/v1/auth/login').send({ email: 'release-b@example.com', password }).expect(200);
        await api.get('/api/v1/admin/users').set('Authorization', `Bearer ${login.body.data.accessToken}`).expect(200);
    });
});
