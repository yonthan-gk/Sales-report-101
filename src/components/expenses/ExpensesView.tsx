import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ExpenseCategory, PaymentMethod } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { 
  Wallet, 
  Plus, 
  Search, 
  Building2, 
  FileText, 
  PieChart as PieIcon, 
  X,
  CreditCard
} from 'lucide-react';

export const ExpensesView: React.FC = () => {
  const { 
    expenses, 
    branches, 
    selectedBranchId, 
    addExpense, 
    getBranchName 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [branchId, setBranchId] = useState(selectedBranchId === 'all' ? 'b1' : selectedBranchId);
  const [category, setCategory] = useState<ExpenseCategory>('Rent');
  const [amount, setAmount] = useState<number>(500);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
  const [description, setDescription] = useState('');
  const [receiptRef, setReceiptRef] = useState('');

  const categoriesList: ExpenseCategory[] = [
    'Salaries & Wages',
    'Rent',
    'Utilities (Electricity/Water)',
    'Internet & Phone',
    'Fuel & Generator',
    'Maintenance & Repairs',
    'Cleaning & Hygiene',
    'Marketing & Ads',
    'Licenses & Permits',
    'Miscellaneous'
  ];

  const paymentMethodsList: PaymentMethod[] = ['Cash', 'Bank Transfer', 'Telebirr', 'Card', 'Mobile Money'];

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !description) {
      alert('Please fill in Amount and Description!');
      return;
    }

    addExpense({
      branchId,
      category,
      amount,
      paymentMethod,
      description,
      receiptRef
    });

    setShowAddModal(false);
    setAmount(500);
    setDescription('');
    setReceiptRef('');
  };

  const filteredExpenses = expenses.filter(e => {
    const matchesBranch = selectedBranchId === 'all' || e.branchId === selectedBranchId;
    const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
    const matchesSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (e.receiptRef && e.receiptRef.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesBranch && matchesCategory && matchesSearch;
  });

  const totalExpenseAmount = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <Wallet className="w-5 h-5 text-[#5A6D5D]" />
            <span>Operating Expense Management</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Track fixed and variable operational costs across rent, salaries, utilities, maintenance, and marketing.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-[#F7F5F0] border border-[#E5E1D8] px-3.5 py-2 rounded-xl text-xs">
            <div className="text-[#8A857C]">Total Filtered Expenses</div>
            <div className="text-base font-black text-rose-600">{formatCurrency(totalExpenseAmount)}</div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-3 border border-[#E5E1D8] rounded-xl shadow-xs">
        
        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === 'All'
                ? 'bg-[#EBF0EC] text-[#5A6D5D] border border-[#D3DDD5] font-bold' 
                : 'text-[#8A857C] hover:text-[#2D3436] hover:bg-[#F7F5F0]'
            }`}
          >
            All Categories
          </button>
          {categoriesList.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat 
                  ? 'bg-[#EBF0EC] text-[#5A6D5D] border border-[#D3DDD5] font-bold' 
                  : 'text-[#8A857C] hover:text-[#2D3436] hover:bg-[#F7F5F0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search expense description, receipt #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
          />
        </div>
      </div>

      {/* Expense History Table */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                <th className="p-4">Date & Receipt Ref</th>
                <th className="p-4">Branch</th>
                <th className="p-4">Expense Category</th>
                <th className="p-4">Description</th>
                <th className="p-4 text-center">Payment Method</th>
                <th className="p-4 text-right">Amount ($)</th>
                <th className="p-4">Logged By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-[#8A857C]">
                    No operating expense logs found matching active filters.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map(exp => (
                  <tr key={exp.id} className="hover:bg-[#F7F5F0]/60 transition">
                    <td className="p-4 font-semibold text-[#2D3436]">
                      <div>{formatDateTime(exp.date)}</div>
                      <div className="text-[10px] text-[#8A857C] font-mono mt-0.5">{exp.receiptRef || `#${exp.id.slice(-6)}`}</div>
                    </td>

                    <td className="p-4 font-medium text-[#2D3436]">
                      {getBranchName(exp.branchId)}
                    </td>

                    <td className="p-4">
                      <span className="bg-[#EBF0EC] text-[#5A6D5D] font-semibold px-2.5 py-1 rounded-md text-[11px] border border-[#D3DDD5]">
                        {exp.category}
                      </span>
                    </td>

                    <td className="p-4 text-[#2D3436]">
                      {exp.description}
                    </td>

                    <td className="p-4 text-center">
                      <span className="text-[#8A857C]">{exp.paymentMethod}</span>
                    </td>

                    <td className="p-4 text-right font-bold text-rose-600 text-sm">
                      {formatCurrency(exp.amount)}
                    </td>

                    <td className="p-4 text-[#8A857C] text-[11px]">
                      {exp.recordedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#2D3436]">Record Operating Expense</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Branch *</label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Expense Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {categoriesList.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Amount ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Payment Method *</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {paymentMethodsList.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D3436] mb-1">Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Monthly commercial lease payment"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D3436] mb-1">Receipt / Invoice Ref #</label>
                <input
                  type="text"
                  placeholder="e.g. REC-8812"
                  value={receiptRef}
                  onChange={(e) => setReceiptRef(e.target.value)}
                  className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>

              <div className="pt-3 border-t border-[#E5E1D8] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-[#E5E1D8] text-[#2D3436] hover:bg-[#D8D3C8] rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Expense Log
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
