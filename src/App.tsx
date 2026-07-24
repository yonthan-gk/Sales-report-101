/**
 * Restaurant Management System
 * Multi-branch restaurant operations, sales, inventory, recipe costing, 
 * physical stock variance, expenses, payroll, and profitability analytics.
 */

import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';

import { DashboardView } from './components/dashboard/DashboardView';
import { MenuRecipeView } from './components/menu/MenuRecipeView';
import { InventoryView } from './components/inventory/InventoryView';
import { PhysicalVarianceView } from './components/variance/PhysicalVarianceView';
import { PurchasesView } from './components/purchases/PurchasesView';
import { SalesView } from './components/sales/SalesView';
import { ExpensesView } from './components/expenses/ExpensesView';
import { PayrollView } from './components/payroll/PayrollView';
import { ReportsView } from './components/reports/ReportsView';
import { AuditLogView } from './components/audit/AuditLogView';

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [quickSaleModalOpen, setQuickSaleModalOpen] = useState(false);

  const handleOpenQuickSale = () => {
    setActiveTab('sales');
    setQuickSaleModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#2D3436] flex flex-col font-sans selection:bg-[#5A6D5D] selection:text-white">
      
      {/* Header Navigation */}
      <Header 
        onOpenQuickSale={handleOpenQuickSale} 
        onSelectTab={(tab) => setActiveTab(tab)} 
      />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Primary Operations Content Workspace */}
        <main className="flex-1 min-w-0">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'menu' && <MenuRecipeView />}
          {activeTab === 'inventory' && <InventoryView />}
          {activeTab === 'variance' && <PhysicalVarianceView />}
          {activeTab === 'purchases' && <PurchasesView />}
          {activeTab === 'sales' && <SalesView key={quickSaleModalOpen ? 'quick_sale' : 'normal'} initialOpenModal={quickSaleModalOpen} />}
          {activeTab === 'expenses' && <ExpensesView />}
          {activeTab === 'payroll' && <PayrollView />}
          {activeTab === 'reports' && <ReportsView />}
          {activeTab === 'audit' && <AuditLogView />}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E5E1D8] text-xs text-[#8A857C] py-4 mt-auto shadow-xs">
        <div className="max-w-7xl mx-auto px-4 text-center flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="font-bold text-[#5A6D5D]">CulinaryCloud RMS</span> • Multi-Branch Operations & Profitability
          </div>
          <div className="text-[#8A857C]">
            Live Recipe Costing & Natural Tones Dashboard
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
