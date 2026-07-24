import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentMethod } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { 
  Receipt, 
  Plus, 
  Search, 
  Building2, 
  CreditCard, 
  CheckCircle2, 
  Trash2, 
  X,
  Sparkles,
  ShoppingBag
} from 'lucide-react';

interface SalesViewProps {
  initialOpenModal?: boolean;
}

export const SalesView: React.FC<SalesViewProps> = ({ initialOpenModal = false }) => {
  const { 
    sales, 
    menuItems, 
    branches, 
    selectedBranchId, 
    recordSale, 
    getBranchName 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(initialOpenModal);

  // Form State
  const [saleBranchId, setSaleBranchId] = useState(selectedBranchId === 'all' ? 'b1' : selectedBranchId);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Cart items: menuItemId -> quantity
  const [cart, setCart] = useState<{ menuItemId: string; quantity: number }[]>([]);

  const paymentMethodsList: PaymentMethod[] = ['Cash', 'Bank Transfer', 'Telebirr', 'Card', 'Mobile Money'];

  const handleAddToCart = (menuItemId: string) => {
    const existing = cart.find(c => c.menuItemId === menuItemId);
    if (existing) {
      setCart(cart.map(c => c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { menuItemId, quantity: 1 }]);
    }
  };

  const handleUpdateCartQty = (menuItemId: string, delta: number) => {
    setCart(cart.map(c => {
      if (c.menuItemId === menuItemId) {
        const newQty = c.quantity + delta;
        return newQty > 0 ? { ...c, quantity: newQty } : null;
      }
      return c;
    }).filter(Boolean) as { menuItemId: string; quantity: number }[]);
  };

  const handleRemoveFromCart = (menuItemId: string) => {
    setCart(cart.filter(c => c.menuItemId !== menuItemId));
  };

  const handleSubmitSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Cart is empty! Please add at least one menu item.');
      return;
    }

    const res = recordSale({
      branchId: saleBranchId,
      items: cart,
      paymentMethod,
      discountAmount,
      notes
    });

    if (res.success) {
      alert('Sale recorded successfully! Exact recipe ingredients deducted from branch inventory.');
      setShowAddModal(false);
      setCart([]);
      setDiscountAmount(0);
      setNotes('');
    } else {
      alert(res.message);
    }
  };

  // Cart totals
  let grossCartTotal = 0;
  cart.forEach(c => {
    const m = menuItems.find(item => item.id === c.menuItemId);
    if (m) {
      grossCartTotal += m.sellingPrice * c.quantity;
    }
  });
  const netCartTotal = Math.max(0, grossCartTotal - discountAmount);

  // Filter sales
  const filteredSales = sales.filter(s => {
    const matchesBranch = selectedBranchId === 'all' || s.branchId === selectedBranchId;
    const matchesQuery = s.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.items.some(i => i.menuItemName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesBranch && matchesQuery;
  });

  const totalSalesRevenue = filteredSales.reduce((acc, s) => acc + s.netAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <Receipt className="w-5 h-5 text-[#5A6D5D]" />
            <span>Sales Entry & Transaction Audit</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Manual sale entry automatically calculates revenue, gross profit, and triggers real-time recipe ingredient deductions.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-[#F7F5F0] border border-[#E5E1D8] px-3.5 py-2 rounded-xl text-xs">
            <div className="text-[#8A857C]">Total Net Revenue</div>
            <div className="text-base font-black text-[#5A6D5D]">{formatCurrency(totalSalesRevenue)}</div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Record Manual Sale</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-3 border border-[#E5E1D8] rounded-xl shadow-xs">
        <div className="text-xs text-[#8A857C] font-medium">
          Logged <span className="text-[#2D3436] font-bold">{filteredSales.length}</span> sales orders for <span className="text-[#5A6D5D] font-bold">{getBranchName(selectedBranchId)}</span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search order ID, item, or payment..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
          />
        </div>
      </div>

      {/* Sales History Log */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                <th className="p-4">Order Ref & Date</th>
                <th className="p-4">Branch</th>
                <th className="p-4">Items Sold</th>
                <th className="p-4 text-center">Payment Method</th>
                <th className="p-4 text-right">Gross Amount</th>
                <th className="p-4 text-right">Food Cost</th>
                <th className="p-4 text-right">Net Revenue</th>
                <th className="p-4 text-right">Gross Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-[#8A857C]">
                    No sales transaction records found.
                  </td>
                </tr>
              ) : (
                filteredSales.map(s => (
                  <tr key={s.id} className="hover:bg-[#F7F5F0]/60 transition">
                    <td className="p-4 font-semibold text-[#2D3436]">
                      <div>#{s.id.slice(-6)}</div>
                      <div className="text-[10px] text-[#8A857C]">{formatDateTime(s.date)}</div>
                    </td>

                    <td className="p-4 font-medium text-[#2D3436]">
                      {getBranchName(s.branchId)}
                    </td>

                    <td className="p-4">
                      <div className="space-y-0.5">
                        {s.items.map((item, idx) => (
                          <div key={idx} className="text-xs text-[#2D3436] flex items-center space-x-1">
                            <span className="font-bold text-[#5A6D5D]">{item.quantity}x</span>
                            <span>{item.menuItemName}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="p-4 text-center">
                      <span className="bg-[#F7F5F0] text-[#2D3436] px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#E5E1D8]">
                        {s.paymentMethod}
                      </span>
                    </td>

                    <td className="p-4 text-right font-medium text-[#8A857C]">
                      {formatCurrency(s.grossAmount)}
                    </td>

                    <td className="p-4 text-right font-medium text-rose-600">
                      {formatCurrency(s.totalFoodCost)}
                    </td>

                    <td className="p-4 text-right font-bold text-[#2D3436]">
                      {formatCurrency(s.netAmount)}
                    </td>

                    <td className="p-4 text-right font-bold text-[#5A6D5D]">
                      {formatCurrency(s.grossProfit)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Manual Sale Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-3xl w-full p-6 shadow-xl my-6 text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#2D3436] flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-[#5A6D5D]" />
                <span>Manual Sales Entry Form</span>
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSale} className="py-4 space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Branch Location *</label>
                  <select
                    value={saleBranchId}
                    onChange={(e) => setSaleBranchId(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                    ))}
                  </select>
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

              {/* Menu Item Picker Grid */}
              <div>
                <label className="block font-semibold text-[#2D3436] mb-2">Select Menu Items to Sell</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
                  {menuItems.filter(m => m.isActive).map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAddToCart(item.id)}
                      className="bg-[#F7F5F0] hover:bg-[#EBF0EC] border border-[#E5E1D8] p-2.5 rounded-xl text-left transition hover:border-[#5A6D5D]/50"
                    >
                      <div className="font-semibold text-[#2D3436] truncate text-xs">{item.name}</div>
                      <div className="flex justify-between items-center text-[11px] text-[#8A857C] mt-1">
                        <span>{formatCurrency(item.sellingPrice)}</span>
                        <span className="text-[#5A6D5D] font-bold">+ Add</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Cart Items */}
              <div className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-3 space-y-2">
                <div className="font-bold text-xs text-[#8A857C] uppercase tracking-wider">
                  Sale Cart ({cart.length} unique items)
                </div>

                {cart.length === 0 ? (
                  <div className="text-[#8A857C] text-center py-4">Click items above to add to cart.</div>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {cart.map(c => {
                      const item = menuItems.find(m => m.id === c.menuItemId);
                      if (!item) return null;
                      const itemTotal = item.sellingPrice * c.quantity;

                      return (
                        <div key={c.menuItemId} className="flex items-center justify-between bg-white border border-[#E5E1D8] px-3 py-2 rounded-lg">
                          <div>
                            <span className="font-semibold text-[#2D3436]">{item.name}</span>
                            <span className="text-[#8A857C] text-[11px] ml-2">(${item.sellingPrice} ea)</span>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-1.5 bg-[#F7F5F0] px-2 py-0.5 rounded border border-[#E5E1D8]">
                              <button
                                type="button"
                                onClick={() => handleUpdateCartQty(c.menuItemId, -1)}
                                className="text-[#2D3436] hover:text-[#5A6D5D] font-bold text-sm px-1"
                              >
                                -
                              </button>
                              <span className="font-bold text-[#2D3436] text-xs">{c.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateCartQty(c.menuItemId, 1)}
                                className="text-[#2D3436] hover:text-[#5A6D5D] font-bold text-sm px-1"
                              >
                                +
                              </button>
                            </div>

                            <span className="font-bold text-[#5A6D5D] w-16 text-right">{formatCurrency(itemTotal)}</span>

                            <button
                              type="button"
                              onClick={() => handleRemoveFromCart(c.menuItemId)}
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Discount Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Order Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Table 4 special request"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              {/* Checkout Calculation Summary */}
              <div className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-3 space-y-1">
                <div className="flex justify-between text-[#2D3436]">
                  <span>Gross Total:</span>
                  <span className="font-bold">{formatCurrency(grossCartTotal)}</span>
                </div>
                <div className="flex justify-between text-[#2D3436]">
                  <span>Discount:</span>
                  <span className="text-rose-600 font-bold">-{formatCurrency(discountAmount)}</span>
                </div>
                <div className="flex justify-between text-[#2D3436] text-sm font-bold pt-1 border-t border-[#E5E1D8]">
                  <span>Net Payable Amount:</span>
                  <span className="text-[#5A6D5D]">{formatCurrency(netCartTotal)}</span>
                </div>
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
                  className="px-6 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold rounded-lg shadow-xs"
                >
                  Complete Sale & Deduct Ingredients
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
