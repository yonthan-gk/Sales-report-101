import Papa from 'papaparse';
import { Ingredient, IngredientUnit, MenuItem, RecipeIngredient, Branch } from '../types';

export type ImportType = 'ingredients' | 'menu_items';

export interface ColumnMapping {
  csvHeader: string;
  targetField: string;
}

export interface ValidationIssue {
  type: 'error' | 'warning';
  message: string;
  field?: string;
}

export interface ParsedIngredientRow {
  rowNumber: number;
  raw: Record<string, string>;
  data: {
    name: string;
    category: Ingredient['category'];
    unit: IngredientUnit;
    purchasePrice: number;
    supplier: string;
    minStockLevel: number;
    initialStock: number;
  };
  status: 'valid' | 'warning' | 'error';
  issues: ValidationIssue[];
}

export interface ParsedMenuItemRow {
  rowNumber: number;
  raw: Record<string, string>;
  data: {
    name: string;
    category: MenuItem['category'];
    sellingPrice: number;
    portionSize: string;
    description: string;
    isActive: boolean;
    recipeString: string;
    parsedRecipe: RecipeIngredient[];
    missingIngredients: string[];
  };
  status: 'valid' | 'warning' | 'error';
  issues: ValidationIssue[];
}

export const VALID_INGREDIENT_CATEGORIES: Ingredient['category'][] = [
  'Meat & Poultry',
  'Dairy & Eggs',
  'Produce',
  'Dry Goods & Bakery',
  'Beverages',
  'Sauces & Oils',
  'Packaging',
  'Spices & Condiments',
];

export const VALID_INGREDIENT_UNITS: IngredientUnit[] = [
  'kg',
  'g',
  'L',
  'ml',
  'pcs',
  'pack',
  'can',
  'portion',
  'bottle',
];

export const VALID_MENU_CATEGORIES: MenuItem['category'][] = [
  'Burgers & Sandwiches',
  'Pizzas & Pasta',
  'Main Courses',
  'Sides & Starter',
  'Beverages & Desserts',
  'Breakfast',
];

// Target fields for mapping
export const INGREDIENT_TARGET_FIELDS = [
  { key: 'name', label: 'Ingredient Name', required: true },
  { key: 'category', label: 'Category', required: false },
  { key: 'unit', label: 'Unit of Measure', required: false },
  { key: 'purchasePrice', label: 'Purchase Cost ($)', required: true },
  { key: 'supplier', label: 'Supplier Name', required: false },
  { key: 'minStockLevel', label: 'Min Stock Threshold', required: false },
  { key: 'initialStock', label: 'Initial Stock Quantity', required: false },
];

export const MENU_ITEM_TARGET_FIELDS = [
  { key: 'name', label: 'Item Name', required: true },
  { key: 'category', label: 'Category', required: false },
  { key: 'sellingPrice', label: 'Selling Price ($)', required: true },
  { key: 'portionSize', label: 'Portion Size', required: false },
  { key: 'description', label: 'Description', required: false },
  { key: 'isActive', label: 'Is Active (true/false)', required: false },
  { key: 'recipeString', label: 'Recipe Breakdown', required: false },
];

/**
 * Auto-maps CSV column headers to known model target fields
 */
export function autoMapHeaders(headers: string[], type: ImportType): Record<string, string> {
  const mapping: Record<string, string> = {};
  const fields = type === 'ingredients' ? INGREDIENT_TARGET_FIELDS : MENU_ITEM_TARGET_FIELDS;

  headers.forEach((header) => {
    const cleanHeader = header.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

    for (const field of fields) {
      const fieldKey = field.key.toLowerCase();
      const fieldLabel = field.label.toLowerCase().replace(/[^a-z0-9]/g, '');

      // Check common aliases
      let aliases: string[] = [fieldKey, fieldLabel];

      if (field.key === 'name') aliases.push('title', 'item', 'menuitem', 'ingredient', 'product');
      if (field.key === 'category') aliases.push('cat', 'group', 'type');
      if (field.key === 'unit') aliases.push('uom', 'measurement', 'unitofmeasure');
      if (field.key === 'purchasePrice') aliases.push('price', 'cost', 'purchasecost', 'unitprice', 'buyprice');
      if (field.key === 'sellingPrice') aliases.push('price', 'saleprice', 'menuprice', 'cost');
      if (field.key === 'supplier') aliases.push('vendor', 'distributor');
      if (field.key === 'minStockLevel') aliases.push('minstock', 'minimumstock', 'threshold', 'reorderpoint');
      if (field.key === 'initialStock') aliases.push('stock', 'qty', 'quantity', 'currentstock', 'initialqty');
      if (field.key === 'portionSize') aliases.push('portion', 'servingsize', 'size');
      if (field.key === 'description') aliases.push('details', 'desc', 'summary');
      if (field.key === 'isActive') aliases.push('active', 'status', 'available');
      if (field.key === 'recipeString') aliases.push('recipe', 'ingredients', 'recipebreakdown', 'composition', 'components');

      if (aliases.some((alias) => cleanHeader.includes(alias) || alias.includes(cleanHeader))) {
        mapping[header] = field.key;
        break;
      }
    }
  });

  return mapping;
}

/**
 * Parse raw CSV string or file content
 */
export function parseCsvText(csvText: string): { headers: string[]; data: Record<string, string>[] } {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const headers = result.meta.fields || [];
  const data = result.data.map((row) => {
    const cleanRow: Record<string, string> = {};
    Object.keys(row).forEach((k) => {
      cleanRow[k.trim()] = (row[k] || '').trim();
    });
    return cleanRow;
  });

  return { headers, data };
}

/**
 * Validates and transforms parsed CSV rows into Ingredient models
 */
export function validateIngredientsData(
  rows: Record<string, string>[],
  columnMap: Record<string, string>,
  existingIngredients: Ingredient[]
): ParsedIngredientRow[] {
  const existingNames = new Set(existingIngredients.map((i) => i.name.toLowerCase().trim()));

  return rows.map((row, index) => {
    const issues: ValidationIssue[] = [];
    const getValue = (targetField: string) => {
      const csvHeader = Object.keys(columnMap).find((h) => columnMap[h] === targetField);
      return csvHeader ? row[csvHeader] || '' : '';
    };

    const rawName = getValue('name');
    const rawCategory = getValue('category');
    const rawUnit = getValue('unit');
    const rawPrice = getValue('purchasePrice');
    const rawSupplier = getValue('supplier');
    const rawMinStock = getValue('minStockLevel');
    const rawStock = getValue('initialStock');

    // Name validation
    const name = rawName.trim();
    if (!name) {
      issues.push({ type: 'error', message: 'Ingredient name is required', field: 'name' });
    } else if (existingNames.has(name.toLowerCase())) {
      issues.push({ type: 'warning', message: `Ingredient '${name}' already exists in inventory (will overwrite if selected)`, field: 'name' });
    }

    // Category validation
    let category: Ingredient['category'] = 'Dry Goods & Bakery';
    if (rawCategory) {
      const matchedCat = VALID_INGREDIENT_CATEGORIES.find(
        (c) => c.toLowerCase() === rawCategory.trim().toLowerCase()
      );
      if (matchedCat) {
        category = matchedCat;
      } else {
        issues.push({
          type: 'warning',
          message: `Unknown category '${rawCategory}'. Defaulted to 'Dry Goods & Bakery'`,
          field: 'category',
        });
      }
    }

    // Unit validation
    let unit: IngredientUnit = 'kg';
    if (rawUnit) {
      const matchedUnit = VALID_INGREDIENT_UNITS.find(
        (u) => u.toLowerCase() === rawUnit.trim().toLowerCase()
      );
      if (matchedUnit) {
        unit = matchedUnit;
      } else {
        issues.push({
          type: 'warning',
          message: `Unknown unit '${rawUnit}'. Defaulted to 'kg'`,
          field: 'unit',
        });
      }
    }

    // Purchase Price validation
    let purchasePrice = 0;
    const cleanPrice = rawPrice.replace(/[^0-9.]/g, '');
    if (!cleanPrice || isNaN(parseFloat(cleanPrice))) {
      issues.push({ type: 'error', message: 'Valid positive purchase price ($) is required', field: 'purchasePrice' });
    } else {
      purchasePrice = parseFloat(cleanPrice);
      if (purchasePrice < 0) {
        issues.push({ type: 'error', message: 'Purchase price cannot be negative', field: 'purchasePrice' });
      }
    }

    // Supplier
    const supplier = rawSupplier.trim() || 'General Wholesaler';

    // Min Stock
    let minStockLevel = 20;
    if (rawMinStock && !isNaN(parseFloat(rawMinStock))) {
      minStockLevel = Math.max(0, parseFloat(rawMinStock));
    }

    // Initial Stock
    let initialStock = 100;
    if (rawStock && !isNaN(parseFloat(rawStock))) {
      initialStock = Math.max(0, parseFloat(rawStock));
    }

    const hasError = issues.some((i) => i.type === 'error');
    const hasWarning = issues.some((i) => i.type === 'warning');
    const status: ParsedIngredientRow['status'] = hasError ? 'error' : hasWarning ? 'warning' : 'valid';

    return {
      rowNumber: index + 1,
      raw: row,
      data: {
        name,
        category,
        unit,
        purchasePrice,
        supplier,
        minStockLevel,
        initialStock,
      },
      status,
      issues,
    };
  });
}

/**
 * Validates and transforms parsed CSV rows into MenuItem models
 */
export function validateMenuItemsData(
  rows: Record<string, string>[],
  columnMap: Record<string, string>,
  existingMenuItems: MenuItem[],
  existingIngredients: Ingredient[]
): ParsedMenuItemRow[] {
  const existingNames = new Set(existingMenuItems.map((m) => m.name.toLowerCase().trim()));
  const ingredientMapByName = new Map(existingIngredients.map((i) => [i.name.toLowerCase().trim(), i]));
  const ingredientMapById = new Map(existingIngredients.map((i) => [i.id.toLowerCase().trim(), i]));

  return rows.map((row, index) => {
    const issues: ValidationIssue[] = [];
    const getValue = (targetField: string) => {
      const csvHeader = Object.keys(columnMap).find((h) => columnMap[h] === targetField);
      return csvHeader ? row[csvHeader] || '' : '';
    };

    const rawName = getValue('name');
    const rawCategory = getValue('category');
    const rawPrice = getValue('sellingPrice');
    const rawPortion = getValue('portionSize');
    const rawDesc = getValue('description');
    const rawActive = getValue('isActive');
    const rawRecipe = getValue('recipeString');

    // Name validation
    const name = rawName.trim();
    if (!name) {
      issues.push({ type: 'error', message: 'Item name is required', field: 'name' });
    } else if (existingNames.has(name.toLowerCase())) {
      issues.push({ type: 'warning', message: `Menu item '${name}' already exists (will overwrite if selected)`, field: 'name' });
    }

    // Category
    let category: MenuItem['category'] = 'Main Courses';
    if (rawCategory) {
      const matchedCat = VALID_MENU_CATEGORIES.find(
        (c) => c.toLowerCase() === rawCategory.trim().toLowerCase()
      );
      if (matchedCat) {
        category = matchedCat;
      } else {
        issues.push({
          type: 'warning',
          message: `Unknown category '${rawCategory}'. Defaulted to 'Main Courses'`,
          field: 'category',
        });
      }
    }

    // Selling Price
    let sellingPrice = 0;
    const cleanPrice = rawPrice.replace(/[^0-9.]/g, '');
    if (!cleanPrice || isNaN(parseFloat(cleanPrice))) {
      issues.push({ type: 'error', message: 'Valid positive selling price ($) is required', field: 'sellingPrice' });
    } else {
      sellingPrice = parseFloat(cleanPrice);
      if (sellingPrice < 0) {
        issues.push({ type: 'error', message: 'Selling price cannot be negative', field: 'sellingPrice' });
      }
    }

    // Portion Size
    const portionSize = rawPortion.trim() || '1 Portion';

    // Description
    const description = rawDesc.trim();

    // Is Active
    let isActive = true;
    if (rawActive) {
      const val = rawActive.trim().toLowerCase();
      if (val === 'false' || val === 'no' || val === '0' || val === 'inactive') {
        isActive = false;
      }
    }

    // Parse Recipe
    // Format expected: "Ingredient Name: Quantity; Ingredient Name 2: Quantity"
    // e.g., "Beef Tenderloin: 0.25; Olive Oil: 0.02" or "Beef Tenderloin: 0.25 kg; Olive Oil: 0.02 L"
    const parsedRecipe: RecipeIngredient[] = [];
    const missingIngredients: string[] = [];

    if (rawRecipe.trim()) {
      const items = rawRecipe.split(/;|\n/);
      items.forEach((itemStr) => {
        const trimmed = itemStr.trim();
        if (!trimmed) return;

        const parts = trimmed.split(':');
        if (parts.length >= 2) {
          const ingRef = parts[0].trim();
          const qtyStr = parts.slice(1).join(':').trim().replace(/[^0-9.]/g, '');
          const qty = parseFloat(qtyStr);

          if (!ingRef || isNaN(qty) || qty <= 0) {
            issues.push({
              type: 'warning',
              message: `Could not parse quantity in recipe component: '${trimmed}'`,
              field: 'recipeString',
            });
            return;
          }

          // Match by name or ID
          const matchedIng =
            ingredientMapByName.get(ingRef.toLowerCase()) ||
            ingredientMapById.get(ingRef.toLowerCase());

          if (matchedIng) {
            parsedRecipe.push({
              ingredientId: matchedIng.id,
              quantity: qty,
            });
          } else {
            missingIngredients.push(ingRef);
            issues.push({
              type: 'warning',
              message: `Recipe ingredient '${ingRef}' not found in current inventory.`,
              field: 'recipeString',
            });
          }
        } else {
          issues.push({
            type: 'warning',
            message: `Invalid recipe format for '${trimmed}'. Expected 'Ingredient Name: Quantity'`,
            field: 'recipeString',
          });
        }
      });
    } else {
      issues.push({
        type: 'warning',
        message: 'No recipe breakdown provided in CSV. You can add ingredients later.',
        field: 'recipeString',
      });
    }

    const hasError = issues.some((i) => i.type === 'error');
    const hasWarning = issues.some((i) => i.type === 'warning');
    const status: ParsedMenuItemRow['status'] = hasError ? 'error' : hasWarning ? 'warning' : 'valid';

    return {
      rowNumber: index + 1,
      raw: row,
      data: {
        name,
        category,
        sellingPrice,
        portionSize,
        description,
        isActive,
        recipeString: rawRecipe,
        parsedRecipe,
        missingIngredients,
      },
      status,
      issues,
    };
  });
}

/**
 * Downloads sample CSV for Ingredients
 */
export function downloadSampleIngredientCsv() {
  const sampleData = [
    {
      'Ingredient Name': 'Beef Ribeye Steak',
      Category: 'Meat & Poultry',
      'Unit of Measure': 'kg',
      'Purchase Price ($)': '16.50',
      'Supplier Name': 'Prime Meat Wholesalers',
      'Min Stock Threshold': '15',
      'Initial Stock Quantity': '65',
    },
    {
      'Ingredient Name': 'Fresh Mozzarella Cheese',
      Category: 'Dairy & Eggs',
      'Unit of Measure': 'kg',
      'Purchase Price ($)': '8.90',
      'Supplier Name': 'Dairy Craft Co',
      'Min Stock Threshold': '10',
      'Initial Stock Quantity': '40',
    },
    {
      'Ingredient Name': 'Roma Tomatoes',
      Category: 'Produce',
      'Unit of Measure': 'kg',
      'Purchase Price ($)': '2.80',
      'Supplier Name': 'Metro Produce Market',
      'Min Stock Threshold': '25',
      'Initial Stock Quantity': '90',
    },
    {
      'Ingredient Name': 'Extra Virgin Olive Oil',
      Category: 'Sauces & Oils',
      'Unit of Measure': 'L',
      'Purchase Price ($)': '11.50',
      'Supplier Name': 'Mediterranean Imports',
      'Min Stock Threshold': '8',
      'Initial Stock Quantity': '30',
    },
    {
      'Ingredient Name': 'Basmati Rice',
      Category: 'Dry Goods & Bakery',
      'Unit of Measure': 'kg',
      'Purchase Price ($)': '2.10',
      'Supplier Name': 'Global Grains Ltd',
      'Min Stock Threshold': '30',
      'Initial Stock Quantity': '120',
    },
  ];

  const csv = Papa.unparse(sampleData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'Sample_Ingredients_Import_Template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Downloads sample CSV for Menu Items
 */
export function downloadSampleMenuCsv() {
  const sampleData = [
    {
      'Item Name': 'Signature Ribeye Steak',
      Category: 'Main Courses',
      'Selling Price ($)': '29.90',
      'Portion Size': '350g Serving',
      Description: 'Charbroiled prime ribeye with fresh herbs and olive oil',
      'Is Active': 'true',
      'Recipe Breakdown': 'Beef Ribeye Steak: 0.35 kg; Extra Virgin Olive Oil: 0.02 L; Roma Tomatoes: 0.1 kg',
    },
    {
      'Item Name': 'Caprese Mozzarella Salad',
      Category: 'Sides & Starter',
      'Selling Price ($)': '12.50',
      'Portion Size': '1 Plate',
      Description: 'Sliced mozzarella with ripe Roma tomatoes and extra virgin olive oil',
      'Is Active': 'true',
      'Recipe Breakdown': 'Fresh Mozzarella Cheese: 0.18 kg; Roma Tomatoes: 0.2 kg; Extra Virgin Olive Oil: 0.015 L',
    },
    {
      'Item Name': 'Margherita Gourmet Pizza',
      Category: 'Pizzas & Pasta',
      'Selling Price ($)': '16.00',
      'Portion Size': '12 inch Pizza',
      Description: 'Classic sourdough crust topped with mozzarella and fresh basil',
      'Is Active': 'true',
      'Recipe Breakdown': 'Fresh Mozzarella Cheese: 0.22 kg; Roma Tomatoes: 0.15 kg; Extra Virgin Olive Oil: 0.01 L',
    },
  ];

  const csv = Papa.unparse(sampleData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'Sample_Menu_Items_Import_Template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
