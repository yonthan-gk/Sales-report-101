import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { 
  Branch, 
  Ingredient, 
  MenuItem, 
  Sale, 
  Purchase, 
  PhysicalCountRecord, 
  Expense, 
  Employee, 
  PayrollRecord, 
  AuditLog, 
  UserRole, 
  User, 
  PaymentMethod,
  VarianceItem,
  ExpenseCategory,
  DashboardMetrics
} from '../types';
import { 
  INITIAL_BRANCHES, 
  INITIAL_INGREDIENTS, 
  INITIAL_MENU_ITEMS, 
  INITIAL_SALES, 
  INITIAL_PURCHASES, 
  INITIAL_PHYSICAL_COUNTS, 
  INITIAL_EXPENSES, 
  INITIAL_EMPLOYEES, 
  INITIAL_PAYROLL, 
  INITIAL_AUDIT_LOGS 
} from '../data/initialData';
import { calculateRecipeCost } from '../utils/formatters';

interface AppContextType {
  branches: Branch[];
  selectedBranchId: string; // 'all' or branchId
  setSelectedBranchId: (id: string) => void;
  currentUser: User;
  setCurrentUserRole: (role: UserRole) => void;
  
  ingredients: Ingredient[];
  menuItems: MenuItem[];
  sales: Sale[];
  purchases: Purchase[];
  physicalCounts: PhysicalCountRecord[];
  expenses: Expense[];
  employees: Employee[];
  payroll: PayrollRecord[];
  auditLogs: AuditLog[];

  // Actions
  recordSale: (saleData: {
    branchId: string;
    items: { menuItemId: string; quantity: number }[];
    paymentMethod: PaymentMethod;
    discountAmount?: number;
    notes?: string;
  }) => { success: boolean; message: string; sale?: Sale };

  addPurchase: (purchaseData: {
    branchId: string;
    ingredientId: string;
    quantity: number;
    unitPrice: number;
    supplier: string;
    invoiceRef?: string;
    notes?: string;
  }) => void;

  recordPhysicalCount: (countData: {
    branchId: string;
    items: {
      ingredientId: string;
      actualQty: number;
      reason: VarianceItem['reason'];
      notes?: string;
    }[];
    notes?: string;
  }) => void;

  addExpense: (expenseData: {
    branchId: string;
    category: ExpenseCategory;
    amount: number;
    paymentMethod: PaymentMethod;
    description: string;
    receiptRef?: string;
  }) => void;

  addIngredient: (ingredient: Omit<Ingredient, 'id' | 'lastUpdated'>) => void;
  updateIngredientPrice: (ingredientId: string, newPrice: number) => void;
  bulkImportIngredients: (
    items: {
      name: string;
      category: Ingredient['category'];
      unit: IngredientUnit;
      purchasePrice: number;
      supplier: string;
      minStockLevel: number;
      initialStock: number;
    }[],
    overwriteExisting?: boolean
  ) => { addedCount: number; updatedCount: number };

  addMenuItem: (menuItem: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (menuItem: MenuItem) => void;
  toggleMenuItemStatus: (menuItemId: string) => void;
  bulkImportMenuItems: (
    items: {
      name: string;
      category: MenuItem['category'];
      sellingPrice: number;
      portionSize: string;
      description: string;
      isActive: boolean;
      recipe: RecipeIngredient[];
    }[],
    overwriteExisting?: boolean
  ) => { addedCount: number; updatedCount: number };

  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (employee: Employee) => void;
  processPayroll: (payroll: Omit<PayrollRecord, 'id'>) => void;

  resetToDefaultData: () => void;

  // Helpers
  getMetrics: (branchIdFilter?: string, dateRange?: { start?: string; end?: string }) => DashboardMetrics;
  getLowStockIngredients: (branchIdFilter?: string) => { ingredient: Ingredient; currentStock: number; minStock: number; branchName: string }[];
  getBranchName: (branchId: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'rms_app_state_v1';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [branches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'usr_owner',
    name: 'Executive Owner',
    email: 'owner@restaurant.com',
    role: 'Owner'
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>(INITIAL_INGREDIENTS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES);
  const [purchases, setPurchases] = useState<Purchase[]>(INITIAL_PURCHASES);
  const [physicalCounts, setPhysicalCounts] = useState<PhysicalCountRecord[]>(INITIAL_PHYSICAL_COUNTS);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [payroll, setPayroll] = useState<PayrollRecord[]>(INITIAL_PAYROLL);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.ingredients) setIngredients(data.ingredients);
        if (data.menuItems) setMenuItems(data.menuItems);
        if (data.sales) setSales(data.sales);
        if (data.purchases) setPurchases(data.purchases);
        if (data.physicalCounts) setPhysicalCounts(data.physicalCounts);
        if (data.expenses) setExpenses(data.expenses);
        if (data.employees) setEmployees(data.employees);
        if (data.payroll) setPayroll(data.payroll);
        if (data.auditLogs) setAuditLogs(data.auditLogs);
      }
    } catch (e) {
      console.error('Failed to load local storage state:', e);
    }
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    try {
      const stateToSave = {
        ingredients,
        menuItems,
        sales,
        purchases,
        physicalCounts,
        expenses,
        employees,
        payroll,
        auditLogs
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Failed to save state to local storage:', e);
    }
  }, [ingredients, menuItems, sales, purchases, physicalCounts, expenses, employees, payroll, auditLogs]);

  const logAction = (
    action: string, 
    module: AuditLog['module'], 
    details: string, 
    branchId?: string
  ) => {
    const newLog: AuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      module,
      details,
      branchId: branchId || (selectedBranchId !== 'all' ? selectedBranchId : 'b1')
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const setCurrentUserRole = (role: UserRole) => {
    setCurrentUser(prev => ({ ...prev, role }));
  };

  const getBranchName = (branchId: string): string => {
    if (branchId === 'all') return 'All Branches';
    const b = branches.find(item => item.id === branchId);
    return b ? b.name : branchId;
  };

  // 1. Record Sale with Automatic Recipe Stock Deduction
  const recordSale = (saleData: {
    branchId: string;
    items: { menuItemId: string; quantity: number }[];
    paymentMethod: PaymentMethod;
    discountAmount?: number;
    notes?: string;
  }) => {
    const { branchId, items, paymentMethod, discountAmount = 0, notes } = saleData;

    if (!items || items.length === 0) {
      return { success: false, message: 'No menu items selected for sale.' };
    }

    // Map menu items & check availability
    const saleItems = [];
    let grossAmount = 0;
    let totalFoodCost = 0;

    const ingredientDeductions: Record<string, number> = {};

    for (const item of items) {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      if (!menuItem) continue;

      const itemFoodCost = calculateRecipeCost(menuItem.recipe, ingredients);
      const itemTotalPrice = menuItem.sellingPrice * item.quantity;
      const itemTotalCost = itemFoodCost * item.quantity;

      grossAmount += itemTotalPrice;
      totalFoodCost += itemTotalCost;

      saleItems.push({
        menuItemId: menuItem.id,
        menuItemName: menuItem.name,
        quantity: item.quantity,
        unitPrice: menuItem.sellingPrice,
        totalPrice: itemTotalPrice,
        foodCostAtSale: itemFoodCost
      });

      // Accumulate recipe ingredients for automatic stock deduction
      for (const recipeItem of menuItem.recipe) {
        const requiredQty = recipeItem.quantity * item.quantity;
        ingredientDeductions[recipeItem.ingredientId] = (ingredientDeductions[recipeItem.ingredientId] || 0) + requiredQty;
      }
    }

    const netAmount = Math.max(0, grossAmount - discountAmount);
    const grossProfit = netAmount - totalFoodCost;

    const newSale: Sale = {
      id: `sal_${Date.now()}`,
      branchId,
      date: new Date().toISOString(),
      items: saleItems,
      grossAmount,
      discountAmount,
      netAmount,
      totalFoodCost,
      grossProfit,
      paymentMethod,
      recordedBy: `${currentUser.name} (${currentUser.role})`,
      notes
    };

    // Apply automatic ingredient stock deduction
    setIngredients(prev => prev.map(ing => {
      const deduction = ingredientDeductions[ing.id];
      if (deduction) {
        const currentBranchStock = ing.stock[branchId] || 0;
        const newBranchStock = Math.max(0, currentBranchStock - deduction);
        return {
          ...ing,
          stock: {
            ...ing.stock,
            [branchId]: newBranchStock
          }
        };
      }
      return ing;
    }));

    setSales(prev => [newSale, ...prev]);

    logAction(
      `Recorded Sale #${newSale.id.slice(-6)} ($${netAmount.toFixed(2)})`,
      'Sales',
      `Sold ${saleItems.length} items at ${getBranchName(branchId)}. Deducted ingredients: ${Object.keys(ingredientDeductions).length} types.`,
      branchId
    );

    return { success: true, message: 'Sale recorded & stock deducted automatically!', sale: newSale };
  };

  // 2. Add Purchase & Auto-update Price + Stock
  const addPurchase = (purchaseData: {
    branchId: string;
    ingredientId: string;
    quantity: number;
    unitPrice: number;
    supplier: string;
    invoiceRef?: string;
    notes?: string;
  }) => {
    const ing = ingredients.find(i => i.id === purchaseData.ingredientId);
    if (!ing) return;

    const totalCost = purchaseData.quantity * purchaseData.unitPrice;

    const newPurchase: Purchase = {
      id: `pur_${Date.now()}`,
      branchId: purchaseData.branchId,
      ingredientId: purchaseData.ingredientId,
      ingredientName: ing.name,
      quantity: purchaseData.quantity,
      unit: ing.unit,
      unitPrice: purchaseData.unitPrice,
      totalCost,
      supplier: purchaseData.supplier,
      date: new Date().toISOString(),
      recordedBy: `${currentUser.name} (${currentUser.role})`,
      invoiceRef: purchaseData.invoiceRef,
      notes: purchaseData.notes
    };

    // Update ingredient stock AND update purchase price dynamically
    setIngredients(prev => prev.map(item => {
      if (item.id === purchaseData.ingredientId) {
        const currentBranchStock = item.stock[purchaseData.branchId] || 0;
        return {
          ...item,
          purchasePrice: purchaseData.unitPrice, // Auto updates recipe costs system-wide!
          stock: {
            ...item.stock,
            [purchaseData.branchId]: currentBranchStock + purchaseData.quantity
          },
          supplier: purchaseData.supplier,
          lastUpdated: new Date().toISOString().slice(0, 10)
        };
      }
      return item;
    }));

    setPurchases(prev => [newPurchase, ...prev]);

    logAction(
      `Added Purchase #${newPurchase.id.slice(-6)} ($${totalCost.toFixed(2)})`,
      'Purchases',
      `Bought ${purchaseData.quantity} ${ing.unit} of ${ing.name} at $${purchaseData.unitPrice}/${ing.unit}. Cost updated!`,
      purchaseData.branchId
    );
  };

  // 3. Physical Count & Stock Reconciliation Variance
  const recordPhysicalCount = (countData: {
    branchId: string;
    items: {
      ingredientId: string;
      actualQty: number;
      reason: VarianceItem['reason'];
      notes?: string;
    }[];
    notes?: string;
  }) => {
    const { branchId, items, notes } = countData;

    let totalMonetaryLossGain = 0;
    const varianceItems: VarianceItem[] = [];
    const stockUpdates: Record<string, number> = {};

    for (const countItem of items) {
      const ing = ingredients.find(i => i.id === countItem.ingredientId);
      if (!ing) continue;

      const theoreticalQty = ing.stock[branchId] || 0;
      const diff = countItem.actualQty - theoreticalQty;
      const monetaryVal = diff * ing.purchasePrice;
      const variancePct = theoreticalQty > 0 ? (diff / theoreticalQty) * 100 : 0;

      totalMonetaryLossGain += monetaryVal;

      varianceItems.push({
        ingredientId: ing.id,
        ingredientName: ing.name,
        unit: ing.unit,
        theoreticalQty,
        actualQty: countItem.actualQty,
        differenceQty: diff,
        unitCost: ing.purchasePrice,
        monetaryLossGain: monetaryVal,
        variancePercent: variancePct,
        reason: countItem.reason,
        notes: countItem.notes
      });

      stockUpdates[ing.id] = countItem.actualQty;
    }

    const newRecord: PhysicalCountRecord = {
      id: `pc_${Date.now()}`,
      branchId,
      countDate: new Date().toISOString(),
      conductedBy: `${currentUser.name} (${currentUser.role})`,
      items: varianceItems,
      totalMonetaryLossGain,
      status: 'Completed',
      notes
    };

    // Update actual branch inventory stock to match the physical count!
    setIngredients(prev => prev.map(ing => {
      if (stockUpdates[ing.id] !== undefined) {
        return {
          ...ing,
          stock: {
            ...ing.stock,
            [branchId]: stockUpdates[ing.id]
          }
        };
      }
      return ing;
    }));

    setPhysicalCounts(prev => [newRecord, ...prev]);

    logAction(
      `Reconciled Stock Count #${newRecord.id.slice(-6)}`,
      'Variance',
      `Physical count recorded for ${varianceItems.length} items at ${getBranchName(branchId)}. Net variance impact: $${totalMonetaryLossGain.toFixed(2)}.`,
      branchId
    );
  };

  // 4. Operating Expenses
  const addExpense = (expenseData: {
    branchId: string;
    category: ExpenseCategory;
    amount: number;
    paymentMethod: PaymentMethod;
    description: string;
    receiptRef?: string;
  }) => {
    const newExpense: Expense = {
      id: `exp_${Date.now()}`,
      branchId: expenseData.branchId,
      date: new Date().toISOString(),
      category: expenseData.category,
      amount: expenseData.amount,
      paymentMethod: expenseData.paymentMethod,
      description: expenseData.description,
      receiptRef: expenseData.receiptRef,
      recordedBy: `${currentUser.name} (${currentUser.role})`
    };

    setExpenses(prev => [newExpense, ...prev]);

    logAction(
      `Logged Expense: ${expenseData.category} ($${expenseData.amount.toFixed(2)})`,
      'Expenses',
      `${expenseData.description} at ${getBranchName(expenseData.branchId)}`,
      expenseData.branchId
    );
  };

  // 5. Ingredients management
  const addIngredient = (ingredientData: Omit<Ingredient, 'id' | 'lastUpdated'>) => {
    const newIng: Ingredient = {
      ...ingredientData,
      id: `ing_${Date.now()}`,
      lastUpdated: new Date().toISOString().slice(0, 10)
    };
    setIngredients(prev => [...prev, newIng]);
    logAction(`Created Ingredient: ${newIng.name}`, 'Inventory', `Category: ${newIng.category}, Unit: ${newIng.unit}`);
  };

  const updateIngredientPrice = (ingredientId: string, newPrice: number) => {
    setIngredients(prev => prev.map(ing => {
      if (ing.id === ingredientId) {
        return {
          ...ing,
          purchasePrice: newPrice,
          lastUpdated: new Date().toISOString().slice(0, 10)
        };
      }
      return ing;
    }));
    logAction(`Updated Unit Price for ingredient #${ingredientId}`, 'Inventory', `New purchase price set to $${newPrice.toFixed(2)}`);
  };

  const bulkImportIngredients = (
    items: {
      name: string;
      category: Ingredient['category'];
      unit: IngredientUnit;
      purchasePrice: number;
      supplier: string;
      minStockLevel: number;
      initialStock: number;
    }[],
    overwriteExisting: boolean = true
  ) => {
    let addedCount = 0;
    let updatedCount = 0;

    setIngredients(prev => {
      const existingMap = new Map(prev.map(i => [i.name.toLowerCase().trim(), i]));
      const updatedList = [...prev];

      items.forEach((item, idx) => {
        const key = item.name.toLowerCase().trim();
        const existing = existingMap.get(key);

        if (existing && overwriteExisting) {
          const index = updatedList.findIndex(i => i.id === existing.id);
          if (index >= 0) {
            const updatedStock = { ...existing.stock };
            const updatedMinStock = { ...existing.minStockLevel };

            branches.forEach(b => {
              if (item.initialStock > 0) updatedStock[b.id] = item.initialStock;
              if (item.minStockLevel > 0) updatedMinStock[b.id] = item.minStockLevel;
            });

            updatedList[index] = {
              ...existing,
              category: item.category || existing.category,
              unit: item.unit || existing.unit,
              purchasePrice: item.purchasePrice > 0 ? item.purchasePrice : existing.purchasePrice,
              supplier: item.supplier || existing.supplier,
              stock: updatedStock,
              minStockLevel: updatedMinStock,
              lastUpdated: new Date().toISOString().slice(0, 10)
            };
            updatedCount++;
          }
        } else if (!existing) {
          const stockPerBranch: Record<string, number> = {};
          const minStockPerBranch: Record<string, number> = {};
          branches.forEach(b => {
            stockPerBranch[b.id] = item.initialStock || 100;
            minStockPerBranch[b.id] = item.minStockLevel || 20;
          });

          const newIng: Ingredient = {
            id: `ing_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
            name: item.name,
            category: item.category,
            unit: item.unit,
            purchasePrice: item.purchasePrice,
            supplier: item.supplier || 'General Wholesaler',
            stock: stockPerBranch,
            minStockLevel: minStockPerBranch,
            lastUpdated: new Date().toISOString().slice(0, 10)
          };
          updatedList.push(newIng);
          existingMap.set(key, newIng);
          addedCount++;
        }
      });

      return updatedList;
    });

    logAction(
      `Bulk CSV Import: ${addedCount + updatedCount} Ingredients`,
      'Inventory',
      `Processed CSV upload: ${addedCount} new ingredients created, ${updatedCount} existing items updated.`
    );

    return { addedCount, updatedCount };
  };

  // 6. Menu & Recipes management
  const addMenuItem = (menuItemData: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...menuItemData,
      id: `m_${Date.now()}`
    };
    setMenuItems(prev => [...prev, newItem]);
    logAction(`Added Menu Item: ${newItem.name}`, 'Menu', `Price: $${newItem.sellingPrice.toFixed(2)}, Ingredients: ${newItem.recipe.length}`);
  };

  const updateMenuItem = (item: MenuItem) => {
    setMenuItems(prev => prev.map(m => m.id === item.id ? item : m));
    logAction(`Updated Menu Item: ${item.name}`, 'Menu', `Price: $${item.sellingPrice.toFixed(2)}`);
  };

  const toggleMenuItemStatus = (menuItemId: string) => {
    setMenuItems(prev => prev.map(m => m.id === menuItemId ? { ...m, isActive: !m.isActive } : m));
  };

  const bulkImportMenuItems = (
    items: {
      name: string;
      category: MenuItem['category'];
      sellingPrice: number;
      portionSize: string;
      description: string;
      isActive: boolean;
      recipe: RecipeIngredient[];
    }[],
    overwriteExisting: boolean = true
  ) => {
    let addedCount = 0;
    let updatedCount = 0;

    setMenuItems(prev => {
      const existingMap = new Map(prev.map(m => [m.name.toLowerCase().trim(), m]));
      const updatedList = [...prev];

      items.forEach((item, idx) => {
        const key = item.name.toLowerCase().trim();
        const existing = existingMap.get(key);

        if (existing && overwriteExisting) {
          const index = updatedList.findIndex(m => m.id === existing.id);
          if (index >= 0) {
            updatedList[index] = {
              ...existing,
              category: item.category || existing.category,
              sellingPrice: item.sellingPrice > 0 ? item.sellingPrice : existing.sellingPrice,
              portionSize: item.portionSize || existing.portionSize,
              description: item.description || existing.description,
              isActive: item.isActive !== undefined ? item.isActive : existing.isActive,
              recipe: item.recipe && item.recipe.length > 0 ? item.recipe : existing.recipe
            };
            updatedCount++;
          }
        } else if (!existing) {
          const newItem: MenuItem = {
            id: `m_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
            name: item.name,
            category: item.category,
            sellingPrice: item.sellingPrice,
            portionSize: item.portionSize || '1 Portion',
            description: item.description || '',
            isActive: item.isActive !== undefined ? item.isActive : true,
            recipe: item.recipe || []
          };
          updatedList.push(newItem);
          existingMap.set(key, newItem);
          addedCount++;
        }
      });

      return updatedList;
    });

    logAction(
      `Bulk CSV Import: ${addedCount + updatedCount} Menu Items`,
      'Menu',
      `Processed CSV upload: ${addedCount} new menu items created, ${updatedCount} existing items updated.`
    );

    return { addedCount, updatedCount };
  };

  // 7. Payroll & Staff
  const addEmployee = (employeeData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = {
      ...employeeData,
      id: `emp_${Date.now()}`
    };
    setEmployees(prev => [...prev, newEmp]);
    logAction(`Registered Employee: ${newEmp.name}`, 'Payroll', `Position: ${newEmp.position}, Base Salary: $${newEmp.baseSalary}`);
  };

  const updateEmployee = (emp: Employee) => {
    setEmployees(prev => prev.map(e => e.id === emp.id ? emp : e));
  };

  const processPayroll = (payrollData: Omit<PayrollRecord, 'id'>) => {
    const newRecord: PayrollRecord = {
      ...payrollData,
      id: `pay_${Date.now()}`
    };
    setPayroll(prev => [newRecord, ...prev]);

    // Automatically record corresponding expense entry for accounting integration
    addExpense({
      branchId: payrollData.branchId,
      category: 'Salaries & Wages',
      amount: payrollData.netPay,
      paymentMethod: 'Bank Transfer',
      description: `Payroll payout for ${payrollData.employeeName} (${payrollData.periodMonth})`,
      receiptRef: `PAYROLL-${newRecord.id.slice(-6)}`
    });

    logAction(
      `Processed Payroll for ${payrollData.employeeName} ($${payrollData.netPay.toFixed(2)})`,
      'Payroll',
      `Month: ${payrollData.periodMonth}, Net Pay: $${payrollData.netPay.toFixed(2)}`,
      payrollData.branchId
    );
  };

  const resetToDefaultData = () => {
    setIngredients(INITIAL_INGREDIENTS);
    setMenuItems(INITIAL_MENU_ITEMS);
    setSales(INITIAL_SALES);
    setPurchases(INITIAL_PURCHASES);
    setPhysicalCounts(INITIAL_PHYSICAL_COUNTS);
    setExpenses(INITIAL_EXPENSES);
    setEmployees(INITIAL_EMPLOYEES);
    setPayroll(INITIAL_PAYROLL);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  // 8. Calculations for Dashboard & Reports
  const getMetrics = (branchIdFilter = selectedBranchId, dateRange?: { start?: string; end?: string }): DashboardMetrics => {
    // Filter sales
    let filteredSales = sales;
    if (branchIdFilter !== 'all') {
      filteredSales = filteredSales.filter(s => s.branchId === branchIdFilter);
    }
    if (dateRange?.start) {
      filteredSales = filteredSales.filter(s => new Date(s.date) >= new Date(dateRange.start!));
    }
    if (dateRange?.end) {
      filteredSales = filteredSales.filter(s => new Date(s.date) <= new Date(dateRange.end!));
    }

    const grossSales = filteredSales.reduce((acc, s) => acc + s.grossAmount, 0);
    const netSales = filteredSales.reduce((acc, s) => acc + s.netAmount, 0);
    const totalFoodCost = filteredSales.reduce((acc, s) => acc + s.totalFoodCost, 0);
    const grossProfit = filteredSales.reduce((acc, s) => acc + s.grossProfit, 0);

    // Filter expenses
    let filteredExpenses = expenses;
    if (branchIdFilter !== 'all') {
      filteredExpenses = filteredExpenses.filter(e => e.branchId === branchIdFilter);
    }
    if (dateRange?.start) {
      filteredExpenses = filteredExpenses.filter(e => new Date(e.date) >= new Date(dateRange.start!));
    }
    if (dateRange?.end) {
      filteredExpenses = filteredExpenses.filter(e => new Date(e.date) <= new Date(dateRange.end!));
    }

    const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;

    // Inventory Valuation
    let inventoryValue = 0;
    ingredients.forEach(ing => {
      if (branchIdFilter === 'all') {
        Object.values(ing.stock).forEach((stk: number) => {
          inventoryValue += stk * ing.purchasePrice;
        });
      } else {
        const branchStock = ing.stock[branchIdFilter] || 0;
        inventoryValue += branchStock * ing.purchasePrice;
      }
    });

    // Low stock count
    const lowStockList = getLowStockIngredients(branchIdFilter);

    return {
      grossSales,
      netSales,
      grossProfit,
      netProfit,
      totalExpenses,
      inventoryValue,
      totalFoodCost,
      lowStockCount: lowStockList.length,
      totalOrdersCount: filteredSales.length
    };
  };

  const getLowStockIngredients = (branchIdFilter = selectedBranchId) => {
    const list: { ingredient: Ingredient; currentStock: number; minStock: number; branchName: string }[] = [];

    ingredients.forEach(ing => {
      if (branchIdFilter === 'all') {
        branches.forEach(b => {
          const currentStock = ing.stock[b.id] || 0;
          const minStock = ing.minStockLevel[b.id] || 0;
          if (currentStock <= minStock) {
            list.push({
              ingredient: ing,
              currentStock,
              minStock,
              branchName: b.name
            });
          }
        });
      } else {
        const currentStock = ing.stock[branchIdFilter] || 0;
        const minStock = ing.minStockLevel[branchIdFilter] || 0;
        if (currentStock <= minStock) {
          list.push({
            ingredient: ing,
            currentStock,
            minStock,
            branchName: getBranchName(branchIdFilter)
          });
        }
      }
    });

    return list;
  };

  const value = useMemo(() => ({
    branches,
    selectedBranchId,
    setSelectedBranchId,
    currentUser,
    setCurrentUserRole,
    ingredients,
    menuItems,
    sales,
    purchases,
    physicalCounts,
    expenses,
    employees,
    payroll,
    auditLogs,
    recordSale,
    addPurchase,
    recordPhysicalCount,
    addExpense,
    addIngredient,
    updateIngredientPrice,
    bulkImportIngredients,
    addMenuItem,
    updateMenuItem,
    toggleMenuItemStatus,
    bulkImportMenuItems,
    addEmployee,
    updateEmployee,
    processPayroll,
    resetToDefaultData,
    getMetrics,
    getLowStockIngredients,
    getBranchName
  }), [
    branches,
    selectedBranchId,
    currentUser,
    ingredients,
    menuItems,
    sales,
    purchases,
    physicalCounts,
    expenses,
    employees,
    payroll,
    auditLogs
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
};
