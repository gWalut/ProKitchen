const request = require('supertest');
const { app } = require('../../../src/app');

describe('Согласованность стоимости личных блюд', () => {
    const api = request(app);
    const url = '/api/v1/custom-dishes';
    const ingredients = [{ name: 'Картофель', weight: 200, unit: 'г', pricePerUnit: 0.05 }];
    let auth;
    beforeAll(async () => {
        const result = await api.post('/api/v1/auth/register').send({ email: 'cost-test@example.com', password: 'TestPass123', passwordConfirm: 'TestPass123', acceptPrivacyPolicy: true }).expect(201);
        auth = `Bearer ${result.body.data.accessToken}`;
    });
    test('сохраняет нулевую стоимость', async () => {
        const result = await api.post(url).set('Authorization', auth).send({ name: 'Бесплатное', portions: 2, ingredients: [{ ...ingredients[0], pricePerUnit: 0 }], total_cost: 0, cost_per_portion: 0 }).expect(201);
        expect(result.body.data.total_cost).toBe(0);
        expect(result.body.data.cost_per_portion).toBe(0);
    });
    test('не сохраняет подменённую сумму', async () => {
        const before = await api.get(url).set('Authorization', auth).expect(200);
        const rejected = await api.post(url).set('Authorization', auth).send({ name: 'Подмена', portions: 2, ingredients, total_cost: 1, cost_per_portion: 0.5 }).expect(400);
        expect(rejected.body.message).toBe('Стоимость не соответствует составу');
        const after = await api.get(url).set('Authorization', auth).expect(200);
        expect(after.body.data).toHaveLength(before.body.data.length);
    });
    test('пересчитывает частичное обновление и отклоняет неверный итог', async () => {
        const created = await api.post(url).set('Authorization', auth).send({ name: 'Расчёт', portions: 2, ingredients, total_cost: 10, cost_per_portion: 5 }).expect(201);
        const id = created.body.data.id;
        const changed = await api.put(`${url}/${id}`).set('Authorization', auth).send({ portions: 4 }).expect(200);
        expect(changed.body.data.total_cost).toBe(10);
        expect(changed.body.data.cost_per_portion).toBe(2.5);
        await api.put(`${url}/${id}`).set('Authorization', auth).send({ total_cost: 1 }).expect(400);
        const persisted = await api.get(`${url}/${id}`).set('Authorization', auth).expect(200);
        expect(persisted.body.data.total_cost).toBe(10);
    });
});
