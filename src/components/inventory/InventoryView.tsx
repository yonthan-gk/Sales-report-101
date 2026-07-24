import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Ingredient, IngredientUnit } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { CsvImportModal } from '../common/CsvImportModal';
import { 
  Boxes, 
  Search, 
  Plus, 
  AlertTriangle, 
  Edit2, 
  DollarSign, 
  Building2, 
  X,
  TrendingDown,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';

export const InventoryView: React.FC = () => {
  const { 
    ingredients, 
    branches, 
    selectedBranchId, 
    addIngredient, 
    updateIngredientPrice, 
    getBranchName 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingPriceIng, setEditingPriceIng] = useState<Ingredient | null>(null);
  const [newPriceVal, setNewPriceVal] = useState<number>(0);

  // Add form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Ingredient['category']>('Produce');
  const [unit, setUnit] = useState<IngredientUnit>('kg');
  const [purchasePrice, setPurchasePrice] = useState<number>(5.00);
  const [supplier, setSupplier] = useState('');

  const categories = [
    'All',
    'Meat & Poultry',
    'Dairy & Eggs',
    'Produce',
    'Dry Goods & Bakery',
    'Beverages',
    'Sauces & Oils',
    'Packaging',
    'Spices & Condiments'
  ];

  const unitsList: IngredientUnit[] = ['kg', 'g', 'L', 'ml', 'pcs', 'pack', 'can', 'portion', 'bottle'];

  const filteredIngredients = ingredients.filter(ing => {
    const matchesCat = selectedCategory === 'All' || ing.category === selectedCategory;
    const matchesSearch = ing.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ing.supplier.toLowerCase().includes(searchQuery.toLowerCase());

    if (showLowStockOnly) {
      if (selectedBranchId === 'all') {
        const isLowInAny = branches.some(b => (ing.stock[b.id] || 0) <= (ing.minStockLevel[b.id] || 0));
        return matchesCat && matchesSearch && isLowInAny;
      } else {
        const currentBranchStock = ing.stock[selectedBranchId] || 0;
        const minBranchStock = ing.minStockLevel[selectedBranchId] || 0;
        return matchesCat && matchesSearch && (currentBranchStock <= minBranchStock);
      }
    }

    return matchesCat && matchesSearch;
  });

  const handleCreateIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || purchasePrice < 0) return;

    // Build default branch stocks
    const defaultStock: Record<string, number> = {};
    const defaultMinStock: Record<string, number> = {};
    branches.forEach(b => {
      defaultStock[b.id] = 100;
      defaultMinStock[b.id] = 20;
    });

    addIngredient({
      name,
      category,
      unit,
      purchasePrice,
      supplier: supplier || 'General Wholesaler',
      stock: defaultStock,
      minStockLevel: defaultMinStock
    });

    setShowAddModal(false);
    setName('');
    setPurchasePrice(5.00);
    setSupplier('');
  };

  const handleSavePrice = () => {
    if (editingPriceIng && newPriceVal >= 0) {
      updateIngredientPrice(editingPriceIng.id, newPriceVal);
      setEditingPriceIng(null);
    }
  };

  // Compute Total Inventory Valuation for active branch filter
  let totalValuation = 0;
  let totalLowStockCount = 0;

  ingredients.forEach(ing => {
    if (selectedBranchId === 'all') {
      branches.forEach(b => {
        const stk = ing.stock[b.id] || 0;
        const min = ing.minStockLevel[b.id] || 0;
        totalValuation += stk * ing.purchasePrice;
        if (stk <= min) totalLowStockCount++;
      });
    } else {
      const stk = ing.stock[selectedBranchId] || 0;
      const min = ing.minStockLevel[selectedBranchId] || 0;
      totalValuation += stk * ing.purchasePrice;
      if (stk <= min) totalLowStockCount++;
    }
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <Boxes className="w-5 h-5 text-[#5A6D5D]" />
            <span>Inventory Management & Valuation</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Track theoretical ingredient stock across branches, unit costs, supplier sources, and low-stock warnings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#F7F5F0] border border-[#E5E1D8] px-3.5 py-2 rounded-xl text-xs">
            <div className="text-[#8A857C]">Total Valuation ({getBranchName(selectedBranchId)})</div>
            <div className="text-base font-black text-[#5A6D5D]">{formatCurrency(totalValuation)}</div>
          </div>

          <div className="bg-[#F7F5F0] border border-[#E5E1D8] px-3.5 py-2 rounded-xl text-xs">
            <div className="text-[#8A857C]">Low-Stock Warnings</div>
            <div className="text-base font-black text-[#D4A373]">{totalLowStockCount} items</div>
          </div>

          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center space-x-2 bg-white hover:bg-[#F7F5F0] text-[#5A6D5D] border border-[#5A6D5D]/30 font-semibold px-3.5 py-2 rounded-xl transition text-xs shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#5A6D5D]" />
            <span>Bulk CSV Import</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-4 py-2 rounded-xl transition text-xs shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Ingredient</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-3 border border-[#E5E1D8] rounded-xl shadow-xs">
        
        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat 
                  ? 'bg-[#5A6D5D] text-white font-bold shadow-2xs' 
                  : 'text-[#8A857C] hover:text-[#2D3436] hover:bg-[#F7F5F0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          {/* Low Stock Toggle */}
          <button
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition ${
              showLowStockOnly 
                ? 'bg-[#FAF2EB] text-[#D4A373] border-[#E8D5C4] font-bold' 
                : 'bg-[#F7F5F0] text-[#8A857C] border-[#E5E1D8] hover:text-[#2D3436]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Only ({totalLowStockCount})</span>
          </button>

          {/* Search Field */}
          <div className="relative w-full md:w-56">
            <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search ingredient/supplier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
            />
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                <th className="p-4">Ingredient Name & Category</th>
                <th className="p-4">Purchase Price (Unit)</th>
                <th className="p-4">Unit</th>
                {selectedBranchId === 'all' ? (
                  branches.map(b => (
                    <th key={b.id} className="p-4 text-center">{b.name} Stock</th>
                  ))
                ) : (
                  <th className="p-4 text-center">{getBranchName(selectedBranchId)} Stock</th>
                )}
                <th className="p-4 text-right">Inventory Valuation</th>
                <th className="p-4">Supplier</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
              {filteredIngredients.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-[#8A857C]">
                    No ingredients found matching filters.
                  </td>
                </tr>
              ) : (
                filteredIngredients.map(ing => {
                  
                  const activeBranchStock = selectedBranchId === 'all' 
                    ? Object.values(ing.stock).reduce((a: number, b: number) => a + b, 0)
                    : (ing.stock[selectedBranchId] || 0);

                  const activeValuation = activeBranchStock * ing.purchasePrice;

                  return (
                    <tr key={ing.id} className="hover:bg-[#F7F5F0]/60 transition">
                      
                      {/* Name & Category */}
                      <td className="p-4 font-semibold text-[#2D3436]">
                        <div>{ing.name}</div>
                        <span className="text-[10px] text-[#8A857C] bg-[#F7F5F0] px-2 py-0.5 rounded border border-[#E5E1D8] font-normal">
                          {ing.category}
                        </span>
                      </td>

                      {/* Purchase Price */}
                      <td className="p-4 font-bold text-[#5A6D5D]">
                        {formatCurrency(ing.purchasePrice)} / {ing.unit}
                      </td>

                      {/* Unit */}
                      <td className="p-4">
                        <span className="bg-[#F7F5F0] text-[#2D3436] font-mono px-2 py-0.5 rounded text-[11px] border border-[#E5E1D8]">
                          {ing.unit}
                        </span>
                      </td>

                      {/* Branch Stocks */}
                      {selectedBranchId === 'all' ? (
                        branches.map(b => {
                          const stk = ing.stock[b.id] || 0;
                          const min = ing.minStockLevel[b.id] || 0;
                          const isLow = stk <= min;
                          return (
                            <td key={b.id} className="p-4 text-center font-medium">
                              <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-bold ${
                                isLow ? 'bg-[#FAF2EB] text-[#D4A373] border border-[#E8D5C4]' : 'text-[#2D3436]'
                              }`}>
                                {isLow && <AlertTriangle className="w-3 h-3 text-[#D4A373] mr-0.5" />}
                                <span>{stk}</span>
                              </span>
                            </td>
                          );
                        })
                      ) : (
                        (() => {
                          const stk = ing.stock[selectedBranchId] || 0;
                          const min = ing.minStockLevel[selectedBranchId] || 0;
                          const isLow = stk <= min;
                          return (
                            <td className="p-4 text-center font-medium">
                              <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-bold ${
                                isLow ? 'bg-[#FAF2EB] text-[#D4A373] border border-[#E8D5C4]' : 'text-[#2D3436]'
                              }`}>
                                {isLow && <AlertTriangle className="w-3.5 h-3.5 text-[#D4A373] mr-1" />}
                                <span>{stk} {ing.unit}</span>
                              </span>
                            </td>
                          );
                        })()
                      )}

                      {/* Inventory Valuation */}
                      <td className="p-4 text-right font-bold text-[#2D3436]">
                        {formatCurrency(activeValuation)}
                      </td>

                      {/* Supplier */}
                      <td className="p-4 text-[#8A857C]">
                        {ing.supplier}
                      </td>

                      {/* Action */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => {
                            setEditingPriceIng(ing);
                            setNewPriceVal(ing.purchasePrice);
                          }}
                          className="px-2.5 py-1 bg-[#F7F5F0] hover:bg-[#ECE8DF] text-[#2D3436] rounded-lg text-xs font-semibold flex items-center justify-center space-x-1 mx-auto border border-[#E5E1D8]"
                          title="Update Purchase Price"
                        >
                          <Edit2 className="w-3 h-3 text-[#5A6D5D]" />
                          <span>Cost</span>
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Ingredient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#2D3436]">Register New Ingredient</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateIngredient} className="py-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#2D3436] mb-1">Ingredient Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Extra Virgin Olive Oil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Ingredient['category'])}
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Measurement Unit *</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as IngredientUnit)}
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {unitsList.map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Unit Purchase Cost ($) *</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    required
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Primary Supplier</label>
                  <input
                    type="text"
                    placeholder="e.g. Prime Butchery"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E1D8] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-[#ECE8DF] text-[#2D3436] hover:bg-[#E5E1D8] rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold rounded-lg shadow-xs"
                >
                  Register Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Purchase Price Modal */}
      {editingPriceIng && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-sm w-full p-6 shadow-xl text-[#2D3436]">
            <h3 className="text-base font-bold text-[#2D3436] mb-2">Update Purchase Unit Cost</h3>
            <p className="text-xs text-[#8A857C] mb-4">
              Updating price for <span className="font-semibold text-[#2D3436]">{editingPriceIng.name}</span>. This will automatically update all recipe costs system-wide!
            </p>

            <div className="space-y-3 text-xs mb-4">
              <div>
                <label className="block text-[#8A857C] mb-1">New Purchase Cost per {editingPriceIng.unit} ($)</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  value={newPriceVal}
                  onChange={(e) => setNewPriceVal(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] font-bold text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setEditingPriceIng(null)}
                className="px-3 py-1.5 bg-[#ECE8DF] text-[#2D3436] rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePrice}
                className="px-4 py-1.5 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white rounded-lg text-xs font-bold shadow-xs"
              >
                Save & Recalculate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      <CsvImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        defaultType="ingredients"
      />

    </div>
  );
};
