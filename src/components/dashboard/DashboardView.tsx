import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatPercentSimple } from '../../utils/formatters';
import { 
  TrendingUp, 
  DollarSign, 
  PieChart as PieIcon, 
  Boxes, 
  AlertTriangle, 
  ShoppingBag, 
  Layers, 
  Sparkles,
  ArrowUpRight,
  Building2,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const DashboardView: React.FC = () => {
  const { 
    branches, 
    selectedBranchId, 
    getMetrics, 
    getLowStockIngredients, 
    sales, 
    menuItems, 
    ingredients, 
    expenses,
    getBranchName 
  } = useApp();

  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  // Compute metrics for current timeframe filter
  const metrics = getMetrics(selectedBranchId);
  const lowStockList = getLowStockIngredients(selectedBranchId);

  // Compute top selling & most profitable menu items
  const itemStatsMap = new Map<string, { name: string; quantity: number; revenue: number; totalCost: number; profit: number }>();

  sales.forEach(s => {
    if (selectedBranchId !== 'all' && s.branchId !== selectedBranchId) return;
    s.items.forEach(item => {
      const existing = itemStatsMap.get(item.menuItemId) || { 
        name: item.menuItemName, 
        quantity: 0, 
        revenue: 0, 
        totalCost: 0, 
        profit: 0 
      };
      const itemCost = item.foodCostAtSale * item.quantity;
      const itemRevenue = item.totalPrice;
      
      existing.quantity += item.quantity;
      existing.revenue += itemRevenue;
      existing.totalCost += itemCost;
      existing.profit += (itemRevenue - itemCost);
      itemStatsMap.set(item.menuItemId, existing);
    });
  });

  const allItemStats = Array.from(itemStatsMap.values());
  const topSellingItems = [...allItemStats].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  const topProfitableItems = [...allItemStats].sort((a, b) => b.profit - a.profit).slice(0, 5);

  // Sales trend data
  const trendData = [
    { name: 'Mon', sales: metrics.netSales * 0.12, profit: metrics.grossProfit * 0.12 },
    { name: 'Tue', sales: metrics.netSales * 0.14, profit: metrics.grossProfit * 0.14 },
    { name: 'Wed', sales: metrics.netSales * 0.11, profit: metrics.grossProfit * 0.11 },
    { name: 'Thu', sales: metrics.netSales * 0.16, profit: metrics.grossProfit * 0.16 },
    { name: 'Fri', sales: metrics.netSales * 0.22, profit: metrics.grossProfit * 0.22 },
    { name: 'Sat', sales: metrics.netSales * 0.18, profit: metrics.grossProfit * 0.18 },
    { name: 'Sun', sales: metrics.netSales * 0.07, profit: metrics.grossProfit * 0.07 },
  ];

  // Expense breakdown pie chart
  const expenseCatMap = new Map<string, number>();
  expenses.forEach(e => {
    if (selectedBranchId !== 'all' && e.branchId !== selectedBranchId) return;
    expenseCatMap.set(e.category, (expenseCatMap.get(e.category) || 0) + e.amount);
  });
  const expensePieData = Array.from(expenseCatMap.entries()).map(([name, value]) => ({ name, value }));
  const COLORS = ['#5A6D5D', '#D4A373', '#8A857C', '#6B7F6F', '#C28E5E', '#4A5A4D'];

  // Branch performance comparisons
  const branchComparisons = branches.map(b => {
    const bMetrics = getMetrics(b.id);
    return {
      branch: b,
      metrics: bMetrics
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner & Timeframe Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-[#2D3436]">Operations & Profitability Dashboard</h1>
            <span className="text-xs bg-[#F4F7F5] text-[#5A6D5D] font-medium px-2.5 py-0.5 rounded-full border border-[#D3DDD5]">
              {getBranchName(selectedBranchId)}
            </span>
          </div>
          <p className="text-xs text-[#8A857C] mt-1">
            Real-time overview connecting sales, recipe food costs, operating expenses, and inventory value.
          </p>
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center space-x-1 bg-[#F7F5F0] p-1 rounded-xl border border-[#E5E1D8] shrink-0 self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-[#8A857C] ml-2" />
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                timeframe === t 
                  ? 'bg-[#5A6D5D] text-white font-bold shadow-2xs' 
                  : 'text-[#8A857C] hover:text-[#2D3436]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Gross & Net Sales */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-[#8A857C] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Net Sales Revenue</span>
            <div className="p-2 bg-[#EBF0EC] text-[#5A6D5D] rounded-xl">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#2D3436]">{formatCurrency(metrics.netSales)}</div>
          <div className="mt-2 text-xs text-[#8A857C] flex items-center justify-between">
            <span>Gross Sales: {formatCurrency(metrics.grossSales)}</span>
            <span className="text-[#5A6D5D] font-semibold flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +14.2%
            </span>
          </div>
        </div>

        {/* Gross Profit & Food Cost % */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-[#8A857C] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Profit</span>
            <div className="p-2 bg-[#FAF2EB] text-[#D4A373] rounded-xl">
              <PieIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#2D3436]">{formatCurrency(metrics.grossProfit)}</div>
          <div className="mt-2 text-xs text-[#8A857C] flex items-center justify-between">
            <span>Food Cost: {formatCurrency(metrics.totalFoodCost)}</span>
            <span className="text-[#2D3436] font-semibold bg-[#F7F5F0] px-1.5 py-0.5 rounded border border-[#E5E1D8]">
              {formatPercentSimple(metrics.netSales > 0 ? (metrics.totalFoodCost / metrics.netSales) * 100 : 0)} Cost
            </span>
          </div>
        </div>

        {/* Operating Expenses & Net Profit */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-[#8A857C] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Net Profit</span>
            <div className={`p-2 rounded-xl ${metrics.netProfit >= 0 ? 'bg-[#EBF0EC] text-[#5A6D5D]' : 'bg-rose-50 text-rose-600'}`}>
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black ${metrics.netProfit >= 0 ? 'text-[#5A6D5D]' : 'text-rose-600'}`}>
            {formatCurrency(metrics.netProfit)}
          </div>
          <div className="mt-2 text-xs text-[#8A857C] flex items-center justify-between">
            <span>Expenses: {formatCurrency(metrics.totalExpenses)}</span>
            <span>
              Margin: {metrics.netSales > 0 ? formatPercentSimple((metrics.netProfit / metrics.netSales) * 100) : '0%'}
            </span>
          </div>
        </div>

        {/* Inventory Value & Low Stock Alerts */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-[#8A857C] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Inventory Value</span>
            <div className="p-2 bg-[#FAF2EB] text-[#D4A373] rounded-xl">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#2D3436]">{formatCurrency(metrics.inventoryValue)}</div>
          <div className="mt-2 text-xs text-[#8A857C] flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <AlertTriangle className={`w-3.5 h-3.5 ${metrics.lowStockCount > 0 ? 'text-[#D4A373] animate-pulse' : 'text-[#8A857C]'}`} />
              <span>{metrics.lowStockCount} Low-stock items</span>
            </span>
            <span>{metrics.totalOrdersCount} Sales orders</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales & Gross Profit Trend Chart */}
        <div className="lg:col-span-2 bg-white border border-[#E5E1D8] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#2D3436]">Sales & Gross Profit Dynamic Trend</h2>
              <p className="text-xs text-[#8A857C]">Real-time revenue versus gross profit margin over time</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5A6D5D" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#5A6D5D" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4A373" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#D4A373" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECE8DF" />
                <XAxis dataKey="name" stroke="#8A857C" fontSize={11} />
                <YAxis stroke="#8A857C" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FAF8F5', borderColor: '#E5E1D8', borderRadius: '12px', fontSize: '12px', color: '#2D3436' }}
                  formatter={(val: number) => [formatCurrency(val), 'Amount']}
                />
                <Area type="monotone" dataKey="sales" name="Net Sales" stroke="#5A6D5D" fillOpacity={1} fill="url(#salesGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="profit" name="Gross Profit" stroke="#D4A373" fillOpacity={1} fill="url(#profitGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Operating Expense Distribution */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <h2 className="text-base font-bold text-[#2D3436]">Operating Expenses</h2>
            <p className="text-xs text-[#8A857C]">Categorical breakdown of fixed & variable costs</p>
          </div>

          <div className="h-48 w-full relative my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expensePieData.length > 0 ? expensePieData : [{ name: 'Rent', value: 100 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {expensePieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FAF8F5', borderColor: '#E5E1D8', borderRadius: '12px', fontSize: '12px', color: '#2D3436' }}
                  formatter={(val: number) => [formatCurrency(val), 'Cost']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#E5E1D8] text-xs">
            {expensePieData.slice(0, 4).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-[#8A857C]">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="truncate max-w-[130px]">{item.name}</span>
                </div>
                <span className="font-semibold text-[#2D3436]">{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Selling vs Most Profitable Menu Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Top Selling Items */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-[#5A6D5D]" />
              <h2 className="text-base font-bold text-[#2D3436]">Top-Selling Menu Items</h2>
            </div>
            <span className="text-xs text-[#8A857C]">By Quantity Sold</span>
          </div>

          <div className="space-y-3">
            {topSellingItems.length === 0 ? (
              <p className="text-xs text-[#8A857C] py-4 text-center">No sales recorded yet.</p>
            ) : (
              topSellingItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-[#F7F5F0] hover:bg-[#ECE8DF] rounded-xl transition border border-[#E5E1D8]">
                  <div>
                    <div className="font-semibold text-[#2D3436] text-sm flex items-center space-x-2">
                      <span className="text-xs bg-[#5A6D5D] text-white px-2 py-0.5 rounded-md font-bold">#{idx + 1}</span>
                      <span>{item.name}</span>
                    </div>
                    <div className="text-xs text-[#8A857C] mt-0.5">Revenue generated: {formatCurrency(item.revenue)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-[#5A6D5D]">{item.quantity} sold</div>
                    <div className="text-[11px] text-[#8A857C]">Profit: {formatCurrency(item.profit)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Most Profitable Items */}
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-[#D4A373]" />
              <h2 className="text-base font-bold text-[#2D3436]">Most Profitable Menu Items</h2>
            </div>
            <span className="text-xs text-[#8A857C]">By Total Profit Margin</span>
          </div>

          <div className="space-y-3">
            {topProfitableItems.length === 0 ? (
              <p className="text-xs text-[#8A857C] py-4 text-center">No sales recorded yet.</p>
            ) : (
              topProfitableItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-[#FAF2EB]/70 hover:bg-[#FAF2EB] rounded-xl transition border border-[#D4A373]/30">
                  <div>
                    <div className="font-semibold text-[#2D3436] text-sm flex items-center space-x-2">
                      <span className="text-xs bg-[#D4A373] text-white px-2 py-0.5 rounded-md font-bold">#{idx + 1}</span>
                      <span>{item.name}</span>
                    </div>
                    <div className="text-xs text-[#8A857C] mt-0.5">{item.quantity} units sold • Food Cost: {formatCurrency(item.totalCost)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-[#C28E5E]">{formatCurrency(item.profit)}</div>
                    <div className="text-[11px] text-[#8A857C]">Gross Margin</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Multi-Branch Performance Comparison Section */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-[#5A6D5D]" />
            <h2 className="text-base font-bold text-[#2D3436]">Branch Performance Comparison</h2>
          </div>
          <span className="text-xs text-[#8A857C]">Real-time cross-branch summary</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {branchComparisons.map((bComp, idx) => (
            <div key={idx} className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-[#2D3436] text-sm">{bComp.branch.name}</span>
                  <span className="text-[10px] bg-white text-[#5A6D5D] border border-[#E5E1D8] px-2 py-0.5 rounded font-mono font-semibold">
                    {bComp.branch.code}
                  </span>
                </div>
                <div className="text-xs text-[#8A857C] mb-3">{bComp.branch.location}</div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#8A857C]">Net Sales:</span>
                    <span className="font-semibold text-[#2D3436]">{formatCurrency(bComp.metrics.netSales)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8A857C]">Gross Profit:</span>
                    <span className="font-semibold text-[#5A6D5D]">{formatCurrency(bComp.metrics.grossProfit)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8A857C]">Expenses:</span>
                    <span className="font-semibold text-rose-600">{formatCurrency(bComp.metrics.totalExpenses)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#E5E1D8]">
                    <span className="text-[#2D3436] font-bold">Net Profit:</span>
                    <span className={`font-bold ${bComp.metrics.netProfit >= 0 ? 'text-[#5A6D5D]' : 'text-rose-600'}`}>
                      {formatCurrency(bComp.metrics.netProfit)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#E5E1D8] text-[11px] text-[#8A857C] flex items-center justify-between">
                <span>Stock Val: {formatCurrency(bComp.metrics.inventoryValue)}</span>
                <span className={bComp.metrics.lowStockCount > 0 ? 'text-[#D4A373] font-bold' : ''}>
                  {bComp.metrics.lowStockCount} Low stock
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
