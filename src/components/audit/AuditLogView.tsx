import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils/formatters';
import { 
  ShieldCheck, 
  Search, 
  History, 
  UserCheck, 
  Lock, 
  Check, 
  X,
  FileText
} from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { auditLogs, currentUser, setCurrentUserRole, getBranchName } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('All');

  const filteredLogs = auditLogs.filter(log => {
    const matchesModule = moduleFilter === 'All' || log.module === moduleFilter;
    const matchesQuery = log.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         log.userName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         log.details.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesModule && matchesQuery;
  });

  const permissionsMatrix = [
    { module: 'Dashboard & Financial Analytics', owner: true, manager: true, storekeeper: false, accountant: true },
    { module: 'Menu & Recipe Costing', owner: true, manager: true, storekeeper: false, accountant: false },
    { module: 'Inventory & Stock Management', owner: true, manager: true, storekeeper: true, accountant: false },
    { module: 'Physical Count & Variance Audit', owner: true, manager: true, storekeeper: true, accountant: false },
    { module: 'Purchase Order Recording', owner: true, manager: true, storekeeper: true, accountant: false },
    { module: 'Manual Sales Recording', owner: true, manager: true, storekeeper: false, accountant: false },
    { module: 'Expense Management', owner: true, manager: true, storekeeper: false, accountant: true },
    { module: 'Payroll & Employee Roster', owner: true, manager: true, storekeeper: false, accountant: true },
    { module: 'Executive Reports (Excel/PDF)', owner: true, manager: true, storekeeper: false, accountant: true },
    { module: 'Audit Log & Role Settings', owner: true, manager: false, storekeeper: false, accountant: false },
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[#5A6D5D]" />
            <span>Audit Trail & Role-Based Permissions</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Complete system audit trail logging all sales, stock reconciliations, price changes, purchases, and payroll runs.
          </p>
        </div>

        {/* Current Active Role Switcher */}
        <div className="flex items-center space-x-2 bg-[#F7F5F0] p-2 border border-[#E5E1D8] rounded-xl text-xs">
          <span className="text-[#8A857C] font-medium">Active Session Role:</span>
          <select
            value={currentUser.role}
            onChange={(e) => setCurrentUserRole(e.target.value as any)}
            className="bg-white border border-[#E5E1D8] text-[#D4A373] font-bold px-3 py-1.5 rounded-lg focus:outline-none"
          >
            <option value="Owner">Owner (Full Access)</option>
            <option value="Manager">Manager</option>
            <option value="Storekeeper">Storekeeper</option>
            <option value="Accountant">Accountant</option>
          </select>
        </div>
      </div>

      {/* Role Permission Matrix Card */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 shadow-xs">
        <h2 className="text-base font-bold text-[#2D3436] mb-1">Role Permission Policy Matrix</h2>
        <p className="text-xs text-[#8A857C] mb-4">Functional boundary controls across staff roles</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[10px] font-bold text-[#8A857C] uppercase">
                <th className="p-3">Module / Capability</th>
                <th className="p-3 text-center">Owner</th>
                <th className="p-3 text-center">Manager</th>
                <th className="p-3 text-center">Storekeeper</th>
                <th className="p-3 text-center">Accountant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
              {permissionsMatrix.map((p, idx) => (
                <tr key={idx} className="hover:bg-[#F7F5F0]/60">
                  <td className="p-3 font-semibold text-[#2D3436]">{p.module}</td>
                  <td className="p-3 text-center font-bold text-[#5A6D5D]">✓ Full</td>
                  <td className="p-3 text-center font-bold">
                    {p.manager ? <span className="text-[#5A6D5D]">✓ Allowed</span> : <span className="text-[#8A857C]">✕ Restricted</span>}
                  </td>
                  <td className="p-3 text-center font-bold">
                    {p.storekeeper ? <span className="text-[#5A6D5D]">✓ Allowed</span> : <span className="text-[#8A857C]">✕ Restricted</span>}
                  </td>
                  <td className="p-3 text-center font-bold">
                    {p.accountant ? <span className="text-[#5A6D5D]">✓ Allowed</span> : <span className="text-[#8A857C]">✕ Restricted</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
        
        {/* Header Controls */}
        <div className="p-4 bg-[#F7F5F0] border-b border-[#E5E1D8] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <History className="w-4 h-4 text-[#5A6D5D]" />
            <h3 className="font-bold text-[#2D3436] text-sm">System Action Audit Logs ({filteredLogs.length})</h3>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-1.5 rounded-lg focus:outline-none"
            >
              <option value="All">All Modules</option>
              <option value="Sales">Sales</option>
              <option value="Inventory">Inventory</option>
              <option value="Purchases">Purchases</option>
              <option value="Variance">Variance</option>
              <option value="Expenses">Expenses</option>
              <option value="Payroll">Payroll</option>
              <option value="Menu">Menu</option>
            </select>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2" />
              <input
                type="text"
                placeholder="Search action or user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-1.5 rounded-lg focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                <th className="p-3">Timestamp</th>
                <th className="p-3">User & Role</th>
                <th className="p-3">Module</th>
                <th className="p-3">Action Description</th>
                <th className="p-3">Details</th>
                <th className="p-3">Branch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-[#8A857C]">
                    No audit logs recorded matching search query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-[#F7F5F0]/60">
                    <td className="p-3 text-[#8A857C] font-mono text-[11px]">
                      {formatDateTime(log.timestamp)}
                    </td>

                    <td className="p-3 font-semibold text-[#2D3436]">
                      <div>{log.userName}</div>
                      <span className="text-[10px] text-[#D4A373] font-medium">{log.userRole}</span>
                    </td>

                    <td className="p-3">
                      <span className="bg-[#F7F5F0] text-[#5A6D5D] font-semibold px-2 py-0.5 rounded text-[10px] border border-[#E5E1D8]">
                        {log.module}
                      </span>
                    </td>

                    <td className="p-3 font-bold text-[#2D3436]">
                      {log.action}
                    </td>

                    <td className="p-3 text-[#2D3436]">
                      {log.details}
                    </td>

                    <td className="p-3 text-[#8A857C]">
                      {getBranchName(log.branchId || 'b1')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
