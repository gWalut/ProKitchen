const request = require('supertest');
const { app } = require('../../../src/app');

describe('GET /api/v1/custom-dishes/:id/label', () => {
    const api = request(app);
    const dishesPath = '/api/v1/custom-dishes';
    const labelDates = { manufactureDate: '2026-12-03', shelfLife: 2 };
    let authorization;
    let dishId;

    beforeAll(async () => {
        const password = 'LabelTest123';
        const registration = await api.post('/api/v1/auth/register').send({
            email: 'label-contract@example.com',
            password,
            passwordConfirm: password,
            acceptPrivacyPolicy: true
        }).expect(201);
        authorization = `Bearer ${registration.body.data.accessToken}`;

        const dish = await api.post(dishesPath).set('Authorization', authorization).send({
            name: 'Картофель тест',
            portions: 2,
            ingredients: [{ name: 'Картофель', weight: 200, unit: 'г', pricePerUnit: 0.05 }],
            cost_per_portion: 5,
            total_cost: 10
        }).expect(201);
        dishId = dish.body.data.id;
    });

    it('returns a downloadable PDF for a saved dish', async () => {
        const response = await api.get(`${dishesPath}/${dishId}/label`)
            .set('Authorization', authorization)
            .query({ ...labelDates, weight: 200 });

        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toBe('application/pdf');
        expect(response.headers['content-disposition']).toBe(`attachment; filename="custom-dish-${dishId}-label.pdf"`);
        expect(response.body.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    });

    it('returns a validation error when weight is missing', async () => {
        const response = await api.get(`${dishesPath}/${dishId}/label`)
            .set('Authorization', authorization)
            .query(labelDates);

        expect(response.status).toBe(400);
        expect(response.headers['content-type']).toMatch(/^application\/json\b/);
        expect(response.body).toEqual({
            error: 'ValidationError',
            message: 'Ошибка валидации',
            details: [{ field: 'weight', message: '"weight" is required' }]
        });
    });
});
