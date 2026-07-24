import React from 'react';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  Boxes, 
  Scale, 
  ShoppingBag, 
  Receipt, 
  Wallet, 
  Users, 
  BarChart3, 
  ShieldCheck 
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'menu', label: 'Menu & Recipes', icon: UtensilsCrossed },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'variance', label: 'Physical Variance', icon: Scale },
    { id: 'purchases', label: 'Purchases', icon: ShoppingBag },
    { id: 'sales', label: 'Sales Entry & Logs', icon: Receipt },
    { id: 'expenses', label: 'Expenses', icon: Wallet },
    { id: 'payroll', label: 'Employee & Payroll', icon: Users },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'audit', label: 'Audit Trail & Roles', icon: ShieldCheck },
  ];

  return (
    <aside className="w-full lg:w-64 bg-white border border-[#E5E1D8] rounded-2xl shrink-0 p-3 flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible space-x-1 lg:space-x-0 lg:space-y-1 shadow-xs h-fit">
      <div className="hidden lg:block px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8A857C]">
        Operations Navigation
      </div>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition text-nowrap w-full text-left ${
              isActive
                ? 'bg-[#5A6D5D] text-white font-semibold shadow-xs'
                : 'text-[#8A857C] hover:text-[#2D3436] hover:bg-[#F7F5F0]'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#8A857C]'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </aside>
  );
};
