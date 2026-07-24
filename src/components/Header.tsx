import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { 
  Building2, 
  ShieldCheck, 
  AlertTriangle, 
  PlusCircle, 
  FileText, 
  RotateCcw,
  ChefHat,
  X,
  TrendingDown
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface HeaderProps {
  onOpenQuickSale: () => void;
  onSelectTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenQuickSale, onSelectTab }) => {
  const { 
    branches, 
    selectedBranchId, 
    setSelectedBranchId, 
    currentUser, 
    setCurrentUserRole,
    getLowStockIngredients,
    resetToDefaultData
  } = useApp();

  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const lowStockAlerts = getLowStockIngredients('all');

  const roles: UserRole[] = ['Owner', 'Manager', 'Storekeeper', 'Accountant'];

  return (
    <header className="bg-[#5A6D5D] border-b border-[#4A5A4D] text-white sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 text-white p-2 rounded-xl border border-white/30 backdrop-blur-xs">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight text-white">CulinaryCloud</span>
              <span className="bg-[#D4A373] text-white text-xs px-2 py-0.5 rounded-full font-semibold border border-white/20 shadow-2xs">
                RMS
              </span>
            </div>
            <p className="text-xs text-emerald-100/80 hidden sm:block">Multi-Branch Restaurant Operations & Profitability</p>
          </div>
        </div>

        {/* Center Controls: Branch Selector & Role Selector */}
        <div className="flex items-center space-x-3">
          
          {/* Branch Switcher */}
          <div className="flex items-center space-x-1 bg-[#4A5A4D] hover:bg-[#3C4A3E] border border-white/20 rounded-xl px-3 py-1.5 transition text-xs sm:text-sm text-white">
            <Building2 className="w-4 h-4 text-[#D4A373]" />
            <select
              id="header-branch-select"
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-[#3C4A3E] text-white">
                🌐 All Branches (Combined View)
              </option>
              {branches.map(b => (
                <option key={b.id} value={b.id} className="bg-[#3C4A3E] text-white">
                  📍 {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center space-x-1 bg-[#4A5A4D] hover:bg-[#3C4A3E] border border-white/20 rounded-xl px-3 py-1.5 transition text-xs sm:text-sm hidden md:flex text-white">
            <ShieldCheck className="w-4 h-4 text-[#D4A373]" />
            <span className="text-emerald-100/70 font-medium">Role:</span>
            <select
              id="header-role-select"
              value={currentUser.role}
              onChange={(e) => setCurrentUserRole(e.target.value as UserRole)}
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              {roles.map(r => (
                <option key={r} value={r} className="bg-[#3C4A3E] text-white">
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-3">
          
          {/* Quick Sale Entry Button */}
          <button
            id="btn-quick-sale"
            onClick={onOpenQuickSale}
            className="flex items-center space-x-1.5 bg-[#D4A373] hover:bg-[#C28E5E] text-white px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition shadow-xs border border-white/20"
            title="Record Manual Sale"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">New Sale</span>
          </button>

          {/* Low Stock Notification Trigger */}
          <button
            id="btn-low-stock-alert"
            onClick={() => setShowLowStockModal(true)}
            className="relative p-2 bg-[#4A5A4D] hover:bg-[#3C4A3E] text-white rounded-xl border border-white/20 transition"
            title="Low Stock Alerts"
          >
            <AlertTriangle className={`w-5 h-5 ${lowStockAlerts.length > 0 ? 'text-[#D4A373] animate-pulse' : 'text-emerald-100/80'}`} />
            {lowStockAlerts.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#D4A373] text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-white">
                {lowStockAlerts.length}
              </span>
            )}
          </button>

          {/* Reset Demo Data Button */}
          <button
            id="btn-reset-demo"
            onClick={() => {
              if (window.confirm('Reset app data back to original seed dataset?')) {
                resetToDefaultData();
              }
            }}
            className="p-2 bg-[#4A5A4D] hover:bg-[#3C4A3E] text-emerald-100 hover:text-white rounded-xl border border-white/20 transition hidden lg:block"
            title="Reset Seed Data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Low Stock Alerts Modal */}
      {showLowStockModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <div className="flex items-center space-x-2 text-[#D4A373]">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-lg font-bold text-[#2D3436]">Low-Stock Warnings ({lowStockAlerts.length})</h3>
              </div>
              <button 
                onClick={() => setShowLowStockModal(false)}
                className="text-[#8A857C] hover:text-[#2D3436] p-1 rounded-lg hover:bg-[#ECE8DF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 max-h-80 overflow-y-auto">
              {lowStockAlerts.length === 0 ? (
                <div className="text-center py-6 text-[#8A857C]">
                  <p className="text-sm">All inventory stock levels are healthy above minimum thresholds! 🎉</p>
                </div>
              ) : (
                lowStockAlerts.map((alert, idx) => (
                  <div key={idx} className="bg-white border border-[#E5E1D8] rounded-xl p-3 flex items-center justify-between shadow-2xs">
                    <div>
                      <div className="font-semibold text-[#2D3436] text-sm">{alert.ingredient.name}</div>
                      <div className="text-xs text-[#8A857C] flex items-center space-x-2 mt-0.5">
                        <span>Branch: {alert.branchName}</span>
                        <span>•</span>
                        <span>Cost: {formatCurrency(alert.ingredient.purchasePrice)}/{alert.ingredient.unit}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#D4A373] font-bold flex items-center justify-end space-x-1">
                        <TrendingDown className="w-3.5 h-3.5" />
                        <span>{alert.currentStock} {alert.ingredient.unit}</span>
                      </div>
                      <div className="text-[11px] text-[#8A857C]">Min: {alert.minStock} {alert.ingredient.unit}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-[#E5E1D8] flex justify-between items-center">
              <button
                onClick={() => {
                  setShowLowStockModal(false);
                  onSelectTab('inventory');
                }}
                className="text-xs font-semibold text-[#5A6D5D] hover:text-[#4A5A4D] underline"
              >
                Go to Inventory Management →
              </button>
              <button
                onClick={() => setShowLowStockModal(false)}
                className="px-4 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
