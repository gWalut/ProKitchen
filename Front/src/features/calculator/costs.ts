type CostIngredient = { weight: number; pricePerUnit: number };

export function calculateCosts(ingredients: CostIngredient[], portions: number) {
    if (!Number.isInteger(portions) || portions < 1 || ingredients.length === 0 ||
        ingredients.some(({ weight, pricePerUnit }) => !Number.isFinite(weight) || weight < 0 ||
            !Number.isFinite(pricePerUnit) || pricePerUnit < 0)) {
        throw new Error('Invalid calculation input');
    }
    const total = ingredients.reduce((sum, item) => sum + item.weight * item.pricePerUnit, 0);
    if (!Number.isFinite(total)) throw new Error('Invalid total');
    return { total, perPortion: total / portions };
}
