import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatPercentSimple, getItemFinancials } from '../../utils/formatters';
import { exportToExcel, exportToPDF } from '../../utils/exportUtils';
import { 
  BarChart3, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Calendar, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Boxes, 
  Scale, 
  Receipt, 
  Users 
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { 
    sales, 
    expenses, 
    ingredients, 
    menuItems, 
    physicalCounts, 
    payroll, 
    branches, 
    selectedBranchId, 
    getMetrics, 
    getBranchName 
  } = useApp();

  const [reportType, setReportType] = useState<
    'sales' | 'profit' | 'expenses' | 'inventory' | 'food_cost' | 'payroll' | 'branch_comp' | 'variance'
  >('sales');

  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'year' | 'all'>('month');

  const metrics = getMetrics(selectedBranchId);

  // 1. Sales Report Data
  const salesReportData = sales
    .filter(s => selectedBranchId === 'all' || s.branchId === selectedBranchId)
    .map(s => ({
      OrderRef: `#${s.id.slice(-6)}`,
      Date: new Date(s.date).toLocaleString(),
      Branch: getBranchName(s.branchId),
      ItemsCount: s.items.length,
      GrossSales: s.grossAmount,
      Discount: s.discountAmount,
      NetSales: s.netAmount,
      FoodCost: s.totalFoodCost,
      GrossProfit: s.grossProfit,
      PaymentMethod: s.paymentMethod
    }));

  // 2. Food Cost & Recipe Margin Analysis Report
  const foodCostReportData = menuItems.map(item => {
    const fin = getItemFinancials(item, ingredients);
    return {
      MenuItem: item.name,
      Category: item.category,
      PortionSize: item.portionSize,
      SellingPrice: item.sellingPrice,
      RecipeFoodCost: fin.foodCost,
      ProfitPerItem: fin.profit,
      FoodCostPct: `${fin.foodCostPercent.toFixed(1)}%`,
      MarginPct: `${fin.marginPercent.toFixed(1)}%`
    };
  });

  // 3. Inventory Valuation Data
  const inventoryReportData = ingredients.map(ing => {
    const stock = selectedBranchId === 'all' 
      ? Object.values(ing.stock).reduce((a: number, b: number) => a + b, 0)
      : (ing.stock[selectedBranchId] || 0);

    return {
      Ingredient: ing.name,
      Category: ing.category,
      Unit: ing.unit,
      PurchasePrice: ing.purchasePrice,
      CurrentStock: stock,
      Valuation: stock * ing.purchasePrice,
      Supplier: ing.supplier
    };
  });

  // 4. Expense Report Data
  const expenseReportData = expenses
    .filter(e => selectedBranchId === 'all' || e.branchId === selectedBranchId)
    .map(e => ({
      ReceiptRef: e.receiptRef || `#${e.id.slice(-6)}`,
      Date: new Date(e.date).toLocaleDateString(),
      Branch: getBranchName(e.branchId),
      Category: e.category,
      Description: e.description,
      PaymentMethod: e.paymentMethod,
      Amount: e.amount
    }));

  // 5. Variance Report Data
  const varianceReportData = physicalCounts
    .filter(p => selectedBranchId === 'all' || p.branchId === selectedBranchId)
    .flatMap(p => p.items.map(item => ({
      AuditRef: `#${p.id.slice(-6)}`,
      Date: new Date(p.countDate).toLocaleDateString(),
      Branch: getBranchName(p.branchId),
      Ingredient: item.ingredientName,
      TheoreticalQty: item.theoreticalQty,
      ActualQty: item.actualQty,
      DiffQty: item.differenceQty,
      MonetaryLossGain: item.monetaryLossGain,
      Reason: item.reason
    })));

  // Export handlers
  const handleExportExcel = () => {
    let data: Record<string, unknown>[] = [];
    let title = 'Report';

    if (reportType === 'sales') {
      data = salesReportData;
      title = 'Sales_Report';
    } else if (reportType === 'food_cost') {
      data = foodCostReportData;
      title = 'Food_Cost_Recipe_Report';
    } else if (reportType === 'inventory') {
      data = inventoryReportData;
      title = 'Inventory_Valuation_Report';
    } else if (reportType === 'expenses') {
      data = expenseReportData;
      title = 'Operating_Expense_Report';
    } else if (reportType === 'variance') {
      data = varianceReportData;
      title = 'Stock_Variance_Report';
    } else {
      data = salesReportData;
      title = 'Executive_Report';
    }

    exportToExcel(title, title, data);
  };

  const handleExportPDF = () => {
    if (reportType === 'sales') {
      const cols = [
        { header: 'Order Ref', dataKey: 'OrderRef' },
        { header: 'Date', dataKey: 'Date' },
        { header: 'Branch', dataKey: 'Branch' },
        { header: 'Net Sales ($)', dataKey: 'NetSales' },
        { header: 'Food Cost ($)', dataKey: 'FoodCost' },
        { header: 'Gross Profit ($)', dataKey: 'GrossProfit' },
        { header: 'Payment', dataKey: 'PaymentMethod' },
      ];
      exportToPDF('Sales & Profitability Report', `Branch: ${getBranchName(selectedBranchId)}`, cols, salesReportData);
    } else if (reportType === 'food_cost') {
      const cols = [
        { header: 'Menu Item', dataKey: 'MenuItem' },
        { header: 'Category', dataKey: 'Category' },
        { header: 'Selling Price', dataKey: 'SellingPrice' },
        { header: 'Recipe Cost', dataKey: 'RecipeFoodCost' },
        { header: 'Profit/Item', dataKey: 'ProfitPerItem' },
        { header: 'Cost %', dataKey: 'FoodCostPct' },
      ];
      exportToPDF('Food Cost & Recipe Margin Report', 'System-wide Analysis', cols, foodCostReportData);
    } else if (reportType === 'inventory') {
      const cols = [
        { header: 'Ingredient', dataKey: 'Ingredient' },
        { header: 'Category', dataKey: 'Category' },
        { header: 'Unit Cost', dataKey: 'PurchasePrice' },
        { header: 'Current Stock', dataKey: 'CurrentStock' },
        { header: 'Valuation ($)', dataKey: 'Valuation' },
        { header: 'Supplier', dataKey: 'Supplier' },
      ];
      exportToPDF('Inventory Valuation & Reorder Report', `Branch: ${getBranchName(selectedBranchId)}`, cols, inventoryReportData);
    } else if (reportType === 'expenses') {
      const cols = [
        { header: 'Ref #', dataKey: 'ReceiptRef' },
        { header: 'Date', dataKey: 'Date' },
        { header: 'Branch', dataKey: 'Branch' },
        { header: 'Category', dataKey: 'Category' },
        { header: 'Description', dataKey: 'Description' },
        { header: 'Amount ($)', dataKey: 'Amount' },
      ];
      exportToPDF('Operating Expense Audit Report', `Branch: ${getBranchName(selectedBranchId)}`, cols, expenseReportData);
    } else {
      const cols = [
        { header: 'Audit Ref', dataKey: 'AuditRef' },
        { header: 'Branch', dataKey: 'Branch' },
        { header: 'Ingredient', dataKey: 'Ingredient' },
        { header: 'Diff Qty', dataKey: 'DiffQty' },
        { header: 'Loss/Gain ($)', dataKey: 'MonetaryLossGain' },
        { header: 'Reason', dataKey: 'Reason' },
      ];
      exportToPDF('Stock Variance & Loss Audit', `Branch: ${getBranchName(selectedBranchId)}`, cols, varianceReportData);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-[#5A6D5D]" />
            <span>Executive Reports & Data Analytics</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Generate detailed financial and operational statements with export to Microsoft Excel (.xlsx) and PDF.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-3.5 py-2 rounded-xl transition text-xs shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-1.5 bg-[#D4A373] hover:bg-[#C29263] text-white font-semibold px-3.5 py-2 rounded-xl transition text-xs shadow-xs"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Report Types Navigator */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 bg-white p-2 border border-[#E5E1D8] rounded-xl text-xs font-semibold shadow-xs">
        {[
          { id: 'sales', label: 'Sales Report', icon: Receipt },
          { id: 'food_cost', label: 'Food Cost %', icon: DollarSign },
          { id: 'inventory', label: 'Valuation', icon: Boxes },
          { id: 'expenses', label: 'Expenses', icon: TrendingDown },
          { id: 'variance', label: 'Stock Loss', icon: Scale },
          { id: 'payroll', label: 'Payroll', icon: Users },
          { id: 'profit', label: 'Profitability', icon: TrendingUp },
          { id: 'branch_comp', label: 'Multi-Branch', icon: Building2 },
        ].map(item => {
          const Icon = item.icon;
          const isActive = reportType === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setReportType(item.id as typeof reportType)}
              className={`p-2.5 rounded-lg flex flex-col items-center space-y-1 text-center transition ${
                isActive 
                  ? 'bg-[#5A6D5D] text-white font-bold shadow-xs' 
                  : 'text-[#8A857C] hover:text-[#2D3436] hover:bg-[#F7F5F0]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate w-full text-[11px]">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Report Rendering Table */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
        
        {/* Table Header Controls */}
        <div className="p-4 bg-[#F7F5F0] border-b border-[#E5E1D8] flex justify-between items-center text-xs">
          <div className="font-bold text-[#2D3436] flex items-center space-x-2">
            <span className="capitalize text-[#5A6D5D] font-bold">{reportType.replace('_', ' ')} Statement</span>
            <span>•</span>
            <span className="text-[#8A857C]">{getBranchName(selectedBranchId)}</span>
          </div>

          <div className="text-[#8A857C] font-medium">
            Generated Real-time
          </div>
        </div>

        {/* Report Content */}
        <div className="overflow-x-auto">
          {reportType === 'sales' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                  <th className="p-3">Order Ref</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3 text-right">Gross ($)</th>
                  <th className="p-3 text-right">Discount</th>
                  <th className="p-3 text-right">Net Revenue ($)</th>
                  <th className="p-3 text-right">Food Cost ($)</th>
                  <th className="p-3 text-right">Gross Profit ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                {salesReportData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3 font-semibold text-[#2D3436]">{row.OrderRef}</td>
                    <td className="p-3 text-[#8A857C]">{row.Date}</td>
                    <td className="p-3">{row.Branch}</td>
                    <td className="p-3 text-right text-[#8A857C]">{formatCurrency(row.GrossSales)}</td>
                    <td className="p-3 text-right text-rose-600">-{formatCurrency(row.Discount)}</td>
                    <td className="p-3 text-right font-bold text-[#2D3436]">{formatCurrency(row.NetSales)}</td>
                    <td className="p-3 text-right text-rose-600">{formatCurrency(row.FoodCost)}</td>
                    <td className="p-3 text-right font-bold text-[#5A6D5D]">{formatCurrency(row.GrossProfit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'food_cost' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                  <th className="p-3">Menu Item</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-right">Selling Price ($)</th>
                  <th className="p-3 text-right">Recipe Food Cost ($)</th>
                  <th className="p-3 text-right">Profit / Item ($)</th>
                  <th className="p-3 text-center">Food Cost %</th>
                  <th className="p-3 text-center">Profit Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                {foodCostReportData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3 font-bold text-[#2D3436]">{row.MenuItem}</td>
                    <td className="p-3 text-[#8A857C]">{row.Category}</td>
                    <td className="p-3 text-right font-semibold text-[#2D3436]">{formatCurrency(row.SellingPrice)}</td>
                    <td className="p-3 text-right font-semibold text-rose-600">{formatCurrency(row.RecipeFoodCost)}</td>
                    <td className="p-3 text-right font-bold text-[#5A6D5D]">{formatCurrency(row.ProfitPerItem)}</td>
                    <td className="p-3 text-center font-bold text-[#D4A373]">{row.FoodCostPct}</td>
                    <td className="p-3 text-center font-bold text-[#5A6D5D]">{row.MarginPct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'inventory' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                  <th className="p-3">Ingredient</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-right">Unit Purchase Cost</th>
                  <th className="p-3 text-center">Stock Level</th>
                  <th className="p-3 text-right">Valuation ($)</th>
                  <th className="p-3">Supplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                {inventoryReportData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3 font-bold text-[#2D3436]">{row.Ingredient}</td>
                    <td className="p-3 text-[#8A857C]">{row.Category}</td>
                    <td className="p-3 text-right font-semibold text-[#5A6D5D]">{formatCurrency(row.PurchasePrice)}/{row.Unit}</td>
                    <td className="p-3 text-center font-bold text-[#2D3436]">{row.CurrentStock} {row.Unit}</td>
                    <td className="p-3 text-right font-bold text-[#5A6D5D]">{formatCurrency(row.Valuation)}</td>
                    <td className="p-3 text-[#8A857C]">{row.Supplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'expenses' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                  <th className="p-3">Receipt Ref</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Amount ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                {expenseReportData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3 font-mono text-[#8A857C]">{row.ReceiptRef}</td>
                    <td className="p-3 text-[#8A857C]">{row.Date}</td>
                    <td className="p-3">{row.Branch}</td>
                    <td className="p-3 font-semibold text-[#5A6D5D]">{row.Category}</td>
                    <td className="p-3 text-[#2D3436]">{row.Description}</td>
                    <td className="p-3 text-right font-bold text-rose-600">{formatCurrency(row.Amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'variance' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                  <th className="p-3">Audit Ref</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Ingredient</th>
                  <th className="p-3 text-center">Theo Qty</th>
                  <th className="p-3 text-center">Actual Qty</th>
                  <th className="p-3 text-center">Diff Qty</th>
                  <th className="p-3 text-right">Monetary Loss/Gain ($)</th>
                  <th className="p-3 text-center">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                {varianceReportData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3 font-mono text-[#8A857C]">{row.AuditRef}</td>
                    <td className="p-3">{row.Branch}</td>
                    <td className="p-3 font-bold text-[#2D3436]">{row.Ingredient}</td>
                    <td className="p-3 text-center">{row.TheoreticalQty}</td>
                    <td className="p-3 text-center font-bold text-[#2D3436]">{row.ActualQty}</td>
                    <td className="p-3 text-center font-bold text-rose-600">{row.DiffQty}</td>
                    <td className="p-3 text-right font-bold text-rose-600">{formatCurrency(row.MonetaryLossGain)}</td>
                    <td className="p-3 text-center text-[#D4A373] font-semibold">{row.Reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};
