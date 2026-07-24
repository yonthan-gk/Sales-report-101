import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Building2, 
  FileText, 
  Calendar, 
  X,
  Truck
} from 'lucide-react';

export const PurchasesView: React.FC = () => {
  const { 
    purchases, 
    ingredients, 
    branches, 
    selectedBranchId, 
    addPurchase, 
    getBranchName 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Purchase form state
  const [branchId, setBranchId] = useState(selectedBranchId === 'all' ? 'b1' : selectedBranchId);
  const [ingredientId, setIngredientId] = useState('');
  const [quantity, setQuantity] = useState<number>(100);
  const [unitPrice, setUnitPrice] = useState<number>(2.10);
  const [supplier, setSupplier] = useState('');
  const [invoiceRef, setInvoiceRef] = useState('');
  const [notes, setNotes] = useState('');

  const selectedIng = ingredients.find(i => i.id === ingredientId);

  const handleSelectIngredient = (id: string) => {
    setIngredientId(id);
    const ing = ingredients.find(i => i.id === id);
    if (ing) {
      setUnitPrice(ing.purchasePrice);
      setSupplier(ing.supplier);
    }
  };

  const handleRecordPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingredientId || quantity <= 0 || unitPrice <= 0) {
      alert('Please fill in Ingredient, Quantity, and Unit Price!');
      return;
    }

    addPurchase({
      branchId,
      ingredientId,
      quantity,
      unitPrice,
      supplier: supplier || 'General Wholesaler',
      invoiceRef,
      notes
    });

    setShowAddModal(false);
    setIngredientId('');
    setQuantity(100);
    setInvoiceRef('');
    setNotes('');
  };

  const filteredPurchases = purchases.filter(p => {
    const matchesBranch = selectedBranchId === 'all' || p.branchId === selectedBranchId;
    const matchesSearch = p.ingredientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.supplier.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (p.invoiceRef && p.invoiceRef.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesBranch && matchesSearch;
  });

  const totalPurchaseSpend = filteredPurchases.reduce((acc, p) => acc + p.totalCost, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-[#5A6D5D]" />
            <span>Purchase Management & Supplier Logistics</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Log inventory replenishment orders. Automatic stock increment & purchase unit price propagation across recipes.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-[#F7F5F0] border border-[#E5E1D8] px-3.5 py-2 rounded-xl text-xs">
            <div className="text-[#8A857C]">Total Purchase Spend</div>
            <div className="text-base font-black text-[#5A6D5D]">{formatCurrency(totalPurchaseSpend)}</div>
          </div>

          <button
            onClick={() => {
              if (ingredients.length > 0) handleSelectIngredient(ingredients[0].id);
              setShowAddModal(true);
            }}
            className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Record Purchase</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-3 border border-[#E5E1D8] rounded-xl shadow-xs">
        <div className="text-xs text-[#8A857C] font-medium">
          Showing <span className="text-[#2D3436] font-bold">{filteredPurchases.length}</span> purchase orders for <span className="text-[#5A6D5D] font-bold">{getBranchName(selectedBranchId)}</span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search supplier, invoice #, ingredient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
          />
        </div>
      </div>

      {/* Purchase History Table */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                <th className="p-4">Date & Invoice Ref</th>
                <th className="p-4">Branch</th>
                <th className="p-4">Ingredient Purchased</th>
                <th className="p-4 text-center">Quantity</th>
                <th className="p-4 text-right">Unit Price</th>
                <th className="p-4 text-right">Total Order Cost</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Logged By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-[#8A857C]">
                    No purchase history records found.
                  </td>
                </tr>
              ) : (
                filteredPurchases.map(p => (
                  <tr key={p.id} className="hover:bg-[#F7F5F0]/60 transition">
                    <td className="p-4 font-semibold text-[#2D3436]">
                      <div>{formatDateTime(p.date)}</div>
                      <div className="text-[10px] text-[#8A857C] font-mono mt-0.5">{p.invoiceRef || `#${p.id.slice(-6)}`}</div>
                    </td>

                    <td className="p-4 font-medium text-[#2D3436]">
                      {getBranchName(p.branchId)}
                    </td>

                    <td className="p-4 font-bold text-[#2D3436]">
                      {p.ingredientName}
                    </td>

                    <td className="p-4 text-center font-bold text-[#5A6D5D]">
                      +{p.quantity} {p.unit}
                    </td>

                    <td className="p-4 text-right font-medium text-[#2D3436]">
                      {formatCurrency(p.unitPrice)} / {p.unit}
                    </td>

                    <td className="p-4 text-right font-bold text-[#5A6D5D]">
                      {formatCurrency(p.totalCost)}
                    </td>

                    <td className="p-4 text-[#8A857C]">
                      <div className="flex items-center space-x-1">
                        <Truck className="w-3.5 h-3.5 text-[#8A857C]" />
                        <span>{p.supplier}</span>
                      </div>
                    </td>

                    <td className="p-4 text-[#8A857C] text-[11px]">
                      {p.recordedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Purchase Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#2D3436]">Record Ingredient Purchase Order</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPurchase} className="py-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2D3436] mb-1">Receiving Branch *</label>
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
                <label className="block font-semibold text-[#2D3436] mb-1">Select Ingredient *</label>
                <select
                  value={ingredientId}
                  onChange={(e) => handleSelectIngredient(e.target.value)}
                  className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                >
                  {ingredients.map(ing => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} (Unit: {ing.unit}, Current Cost: ${ing.purchasePrice})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Quantity Purchased *</label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                  {selectedIng && <span className="text-[10px] text-[#8A857C]">Unit: {selectedIng.unit}</span>}
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Unit Purchase Cost ($) *</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.0001"
                    required
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                  <span className="text-[10px] text-[#D4A373]">Updates recipe cost system-wide</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Supplier Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Prime Butchery"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Invoice / Ref #</label>
                  <input
                    type="text"
                    placeholder="e.g. INV-9921"
                    value={invoiceRef}
                    onChange={(e) => setInvoiceRef(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              {/* Total Order Calculation Preview */}
              <div className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-3 flex justify-between items-center text-xs">
                <span className="text-[#8A857C]">Total Purchase Order Cost:</span>
                <span className="font-bold text-[#5A6D5D] text-sm">
                  {formatCurrency(quantity * unitPrice)}
                </span>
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
                  Add Purchase & Increment Stock
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
