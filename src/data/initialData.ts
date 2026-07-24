import { Branch, Ingredient, MenuItem, Sale, Purchase, PhysicalCountRecord, Expense, Employee, PayrollRecord, AuditLog } from '../types';

export const INITIAL_BRANCHES: Branch[] = [
  { id: 'b1', name: 'Downtown Flagship', code: 'DT-01', location: '452 Central Avenue, Downtown', phone: '+1 (555) 019-2831', isMain: true },
  { id: 'b2', name: 'Airport Hub', code: 'AP-02', location: 'Terminal 2 Concourse B, Airport', phone: '+1 (555) 019-4820' },
  { id: 'b3', name: 'Suburban Plaza', code: 'SP-03', location: '88 West Mall Boulevard', phone: '+1 (555) 019-7712' },
  { id: 'b4', name: 'Westside Bistro', code: 'WB-04', location: '104 Seaside Drive, Westside', phone: '+1 (555) 019-9033' },
];

export const INITIAL_INGREDIENTS: Ingredient[] = [
  {
    id: 'ing_1',
    name: 'Gourmet Beef Patty (180g)',
    category: 'Meat & Poultry',
    unit: 'pcs',
    purchasePrice: 2.10,
    minStockLevel: { b1: 80, b2: 50, b3: 40, b4: 30 },
    stock: { b1: 145, b2: 62, b3: 28, b4: 45 },
    supplier: 'Prime Butchery Co.',
    lastUpdated: '2026-07-20'
  },
  {
    id: 'ing_2',
    name: 'Brioche Burger Bun',
    category: 'Dry Goods & Bakery',
    unit: 'pcs',
    purchasePrice: 0.45,
    minStockLevel: { b1: 100, b2: 60, b3: 50, b4: 40 },
    stock: { b1: 210, b2: 85, b3: 18, b4: 60 },
    supplier: 'Artisan Bakery Ltd.',
    lastUpdated: '2026-07-21'
  },
  {
    id: 'ing_3',
    name: 'Aged Cheddar Cheese Slice',
    category: 'Dairy & Eggs',
    unit: 'pcs',
    purchasePrice: 0.25,
    minStockLevel: { b1: 150, b2: 80, b3: 60, b4: 50 },
    stock: { b1: 320, b2: 110, b3: 75, b4: 90 },
    supplier: 'Valley Dairy Farms',
    lastUpdated: '2026-07-18'
  },
  {
    id: 'ing_4',
    name: 'Fresh Iceberg Lettuce',
    category: 'Produce',
    unit: 'g',
    purchasePrice: 0.004, // $4 per kg
    minStockLevel: { b1: 3000, b2: 2000, b3: 1500, b4: 1000 },
    stock: { b1: 5200, b2: 2400, b3: 800, b4: 1800 }, // b3 low stock
    supplier: 'GreenHarvest Produce',
    lastUpdated: '2026-07-22'
  },
  {
    id: 'ing_5',
    name: 'Sliced Roma Tomatoes',
    category: 'Produce',
    unit: 'g',
    purchasePrice: 0.005, // $5 per kg
    minStockLevel: { b1: 2500, b2: 1500, b3: 1000, b4: 1000 },
    stock: { b1: 4100, b2: 1800, b3: 1400, b4: 1200 },
    supplier: 'GreenHarvest Produce',
    lastUpdated: '2026-07-22'
  },
  {
    id: 'ing_6',
    name: 'House Special Mayo Sauce',
    category: 'Sauces & Oils',
    unit: 'ml',
    purchasePrice: 0.008, // $8 per L
    minStockLevel: { b1: 2000, b2: 1000, b3: 1000, b4: 800 },
    stock: { b1: 3800, b2: 1200, b3: 1100, b4: 950 },
    supplier: 'SauceCraft Wholesalers',
    lastUpdated: '2026-07-15'
  },
  {
    id: 'ing_7',
    name: 'Fresh Chicken Breast',
    category: 'Meat & Poultry',
    unit: 'g',
    purchasePrice: 0.009, // $9 per kg
    minStockLevel: { b1: 5000, b2: 3000, b3: 2000, b4: 2000 },
    stock: { b1: 8500, b2: 3400, b3: 2200, b4: 2900 },
    supplier: 'Prime Butchery Co.',
    lastUpdated: '2026-07-21'
  },
  {
    id: 'ing_8',
    name: 'Shredded Mozzarella Cheese',
    category: 'Dairy & Eggs',
    unit: 'g',
    purchasePrice: 0.012, // $12 per kg
    minStockLevel: { b1: 4000, b2: 2500, b3: 2000, b4: 1500 },
    stock: { b1: 6200, b2: 2900, b3: 2100, b4: 1800 },
    supplier: 'Valley Dairy Farms',
    lastUpdated: '2026-07-19'
  },
  {
    id: 'ing_9',
    name: 'Artisan Pizza Dough Ball (12")',
    category: 'Dry Goods & Bakery',
    unit: 'pcs',
    purchasePrice: 0.85,
    minStockLevel: { b1: 60, b2: 40, b3: 30, b4: 25 },
    stock: { b1: 95, b2: 48, b3: 12, b4: 30 }, // b3 low stock
    supplier: 'Artisan Bakery Ltd.',
    lastUpdated: '2026-07-22'
  },
  {
    id: 'ing_10',
    name: 'Italian Pizza Tomato Sauce',
    category: 'Sauces & Oils',
    unit: 'ml',
    purchasePrice: 0.006, // $6 per L
    minStockLevel: { b1: 3000, b2: 2000, b3: 1500, b4: 1000 },
    stock: { b1: 5500, b2: 2800, b3: 1900, b4: 1400 },
    supplier: 'SauceCraft Wholesalers',
    lastUpdated: '2026-07-14'
  },
  {
    id: 'ing_11',
    name: 'Sliced Pepperoni',
    category: 'Meat & Poultry',
    unit: 'g',
    purchasePrice: 0.018, // $18 per kg
    minStockLevel: { b1: 2000, b2: 1200, b3: 1000, b4: 800 },
    stock: { b1: 3400, b2: 1500, b3: 1100, b4: 900 },
    supplier: 'Prime Butchery Co.',
    lastUpdated: '2026-07-20'
  },
  {
    id: 'ing_12',
    name: 'Frozen French Fries',
    category: 'Produce',
    unit: 'g',
    purchasePrice: 0.003, // $3 per kg
    minStockLevel: { b1: 10000, b2: 6000, b3: 4000, b4: 3000 },
    stock: { b1: 18500, b2: 7200, b3: 4500, b4: 4100 },
    supplier: 'ColdChain Foods',
    lastUpdated: '2026-07-16'
  },
  {
    id: 'ing_13',
    name: 'Vegetable Cooking Oil',
    category: 'Sauces & Oils',
    unit: 'L',
    purchasePrice: 2.80,
    minStockLevel: { b1: 20, b2: 12, b3: 10, b4: 8 },
    stock: { b1: 42, b2: 18, b3: 14, b4: 11 },
    supplier: 'SauceCraft Wholesalers',
    lastUpdated: '2026-07-10'
  },
  {
    id: 'ing_14',
    name: 'Arabica Espresso Beans',
    category: 'Beverages',
    unit: 'g',
    purchasePrice: 0.022, // $22 per kg
    minStockLevel: { b1: 2000, b2: 3000, b3: 1500, b4: 1000 },
    stock: { b1: 4500, b2: 5200, b3: 2100, b4: 1600 },
    supplier: 'RoastMaster Coffee',
    lastUpdated: '2026-07-17'
  },
  {
    id: 'ing_15',
    name: 'Fresh Whole Milk',
    category: 'Dairy & Eggs',
    unit: 'L',
    purchasePrice: 1.20,
    minStockLevel: { b1: 30, b2: 40, b3: 20, b4: 15 },
    stock: { b1: 65, b2: 55, b3: 24, b4: 18 },
    supplier: 'Valley Dairy Farms',
    lastUpdated: '2026-07-22'
  },
  {
    id: 'ing_16',
    name: 'Chilled Cola Can 330ml',
    category: 'Beverages',
    unit: 'pcs',
    purchasePrice: 0.50,
    minStockLevel: { b1: 120, b2: 150, b3: 80, b4: 60 },
    stock: { b1: 280, b2: 210, b3: 95, b4: 85 },
    supplier: 'Beverage Distributors',
    lastUpdated: '2026-07-21'
  },
  {
    id: 'ing_17',
    name: 'Fresh Large Eggs',
    category: 'Dairy & Eggs',
    unit: 'pcs',
    purchasePrice: 0.20,
    minStockLevel: { b1: 120, b2: 60, b3: 60, b4: 40 },
    stock: { b1: 240, b2: 90, b3: 80, b4: 50 },
    supplier: 'Valley Dairy Farms',
    lastUpdated: '2026-07-22'
  },
  {
    id: 'ing_18',
    name: 'Unsalted Butter',
    category: 'Dairy & Eggs',
    unit: 'g',
    purchasePrice: 0.010, // $10 per kg
    minStockLevel: { b1: 2000, b2: 1000, b3: 1000, b4: 800 },
    stock: { b1: 3500, b2: 1400, b3: 1200, b4: 900 },
    supplier: 'Valley Dairy Farms',
    lastUpdated: '2026-07-19'
  },
  {
    id: 'ing_19',
    name: 'Eco Takeaway Box',
    category: 'Packaging',
    unit: 'pcs',
    purchasePrice: 0.22,
    minStockLevel: { b1: 200, b2: 150, b3: 100, b4: 80 },
    stock: { b1: 450, b2: 320, b3: 140, b4: 110 },
    supplier: 'EcoPack Solutions',
    lastUpdated: '2026-07-15'
  }
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'm_1',
    name: 'Classic Cheeseburger',
    category: 'Burgers & Sandwiches',
    sellingPrice: 12.50,
    portionSize: '1 Burger (350g)',
    isActive: true,
    description: '180g Gourmet beef patty, cheddar cheese, fresh lettuce, tomato, house mayo on toasted brioche.',
    recipe: [
      { ingredientId: 'ing_1', quantity: 1 },    // Patty: $2.10
      { ingredientId: 'ing_2', quantity: 1 },    // Bun: $0.45
      { ingredientId: 'ing_3', quantity: 1 },    // Cheese: $0.25
      { ingredientId: 'ing_4', quantity: 20 },   // Lettuce 20g: $0.08
      { ingredientId: 'ing_5', quantity: 30 },   // Tomato 30g: $0.15
      { ingredientId: 'ing_6', quantity: 15 },   // Mayo 15ml: $0.12
      { ingredientId: 'ing_19', quantity: 1 },   // Packaging: $0.22
    ]
  },
  {
    id: 'm_2',
    name: 'Double Cheeseburger Deluxe',
    category: 'Burgers & Sandwiches',
    sellingPrice: 16.90,
    portionSize: '1 Burger (520g)',
    isActive: true,
    description: 'Double 180g patties, double cheddar cheese, brioche bun, lettuce, tomato, house mayo.',
    recipe: [
      { ingredientId: 'ing_1', quantity: 2 },    // 2 x Patty: $4.20
      { ingredientId: 'ing_2', quantity: 1 },    // Bun: $0.45
      { ingredientId: 'ing_3', quantity: 2 },    // 2 x Cheese: $0.50
      { ingredientId: 'ing_4', quantity: 25 },   // Lettuce: $0.10
      { ingredientId: 'ing_5', quantity: 30 },   // Tomato: $0.15
      { ingredientId: 'ing_6', quantity: 25 },   // Mayo: $0.20
      { ingredientId: 'ing_19', quantity: 1 },   // Packaging: $0.22
    ]
  },
  {
    id: 'm_3',
    name: 'Grilled Chicken Sandwich',
    category: 'Burgers & Sandwiches',
    sellingPrice: 13.50,
    portionSize: '1 Sandwich (380g)',
    isActive: true,
    description: 'Flame-grilled tender chicken breast with crisp lettuce, sliced tomatoes, house mayo.',
    recipe: [
      { ingredientId: 'ing_7', quantity: 200 },  // Chicken 200g: $1.80
      { ingredientId: 'ing_2', quantity: 1 },    // Bun: $0.45
      { ingredientId: 'ing_4', quantity: 25 },   // Lettuce: $0.10
      { ingredientId: 'ing_5', quantity: 30 },   // Tomato: $0.15
      { ingredientId: 'ing_6', quantity: 15 },   // Mayo: $0.12
      { ingredientId: 'ing_19', quantity: 1 },   // Packaging: $0.22
    ]
  },
  {
    id: 'm_4',
    name: 'Pepperoni Pizza 12"',
    category: 'Pizzas & Pasta',
    sellingPrice: 18.00,
    portionSize: '1 Whole Pizza (8 Slices)',
    isActive: true,
    description: 'Hand-stretched dough, rich Italian tomato sauce, mozzarella, and generous spicy pepperoni.',
    recipe: [
      { ingredientId: 'ing_9', quantity: 1 },    // Dough: $0.85
      { ingredientId: 'ing_10', quantity: 80 },  // Tomato Sauce 80ml: $0.48
      { ingredientId: 'ing_8', quantity: 120 },  // Mozzarella 120g: $1.44
      { ingredientId: 'ing_11', quantity: 60 },  // Pepperoni 60g: $1.08
    ]
  },
  {
    id: 'm_5',
    name: 'Classic Margherita Pizza 12"',
    category: 'Pizzas & Pasta',
    sellingPrice: 15.50,
    portionSize: '1 Whole Pizza (8 Slices)',
    isActive: true,
    description: 'Simplicity at its best: artisan dough, rich tomato sauce, extra mozzarella, fresh tomato slices.',
    recipe: [
      { ingredientId: 'ing_9', quantity: 1 },    // Dough: $0.85
      { ingredientId: 'ing_10', quantity: 80 },  // Tomato Sauce: $0.48
      { ingredientId: 'ing_8', quantity: 150 },  // Mozzarella 150g: $1.80
      { ingredientId: 'ing_5', quantity: 40 },   // Fresh Tomato: $0.20
    ]
  },
  {
    id: 'm_6',
    name: 'Crispy French Fries',
    category: 'Sides & Starter',
    sellingPrice: 5.50,
    portionSize: '1 Basket (200g)',
    isActive: true,
    description: 'Golden, crispy double-fried French fries seasoned with sea salt.',
    recipe: [
      { ingredientId: 'ing_12', quantity: 220 }, // Fries 220g: $0.66
      { ingredientId: 'ing_13', quantity: 0.02 },// Oil 0.02L: $0.056
    ]
  },
  {
    id: 'm_7',
    name: 'Artisan Cappuccino',
    category: 'Beverages & Desserts',
    sellingPrice: 4.80,
    portionSize: '1 Cup (300ml)',
    isActive: true,
    description: 'Double espresso shot with velvety steamed whole milk and fine microfoam.',
    recipe: [
      { ingredientId: 'ing_14', quantity: 18 },  // Coffee Beans 18g: $0.396
      { ingredientId: 'ing_15', quantity: 0.18 },// Milk 0.18L: $0.216
    ]
  },
  {
    id: 'm_8',
    name: 'Chilled Cola 330ml',
    category: 'Beverages & Desserts',
    sellingPrice: 3.00,
    portionSize: '1 Can (330ml)',
    isActive: true,
    description: 'Served icy cold with optional cup of ice.',
    recipe: [
      { ingredientId: 'ing_16', quantity: 1 }    // Cola Can: $0.50
    ]
  },
  {
    id: 'm_9',
    name: 'Farmhouse Breakfast Omelette',
    category: 'Breakfast',
    sellingPrice: 11.00,
    portionSize: '1 Plate (300g)',
    isActive: true,
    description: 'Three fresh farm eggs whipped with cheddar cheese, butter, served with toasted brioche.',
    recipe: [
      { ingredientId: 'ing_17', quantity: 3 },   // 3 Eggs: $0.60
      { ingredientId: 'ing_18', quantity: 20 },  // Butter 20g: $0.20
      { ingredientId: 'ing_3', quantity: 1 },    // Cheese 1 slice: $0.25
      { ingredientId: 'ing_2', quantity: 1 }     // Brioche bun/toast: $0.45
    ]
  }
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sal_101',
    branchId: 'b1',
    date: '2026-07-23T12:15:00.000Z',
    items: [
      { menuItemId: 'm_1', menuItemName: 'Classic Cheeseburger', quantity: 3, unitPrice: 12.50, totalPrice: 37.50, foodCostAtSale: 3.37 },
      { menuItemId: 'm_6', menuItemName: 'Crispy French Fries', quantity: 3, unitPrice: 5.50, totalPrice: 16.50, foodCostAtSale: 0.72 },
      { menuItemId: 'm_8', menuItemName: 'Chilled Cola 330ml', quantity: 3, unitPrice: 3.00, totalPrice: 9.00, foodCostAtSale: 0.50 }
    ],
    grossAmount: 63.00,
    discountAmount: 3.00,
    netAmount: 60.00,
    totalFoodCost: 13.77,
    grossProfit: 46.23,
    paymentMethod: 'Card',
    recordedBy: 'Alex Rivera (Manager)'
  },
  {
    id: 'sal_102',
    branchId: 'b1',
    date: '2026-07-23T14:30:00.000Z',
    items: [
      { menuItemId: 'm_4', menuItemName: 'Pepperoni Pizza 12"', quantity: 2, unitPrice: 18.00, totalPrice: 36.00, foodCostAtSale: 3.85 },
      { menuItemId: 'm_7', menuItemName: 'Artisan Cappuccino', quantity: 2, unitPrice: 4.80, totalPrice: 9.60, foodCostAtSale: 0.61 }
    ],
    grossAmount: 45.60,
    discountAmount: 0,
    netAmount: 45.60,
    totalFoodCost: 8.92,
    grossProfit: 36.68,
    paymentMethod: 'Telebirr',
    recordedBy: 'Alex Rivera (Manager)'
  },
  {
    id: 'sal_103',
    branchId: 'b2',
    date: '2026-07-23T11:00:00.000Z',
    items: [
      { menuItemId: 'm_2', menuItemName: 'Double Cheeseburger Deluxe', quantity: 4, unitPrice: 16.90, totalPrice: 67.60, foodCostAtSale: 5.82 },
      { menuItemId: 'm_6', menuItemName: 'Crispy French Fries', quantity: 4, unitPrice: 5.50, totalPrice: 22.00, foodCostAtSale: 0.72 },
      { menuItemId: 'm_8', menuItemName: 'Chilled Cola 330ml', quantity: 4, unitPrice: 3.00, totalPrice: 12.00, foodCostAtSale: 0.50 }
    ],
    grossAmount: 101.60,
    discountAmount: 5.00,
    netAmount: 96.60,
    totalFoodCost: 28.16,
    grossProfit: 68.44,
    paymentMethod: 'Card',
    recordedBy: 'Sarah Jenkins (Manager)'
  },
  {
    id: 'sal_104',
    branchId: 'b3',
    date: '2026-07-22T19:20:00.000Z',
    items: [
      { menuItemId: 'm_5', menuItemName: 'Classic Margherita Pizza 12"', quantity: 3, unitPrice: 15.50, totalPrice: 46.50, foodCostAtSale: 3.33 },
      { menuItemId: 'm_3', menuItemName: 'Grilled Chicken Sandwich', quantity: 2, unitPrice: 13.50, totalPrice: 27.00, foodCostAtSale: 2.84 }
    ],
    grossAmount: 73.50,
    discountAmount: 0,
    netAmount: 73.50,
    totalFoodCost: 15.67,
    grossProfit: 57.83,
    paymentMethod: 'Cash',
    recordedBy: 'Daniel Vance (Manager)'
  }
];

export const INITIAL_PURCHASES: Purchase[] = [
  {
    id: 'pur_1',
    branchId: 'b1',
    ingredientId: 'ing_1',
    ingredientName: 'Gourmet Beef Patty (180g)',
    quantity: 100,
    unit: 'pcs',
    unitPrice: 2.10,
    totalCost: 210.00,
    supplier: 'Prime Butchery Co.',
    date: '2026-07-20T09:00:00.000Z',
    recordedBy: 'Marcus Vance (Storekeeper)',
    invoiceRef: 'INV-PB-9912'
  },
  {
    id: 'pur_2',
    branchId: 'b2',
    ingredientId: 'ing_14',
    ingredientName: 'Arabica Espresso Beans',
    quantity: 5000,
    unit: 'g',
    unitPrice: 0.022,
    totalCost: 110.00,
    supplier: 'RoastMaster Coffee',
    date: '2026-07-17T14:30:00.000Z',
    recordedBy: 'David Kim (Storekeeper)',
    invoiceRef: 'INV-RM-3301'
  },
  {
    id: 'pur_3',
    branchId: 'b1',
    ingredientId: 'ing_8',
    ingredientName: 'Shredded Mozzarella Cheese',
    quantity: 10000,
    unit: 'g',
    unitPrice: 0.012,
    totalCost: 120.00,
    supplier: 'Valley Dairy Farms',
    date: '2026-07-19T10:15:00.000Z',
    recordedBy: 'Marcus Vance (Storekeeper)',
    invoiceRef: 'INV-VD-4410'
  }
];

export const INITIAL_PHYSICAL_COUNTS: PhysicalCountRecord[] = [
  {
    id: 'pc_1',
    branchId: 'b1',
    countDate: '2026-07-21T21:00:00.000Z',
    conductedBy: 'Marcus Vance (Storekeeper)',
    status: 'Completed',
    totalMonetaryLossGain: -23.40,
    notes: 'End of week stock audit for Downtown branch',
    items: [
      {
        ingredientId: 'ing_1',
        ingredientName: 'Gourmet Beef Patty (180g)',
        unit: 'pcs',
        theoreticalQty: 150,
        actualQty: 145,
        differenceQty: -5,
        unitCost: 2.10,
        monetaryLossGain: -10.50,
        variancePercent: -3.33,
        reason: 'Waste',
        notes: 'Overcooked 3, dropped 2 on floor during peak rush'
      },
      {
        ingredientId: 'ing_4',
        ingredientName: 'Fresh Iceberg Lettuce',
        unit: 'g',
        theoreticalQty: 5500,
        actualQty: 5200,
        differenceQty: -300,
        unitCost: 0.004,
        monetaryLossGain: -1.20,
        variancePercent: -5.45,
        reason: 'Spoilage',
        notes: 'Outer leaves wilted and trimmed'
      },
      {
        ingredientId: 'ing_8',
        ingredientName: 'Shredded Mozzarella Cheese',
        unit: 'g',
        theoreticalQty: 7100,
        actualQty: 6200,
        differenceQty: -900,
        unitCost: 0.012,
        monetaryLossGain: -10.80,
        variancePercent: -12.68,
        reason: 'Over-portioning',
        notes: 'Line cooks using extra cheese per pizza without weighing'
      }
    ]
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_1',
    branchId: 'b1',
    date: '2026-07-01T00:00:00.000Z',
    category: 'Rent',
    amount: 3500.00,
    paymentMethod: 'Bank Transfer',
    description: 'Monthly commercial lease - Downtown Flagship',
    receiptRef: 'LEASE-DT-0726',
    recordedBy: 'Laura Chen (Accountant)'
  },
  {
    id: 'exp_2',
    branchId: 'b1',
    date: '2026-07-15T00:00:00.000Z',
    category: 'Utilities (Electricity/Water)',
    amount: 820.50,
    paymentMethod: 'Bank Transfer',
    description: 'Electric & Water utility bill for July',
    receiptRef: 'UTIL-CITY-8812',
    recordedBy: 'Laura Chen (Accountant)'
  },
  {
    id: 'exp_3',
    branchId: 'b2',
    date: '2026-07-01T00:00:00.000Z',
    category: 'Rent',
    amount: 4200.00,
    paymentMethod: 'Bank Transfer',
    description: 'Monthly concession rent - Airport Concourse B',
    receiptRef: 'LEASE-AP-0726',
    recordedBy: 'Laura Chen (Accountant)'
  },
  {
    id: 'exp_4',
    branchId: 'b1',
    date: '2026-07-18T00:00:00.000Z',
    category: 'Marketing & Ads',
    amount: 350.00,
    paymentMethod: 'Card',
    description: 'Local Instagram & Google Maps sponsored promotion',
    receiptRef: 'FB-ADS-9912',
    recordedBy: 'Alex Rivera (Manager)'
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp_1',
    branchId: 'b1',
    name: 'Alex Rivera',
    position: 'Manager',
    baseSalary: 3200,
    phone: '+1 (555) 234-5678',
    email: 'alex.rivera@restaurant.com',
    joinDate: '2024-03-15',
    isActive: true
  },
  {
    id: 'emp_2',
    branchId: 'b1',
    name: 'Marco Rossi',
    position: 'Head Chef',
    baseSalary: 2800,
    phone: '+1 (555) 345-6789',
    email: 'marco.rossi@restaurant.com',
    joinDate: '2024-05-01',
    isActive: true
  },
  {
    id: 'emp_3',
    branchId: 'b1',
    name: 'Marcus Vance',
    position: 'Storekeeper',
    baseSalary: 2100,
    phone: '+1 (555) 456-7890',
    email: 'marcus.vance@restaurant.com',
    joinDate: '2024-08-10',
    isActive: true
  },
  {
    id: 'emp_4',
    branchId: 'b1',
    name: 'Laura Chen',
    position: 'Accountant',
    baseSalary: 2900,
    phone: '+1 (555) 567-8901',
    email: 'laura.chen@restaurant.com',
    joinDate: '2024-01-10',
    isActive: true
  },
  {
    id: 'emp_5',
    branchId: 'b2',
    name: 'Sarah Jenkins',
    position: 'Manager',
    baseSalary: 3300,
    phone: '+1 (555) 678-9012',
    email: 'sarah.j@restaurant.com',
    joinDate: '2024-04-12',
    isActive: true
  },
  {
    id: 'emp_6',
    branchId: 'b2',
    name: 'David Kim',
    position: 'Storekeeper',
    baseSalary: 2150,
    phone: '+1 (555) 789-0123',
    email: 'david.kim@restaurant.com',
    joinDate: '2025-01-15',
    isActive: true
  }
];

export const INITIAL_PAYROLL: PayrollRecord[] = [
  {
    id: 'pay_1',
    branchId: 'b1',
    employeeId: 'emp_1',
    employeeName: 'Alex Rivera',
    position: 'Manager',
    periodMonth: '2026-06',
    baseSalary: 3200,
    attendanceDays: 26,
    workingDaysInMonth: 26,
    bonuses: 250,
    deductions: 0,
    salaryAdvances: 0,
    netPay: 3450,
    paymentStatus: 'Paid',
    paymentDate: '2026-06-30'
  },
  {
    id: 'pay_2',
    branchId: 'b1',
    employeeId: 'emp_2',
    employeeName: 'Marco Rossi',
    position: 'Head Chef',
    periodMonth: '2026-06',
    baseSalary: 2800,
    attendanceDays: 25,
    workingDaysInMonth: 26,
    bonuses: 150,
    deductions: 107.69, // 1 day absence deduction
    salaryAdvances: 200,
    netPay: 2642.31,
    paymentStatus: 'Paid',
    paymentDate: '2026-06-30'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit_1',
    timestamp: '2026-07-23T14:30:00.000Z',
    userId: 'u_1',
    userName: 'Alex Rivera',
    userRole: 'Manager',
    action: 'Recorded Sale #sal_102 ($45.60)',
    module: 'Sales',
    details: '2 x Pepperoni Pizza, 2 x Cappuccino. Inventory stock automatically deducted.',
    branchId: 'b1'
  },
  {
    id: 'audit_2',
    timestamp: '2026-07-21T21:05:00.000Z',
    userId: 'u_3',
    userName: 'Marcus Vance',
    userRole: 'Storekeeper',
    action: 'Submitted Physical Count #pc_1',
    module: 'Variance',
    details: 'Reconciled 3 ingredients. Recorded net variance loss of -$23.40 (Waste, Spoilage, Over-portioning).',
    branchId: 'b1'
  },
  {
    id: 'audit_3',
    timestamp: '2026-07-20T09:10:00.000Z',
    userId: 'u_3',
    userName: 'Marcus Vance',
    userRole: 'Storekeeper',
    action: 'Added Purchase #pur_1 ($210.00)',
    module: 'Purchases',
    details: '100 pcs Gourmet Beef Patty at $2.10/pc from Prime Butchery Co.',
    branchId: 'b1'
  }
];
