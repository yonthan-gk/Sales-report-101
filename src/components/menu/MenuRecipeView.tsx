import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MenuItem, RecipeIngredient } from '../../types';
import { formatCurrency, formatPercentSimple, getItemFinancials, calculateRecipeCost } from '../../utils/formatters';
import { CsvImportModal } from '../common/CsvImportModal';
import { 
  Plus, 
  UtensilsCrossed, 
  Search, 
  ChevronRight, 
  Edit3, 
  AlertCircle, 
  Check, 
  Trash2, 
  X,
  PieChart,
  FileSpreadsheet
} from 'lucide-react';

export const MenuRecipeView: React.FC = () => {
  const { menuItems, ingredients, addMenuItem, updateMenuItem, toggleMenuItemStatus } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedItemDetail, setSelectedItemDetail] = useState<MenuItem | null>(null);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MenuItem['category']>('Burgers & Sandwiches');
  const [sellingPrice, setSellingPrice] = useState<number>(12.00);
  const [portionSize, setPortionSize] = useState('1 Portion (350g)');
  const [description, setDescription] = useState('');
  const [recipeItems, setRecipeItems] = useState<RecipeIngredient[]>([]);

  // Recipe builder temporary selection
  const [builderIngredientId, setBuilderIngredientId] = useState('');
  const [builderQuantity, setBuilderQuantity] = useState<number>(1);

  const categories = ['All', 'Burgers & Sandwiches', 'Pizzas & Pasta', 'Main Courses', 'Sides & Starter', 'Beverages & Desserts', 'Breakfast'];

  const filteredItems = menuItems.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setCategory('Burgers & Sandwiches');
    setSellingPrice(12.50);
    setPortionSize('1 Portion');
    setDescription('');
    setRecipeItems([]);
    setShowAddModal(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setSellingPrice(item.sellingPrice);
    setPortionSize(item.portionSize);
    setDescription(item.description || '');
    setRecipeItems([...item.recipe]);
    setShowAddModal(true);
  };

  const handleAddRecipeIngredient = () => {
    if (!builderIngredientId || builderQuantity <= 0) return;
    const existingIndex = recipeItems.findIndex(r => r.ingredientId === builderIngredientId);
    if (existingIndex >= 0) {
      const updated = [...recipeItems];
      updated[existingIndex].quantity += builderQuantity;
      setRecipeItems(updated);
    } else {
      setRecipeItems([...recipeItems, { ingredientId: builderIngredientId, quantity: builderQuantity }]);
    }
    setBuilderIngredientId('');
    setBuilderQuantity(1);
  };

  const handleRemoveRecipeIngredient = (ingredientId: string) => {
    setRecipeItems(recipeItems.filter(r => r.ingredientId !== ingredientId));
  };

  const handleSaveMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || sellingPrice <= 0 || recipeItems.length === 0) {
      alert('Please fill in Item Name, Selling Price, and add at least one recipe ingredient!');
      return;
    }

    if (editingItem) {
      updateMenuItem({
        ...editingItem,
        name,
        category,
        sellingPrice,
        portionSize,
        description,
        recipe: recipeItems
      });
    } else {
      addMenuItem({
        name,
        category,
        sellingPrice,
        portionSize,
        description,
        isActive: true,
        recipe: recipeItems
      });
    }

    setShowAddModal(false);
  };

  const currentRecipeCost = calculateRecipeCost(recipeItems, ingredients);
  const currentRecipeProfit = sellingPrice - currentRecipeCost;
  const currentFoodCostPct = sellingPrice > 0 ? (currentRecipeCost / sellingPrice) * 100 : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <UtensilsCrossed className="w-5 h-5 text-[#5A6D5D]" />
            <span>Menu & Recipe Costing Management</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Define menu items, assemble precise recipes, and track live food costs & margins automatically as ingredient prices shift.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center space-x-2 bg-white hover:bg-[#F7F5F0] text-[#5A6D5D] border border-[#5A6D5D]/30 font-semibold px-3.5 py-2 rounded-xl transition text-xs shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#5A6D5D]" />
            <span>Bulk CSV Import</span>
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-4 py-2 rounded-xl transition text-xs shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Menu Item</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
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

        {/* Search Field */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search menu item or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
          />
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map(item => {
          const financials = getItemFinancials(item, ingredients);
          
          return (
            <div 
              key={item.id} 
              className={`bg-white border rounded-2xl p-5 flex flex-col justify-between transition hover:border-[#5A6D5D]/50 shadow-xs ${
                item.isActive ? 'border-[#E5E1D8]' : 'border-[#E5E1D8]/60 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-bold text-[#5A6D5D] uppercase tracking-wider bg-[#EBF0EC] border border-[#D3DDD5] px-2 py-0.5 rounded-md">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-[#2D3436] text-base mt-1.5">{item.name}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-lg font-black text-[#2D3436]">{formatCurrency(item.sellingPrice)}</span>
                    <div className="text-[11px] text-[#8A857C]">{item.portionSize}</div>
                  </div>
                </div>

                <p className="text-xs text-[#8A857C] line-clamp-2 my-2">{item.description}</p>

                {/* Recipe Ingredients Summary */}
                <div className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-3 my-3 space-y-1 text-xs">
                  <div className="text-[11px] font-bold text-[#8A857C] uppercase tracking-wider mb-1 flex items-center justify-between">
                    <span>Recipe Ingredients ({item.recipe.length})</span>
                    <span>Cost contribution</span>
                  </div>
                  {item.recipe.map((r, idx) => {
                    const ing = ingredients.find(i => i.id === r.ingredientId);
                    const cost = ing ? ing.purchasePrice * r.quantity : 0;
                    return (
                      <div key={idx} className="flex justify-between text-[#2D3436]">
                        <span className="truncate max-w-[170px]">
                          • {ing ? ing.name : 'Unknown'} ({r.quantity} {ing?.unit})
                        </span>
                        <span className="font-medium text-[#8A857C]">{formatCurrency(cost)}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Financial Profitability Gauge */}
                <div className="grid grid-cols-3 gap-2 bg-[#FAF8F5] border border-[#E5E1D8] rounded-xl p-2.5 text-center text-xs">
                  <div>
                    <div className="text-[10px] text-[#8A857C] uppercase">Food Cost</div>
                    <div className="font-bold text-rose-600">{formatCurrency(financials.foodCost)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#8A857C] uppercase">Profit / Item</div>
                    <div className="font-bold text-[#5A6D5D]">{formatCurrency(financials.profit)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#8A857C] uppercase">Cost %</div>
                    <div className="font-bold text-[#D4A373]">{formatPercentSimple(financials.foodCostPercent)}</div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-4 mt-3 border-t border-[#E5E1D8]">
                <button
                  onClick={() => toggleMenuItemStatus(item.id)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                    item.isActive 
                      ? 'bg-[#EBF0EC] text-[#5A6D5D] border-[#D3DDD5] hover:bg-[#D3DDD5]' 
                      : 'bg-[#F7F5F0] text-[#8A857C] border-[#E5E1D8] hover:text-[#2D3436]'
                  }`}
                >
                  {item.isActive ? '● Active' : '○ Inactive'}
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 text-[#8A857C] hover:text-[#2D3436] hover:bg-[#F7F5F0] rounded-lg transition"
                    title="Edit Recipe & Pricing"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedItemDetail(item)}
                    className="flex items-center space-x-1 text-xs text-[#5A6D5D] hover:text-[#4A5A4D] font-semibold"
                  >
                    <span>Recipe Breakdown</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Menu Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-2xl w-full p-6 shadow-xl my-8 text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#2D3436]">
                {editingItem ? 'Edit Menu Item & Recipe' : 'Create New Menu Item'}
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8A857C] hover:text-[#2D3436] p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMenuItem} className="py-4 space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2D3436] mb-1">Menu Item Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Classic Cheeseburger"
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2D3436] mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MenuItem['category'])}
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2D3436] mb-1">Selling Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2D3436] mb-1">Portion Size</label>
                  <input
                    type="text"
                    value={portionSize}
                    onChange={(e) => setPortionSize(e.target.value)}
                    placeholder="e.g. 1 Burger (350g)"
                    className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D3436] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description for receipt and kitchen notes..."
                  className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>

              {/* Interactive Recipe Builder */}
              <div className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#5A6D5D] uppercase tracking-wider">
                    Recipe Ingredients Assembly
                  </h3>
                  <div className="text-xs text-[#8A857C]">
                    Live Food Cost: <span className="font-bold text-rose-600">{formatCurrency(currentRecipeCost)}</span>
                  </div>
                </div>

                {/* Add ingredient row */}
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <select
                    value={builderIngredientId}
                    onChange={(e) => setBuilderIngredientId(e.target.value)}
                    className="w-full sm:flex-1 bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none"
                  >
                    <option value="">-- Select Ingredient --</option>
                    {ingredients.map(ing => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name} (${ing.purchasePrice}/{ing.unit})
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center space-x-2 w-full sm:w-auto">
                    <input
                      type="number"
                      step="any"
                      min="0.001"
                      value={builderQuantity}
                      onChange={(e) => setBuilderQuantity(parseFloat(e.target.value) || 0)}
                      placeholder="Qty"
                      className="w-24 bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-lg focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddRecipeIngredient}
                      className="bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white text-xs font-semibold px-3 py-2 rounded-lg shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {/* Added Recipe List */}
                <div className="space-y-1.5 max-h-40 overflow-y-auto pt-2">
                  {recipeItems.length === 0 ? (
                    <div className="text-center text-xs text-[#8A857C] py-3">No ingredients added to recipe yet.</div>
                  ) : (
                    recipeItems.map((r, idx) => {
                      const ing = ingredients.find(i => i.id === r.ingredientId);
                      const cost = ing ? ing.purchasePrice * r.quantity : 0;
                      return (
                        <div key={idx} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-[#E5E1D8] text-xs">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-[#2D3436]">{ing?.name}</span>
                            <span className="text-[#8A857C]">({r.quantity} {ing?.unit})</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="font-semibold text-[#8A857C]">{formatCurrency(cost)}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveRecipeIngredient(r.ingredientId)}
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Profit preview badge */}
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[#8A857C]">Estimated Profit: </span>
                  <span className="font-bold text-[#5A6D5D] text-sm ml-1">{formatCurrency(currentRecipeProfit)}</span>
                </div>
                <div>
                  <span className="text-[#8A857C]">Food Cost %: </span>
                  <span className="font-bold text-[#D4A373] text-sm ml-1">{formatPercentSimple(currentFoodCostPct)}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E1D8] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-[#ECE8DF] text-[#2D3436] hover:bg-[#E5E1D8] rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white rounded-lg text-xs font-bold shadow-xs"
                >
                  {editingItem ? 'Save Changes' : 'Create Menu Item'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Item Detail Modal */}
      {selectedItemDetail && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <div>
                <h3 className="text-lg font-bold text-[#2D3436]">{selectedItemDetail.name}</h3>
                <span className="text-xs text-[#5A6D5D] font-semibold">{selectedItemDetail.category}</span>
              </div>
              <button onClick={() => setSelectedItemDetail(null)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-[#E5E1D8]">
                <div>
                  <div className="text-[#8A857C]">Selling Price</div>
                  <div className="text-base font-bold text-[#2D3436]">{formatCurrency(selectedItemDetail.sellingPrice)}</div>
                </div>
                <div>
                  <div className="text-[#8A857C]">Portion Size</div>
                  <div className="text-base font-bold text-[#2D3436]">{selectedItemDetail.portionSize}</div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-[#8A857C] uppercase tracking-wider mb-2">Recipe Ingredient Breakdown</h4>
                <div className="space-y-2 border border-[#E5E1D8] rounded-xl p-3 bg-white">
                  {selectedItemDetail.recipe.map((r, idx) => {
                    const ing = ingredients.find(i => i.id === r.ingredientId);
                    const cost = ing ? ing.purchasePrice * r.quantity : 0;
                    return (
                      <div key={idx} className="flex justify-between items-center py-1 border-b border-[#E5E1D8] last:border-0">
                        <div>
                          <div className="font-semibold text-[#2D3436]">{ing?.name}</div>
                          <div className="text-[11px] text-[#8A857C]">{r.quantity} {ing?.unit} @ {formatCurrency(ing?.purchasePrice || 0)}/{ing?.unit}</div>
                        </div>
                        <div className="font-bold text-rose-600">{formatCurrency(cost)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const fin = getItemFinancials(selectedItemDetail, ingredients);
                return (
                  <div className="bg-[#EBF0EC] border border-[#D3DDD5] rounded-xl p-3 space-y-1">
                    <div className="flex justify-between text-[#2D3436]">
                      <span>Total Recipe Food Cost:</span>
                      <span className="font-bold text-rose-600">{formatCurrency(fin.foodCost)}</span>
                    </div>
                    <div className="flex justify-between text-[#2D3436]">
                      <span>Profit Per Portion:</span>
                      <span className="font-bold text-[#5A6D5D]">{formatCurrency(fin.profit)}</span>
                    </div>
                    <div className="flex justify-between text-[#2D3436]">
                      <span>Food Cost Percentage:</span>
                      <span className="font-bold text-[#D4A373]">{formatPercentSimple(fin.foodCostPercent)}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="pt-3 border-t border-[#E5E1D8] text-right">
              <button
                onClick={() => setSelectedItemDetail(null)}
                className="px-4 py-2 bg-[#5A6D5D] text-white hover:bg-[#4A5A4D] rounded-lg text-xs font-semibold shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      <CsvImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        defaultType="menu_items"
      />

    </div>
  );
};
