export type BranchId = string;

export type UserRole = 'Owner' | 'Manager' | 'Storekeeper' | 'Accountant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId?: string; // If null/undefined, applies to all
}

export interface Branch {
  id: BranchId;
  name: string;
  code: string;
  location: string;
  phone: string;
  isMain?: boolean;
}

export type IngredientUnit = 'kg' | 'g' | 'L' | 'ml' | 'pcs' | 'pack' | 'can' | 'portion' | 'bottle';

export interface Ingredient {
  id: string;
  name: string;
  category: 'Meat & Poultry' | 'Dairy & Eggs' | 'Produce' | 'Dry Goods & Bakery' | 'Beverages' | 'Sauces & Oils' | 'Packaging' | 'Spices & Condiments';
  unit: IngredientUnit;
  purchasePrice: number; // Cost per unit
  minStockLevel: Record<BranchId, number>; // Min threshold per branch
  stock: Record<BranchId, number>; // Current actual stock per branch
  supplier: string;
  lastUpdated: string;
}

export interface RecipeIngredient {
  ingredientId: string;
  quantity: number; // Quantity in ingredient unit
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Burgers & Sandwiches' | 'Pizzas & Pasta' | 'Main Courses' | 'Sides & Starter' | 'Beverages & Desserts' | 'Breakfast';
  sellingPrice: number;
  portionSize: string;
  recipe: RecipeIngredient[];
  description?: string;
  isActive: boolean;
}

export interface SaleItem {
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  foodCostAtSale: number; // Snapshot of food cost per unit at time of sale
}

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Telebirr' | 'Card' | 'Mobile Money';

export interface Sale {
  id: string;
  branchId: BranchId;
  date: string; // ISO string
  items: SaleItem[];
  grossAmount: number;
  discountAmount: number;
  netAmount: number;
  totalFoodCost: number;
  grossProfit: number;
  paymentMethod: PaymentMethod;
  recordedBy: string;
  notes?: string;
}

export interface Purchase {
  id: string;
  branchId: BranchId;
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: IngredientUnit;
  unitPrice: number;
  totalCost: number;
  supplier: string;
  date: string;
  recordedBy: string;
  invoiceRef?: string;
  notes?: string;
}

export type VarianceReason = 
  | 'Waste' 
  | 'Spoilage' 
  | 'Staff meals' 
  | 'Over-portioning' 
  | 'Theft' 
  | 'Counting error' 
  | 'Expired' 
  | 'Other';

export interface VarianceItem {
  ingredientId: string;
  ingredientName: string;
  unit: IngredientUnit;
  theoreticalQty: number;
  actualQty: number;
  differenceQty: number; // actualQty - theoreticalQty
  unitCost: number;
  monetaryLossGain: number; // differenceQty * unitCost (negative is loss)
  variancePercent: number; // (differenceQty / theoreticalQty) * 100
  reason: VarianceReason;
  notes?: string;
}

export interface PhysicalCountRecord {
  id: string;
  branchId: BranchId;
  countDate: string;
  conductedBy: string;
  items: VarianceItem[];
  totalMonetaryLossGain: number;
  status: 'Completed' | 'Pending Review';
  notes?: string;
}

export type ExpenseCategory = 
  | 'Salaries & Wages' 
  | 'Rent' 
  | 'Utilities (Electricity/Water)' 
  | 'Internet & Phone' 
  | 'Fuel & Generator' 
  | 'Maintenance & Repairs' 
  | 'Cleaning & Hygiene' 
  | 'Marketing & Ads' 
  | 'Licenses & Permits' 
  | 'Miscellaneous';

export interface Expense {
  id: string;
  branchId: BranchId;
  date: string;
  category: ExpenseCategory;
  amount: number;
  paymentMethod: PaymentMethod;
  description: string;
  receiptRef?: string;
  recordedBy: string;
}

export interface Employee {
  id: string;
  branchId: BranchId;
  name: string;
  position: 'Head Chef' | 'Sous Chef' | 'Line Cook' | 'Kitchen Assistant' | 'Head Waiter' | 'Bartender' | 'Cleaner' | 'Manager' | 'Storekeeper' | 'Accountant';
  baseSalary: number;
  phone: string;
  email: string;
  joinDate: string;
  isActive: boolean;
}

export interface PayrollRecord {
  id: string;
  branchId: BranchId;
  employeeId: string;
  employeeName: string;
  position: string;
  periodMonth: string; // e.g. "2026-07"
  baseSalary: number;
  attendanceDays: number;
  workingDaysInMonth: number;
  bonuses: number;
  deductions: number;
  salaryAdvances: number;
  netPay: number;
  paymentStatus: 'Paid' | 'Pending';
  paymentDate?: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: 'Sales' | 'Inventory' | 'Purchases' | 'Variance' | 'Expenses' | 'Payroll' | 'Menu' | 'Settings';
  details: string;
  branchId?: BranchId;
}

export interface DashboardMetrics {
  grossSales: number;
  netSales: number;
  grossProfit: number;
  netProfit: number;
  totalExpenses: number;
  inventoryValue: number;
  totalFoodCost: number;
  lowStockCount: number;
  totalOrdersCount: number;
}
