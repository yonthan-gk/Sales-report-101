import { Ingredient, RecipeIngredient, MenuItem } from '../types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

export const formatPercent = (value: number): string => {
  if (isNaN(value) || !isFinite(value)) return '0.0%';
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
};

export const formatPercentSimple = (value: number): string => {
  if (isNaN(value) || !isFinite(value)) return '0.0%';
  return `${value.toFixed(1)}%`;
};

export const formatDate = (dateString: string): string => {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
};

export const formatDateTime = (dateString: string): string => {
  try {
    const d = new Date(dateString);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
};

/**
 * Calculates total food cost for a recipe based on current ingredient purchase prices.
 */
export const calculateRecipeCost = (recipe: RecipeIngredient[], ingredients: Ingredient[]): number => {
  if (!recipe || recipe.length === 0) return 0;
  
  const ingMap = new Map(ingredients.map(i => [i.id, i]));
  
  let totalCost = 0;
  for (const item of recipe) {
    const ing = ingMap.get(item.ingredientId);
    if (ing) {
      totalCost += ing.purchasePrice * item.quantity;
    }
  }
  return totalCost;
};

/**
 * Calculates item profit margin and percentage
 */
export const getItemFinancials = (item: MenuItem, ingredients: Ingredient[]) => {
  const foodCost = calculateRecipeCost(item.recipe, ingredients);
  const profit = item.sellingPrice - foodCost;
  const foodCostPercent = item.sellingPrice > 0 ? (foodCost / item.sellingPrice) * 100 : 0;
  const marginPercent = item.sellingPrice > 0 ? (profit / item.sellingPrice) * 100 : 0;

  return {
    foodCost,
    profit,
    foodCostPercent,
    marginPercent,
  };
};
