import { calculateCosts } from '../features/calculator/costs';

test('changing portions keeps the cost of the same ingredients', () => {
    const ingredients = [{ weight: 200, pricePerUnit: 0.05 }];
    expect(calculateCosts(ingredients, 2)).toEqual({ total: 10, perPortion: 5 });
    expect(calculateCosts(ingredients, 4)).toEqual({ total: 10, perPortion: 2.5 });
});

test('rejects invalid quantities and portions', () => {
    expect(() => calculateCosts([{ weight: -1, pricePerUnit: 1 }], 2)).toThrow();
    expect(() => calculateCosts([{ weight: 1, pricePerUnit: 1 }], 1.5)).toThrow();
    expect(() => calculateCosts([], 1)).toThrow();
});
