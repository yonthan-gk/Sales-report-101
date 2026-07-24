import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Employee } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { 
  Users, 
  Plus, 
  Search, 
  Building2, 
  DollarSign, 
  Calendar, 
  X,
  UserCheck,
  CreditCard
} from 'lucide-react';

export const PayrollView: React.FC = () => {
  const { 
    employees, 
    payroll, 
    branches, 
    selectedBranchId, 
    addEmployee, 
    processPayroll, 
    getBranchName 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'roster' | 'payroll_history'>('roster');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Employee Modal
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [empBranchId, setEmpBranchId] = useState(selectedBranchId === 'all' ? 'b1' : selectedBranchId);
  const [empName, setEmpName] = useState('');
  const [empPosition, setEmpPosition] = useState<Employee['position']>('Sous Chef');
  const [empBaseSalary, setEmpBaseSalary] = useState<number>(2500);
  const [empPhone, setEmpPhone] = useState('');
  const [empEmail, setEmpEmail] = useState('');

  // Process Payroll Modal
  const [selectedEmpForPayroll, setSelectedEmpForPayroll] = useState<Employee | null>(null);
  const [periodMonth, setPeriodMonth] = useState('2026-07');
  const [attendanceDays, setAttendanceDays] = useState<number>(26);
  const [workingDaysInMonth] = useState<number>(26);
  const [bonuses, setBonuses] = useState<number>(150);
  const [deductions, setDeductions] = useState<number>(0);
  const [salaryAdvances, setSalaryAdvances] = useState<number>(0);

  const positionsList: Employee['position'][] = [
    'Head Chef',
    'Sous Chef',
    'Line Cook',
    'Kitchen Assistant',
    'Head Waiter',
    'Bartender',
    'Cleaner',
    'Manager',
    'Storekeeper',
    'Accountant'
  ];

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName || empBaseSalary <= 0) {
      alert('Please fill in Employee Name and Base Salary!');
      return;
    }

    addEmployee({
      branchId: empBranchId,
      name: empName,
      position: empPosition,
      baseSalary: empBaseSalary,
      phone: empPhone || '+1 (555) 000-0000',
      email: empEmail || `${empName.toLowerCase().replace(/\s+/g, '.')}@restaurant.com`,
      joinDate: new Date().toISOString().slice(0, 10),
      isActive: true
    });

    setShowAddEmpModal(false);
    setEmpName('');
    setEmpBaseSalary(2500);
  };

  const handleRunPayroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpForPayroll) return;

    // Prorated base salary based on attendance days
    const dailyRate = selectedEmpForPayroll.baseSalary / workingDaysInMonth;
    const proratedSalary = dailyRate * attendanceDays;
    const netPay = Math.max(0, proratedSalary + bonuses - deductions - salaryAdvances);

    processPayroll({
      branchId: selectedEmpForPayroll.branchId,
      employeeId: selectedEmpForPayroll.id,
      employeeName: selectedEmpForPayroll.name,
      position: selectedEmpForPayroll.position,
      periodMonth,
      baseSalary: selectedEmpForPayroll.baseSalary,
      attendanceDays,
      workingDaysInMonth,
      bonuses,
      deductions,
      salaryAdvances,
      netPay,
      paymentStatus: 'Paid',
      paymentDate: new Date().toISOString().slice(0, 10),
      notes: `Payroll for ${selectedEmpForPayroll.name} (${periodMonth})`
    });

    alert(`Payroll payout of ${formatCurrency(netPay)} processed & logged to Expenses automatically!`);
    setSelectedEmpForPayroll(null);
  };

  const filteredEmployees = employees.filter(e => {
    const matchesBranch = selectedBranchId === 'all' || e.branchId === selectedBranchId;
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.position.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBranch && matchesSearch;
  });

  const filteredPayrollHistory = payroll.filter(p => {
    const matchesBranch = selectedBranchId === 'all' || p.branchId === selectedBranchId;
    const matchesSearch = p.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.periodMonth.includes(searchQuery);
    return matchesBranch && matchesSearch;
  });

  const totalMonthlyPayrollCost = filteredEmployees.reduce((acc, e) => acc + e.baseSalary, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <Users className="w-5 h-5 text-[#5A6D5D]" />
            <span>Employee Roster & Payroll Processing</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Manage staff salaries, track attendance, bonuses, deductions, advances, and auto-sync payroll disbursements to expenses.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-[#F7F5F0] border border-[#E5E1D8] px-3.5 py-2 rounded-xl text-xs">
            <div className="text-[#8A857C]">Total Monthly Base Roster Cost</div>
            <div className="text-base font-black text-[#5A6D5D]">{formatCurrency(totalMonthlyPayrollCost)}</div>
          </div>

          <button
            onClick={() => setShowAddEmpModal(true)}
            className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs and Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-3 border border-[#E5E1D8] rounded-xl shadow-xs">
        <div className="flex items-center space-x-1 bg-[#F7F5F0] p-1 rounded-xl border border-[#E5E1D8]">
          <button
            onClick={() => setActiveTab('roster')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'roster' 
                ? 'bg-[#5A6D5D] text-white font-bold shadow-xs' 
                : 'text-[#8A857C] hover:text-[#2D3436]'
            }`}
          >
            Staff Roster ({filteredEmployees.length})
          </button>
          <button
            onClick={() => setActiveTab('payroll_history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'payroll_history' 
                ? 'bg-[#5A6D5D] text-white font-bold shadow-xs' 
                : 'text-[#8A857C] hover:text-[#2D3436]'
            }`}
          >
            Payroll Disbursements ({filteredPayrollHistory.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#8A857C] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search staff name or position..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
          />
        </div>
      </div>

      {/* Tab 1: Staff Roster */}
      {activeTab === 'roster' && (
        <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                  <th className="p-4">Employee Name</th>
                  <th className="p-4">Branch</th>
                  <th className="p-4">Position</th>
                  <th className="p-4 text-right">Base Monthly Salary</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-[#8A857C]">
                      No staff members registered.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map(emp => (
                    <tr key={emp.id} className="hover:bg-[#F7F5F0]/60 transition">
                      <td className="p-4 font-bold text-[#2D3436]">
                        <div className="flex items-center space-x-2">
                          <UserCheck className="w-4 h-4 text-[#5A6D5D]" />
                          <span>{emp.name}</span>
                        </div>
                      </td>

                      <td className="p-4 font-medium text-[#2D3436]">
                        {getBranchName(emp.branchId)}
                      </td>

                      <td className="p-4">
                        <span className="bg-[#F7F5F0] text-[#2D3436] font-semibold px-2.5 py-1 rounded-md text-[11px] border border-[#E5E1D8]">
                          {emp.position}
                        </span>
                      </td>

                      <td className="p-4 text-right font-bold text-[#5A6D5D] text-sm">
                        {formatCurrency(emp.baseSalary)}
                      </td>

                      <td className="p-4 text-[#8A857C]">
                        <div>{emp.phone}</div>
                        <div className="text-[10px] text-[#8A857C]">{emp.email}</div>
                      </td>

                      <td className="p-4 text-[#8A857C]">
                        {formatDate(emp.joinDate)}
                      </td>

                      <td className="p-4 text-center">
                        <button
                          onClick={() => {
                            setSelectedEmpForPayroll(emp);
                            setAttendanceDays(26);
                            setBonuses(150);
                            setDeductions(0);
                            setSalaryAdvances(0);
                          }}
                          className="px-3 py-1.5 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white rounded-lg text-xs font-bold transition shadow-xs"
                        >
                          Process Payroll
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Payroll History */}
      {activeTab === 'payroll_history' && (
        <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                  <th className="p-4">Employee & Position</th>
                  <th className="p-4">Branch</th>
                  <th className="p-4">Period</th>
                  <th className="p-4 text-center">Attendance</th>
                  <th className="p-4 text-right">Base Salary</th>
                  <th className="p-4 text-right">Bonuses / Adv</th>
                  <th className="p-4 text-right">Net Payout</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
                {filteredPayrollHistory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-[#8A857C]">
                      No payroll records processed yet.
                    </td>
                  </tr>
                ) : (
                  filteredPayrollHistory.map(p => (
                    <tr key={p.id} className="hover:bg-[#F7F5F0]/60 transition">
                      <td className="p-4 font-bold text-[#2D3436]">
                        <div>{p.employeeName}</div>
                        <div className="text-[10px] text-[#8A857C] font-normal">{p.position}</div>
                      </td>

                      <td className="p-4 text-[#2D3436] font-medium">
                        {getBranchName(p.branchId)}
                      </td>

                      <td className="p-4 font-mono text-[#5A6D5D] font-bold">
                        {p.periodMonth}
                      </td>

                      <td className="p-4 text-center">
                        <span className="bg-[#F7F5F0] text-[#2D3436] px-2 py-0.5 rounded font-mono border border-[#E5E1D8]">
                          {p.attendanceDays}/{p.workingDaysInMonth} Days
                        </span>
                      </td>

                      <td className="p-4 text-right text-[#2D3436]">
                        {formatCurrency(p.baseSalary)}
                      </td>

                      <td className="p-4 text-right text-[#8A857C]">
                        <span className="text-[#5A6D5D]">+{formatCurrency(p.bonuses)}</span>
                        {p.salaryAdvances > 0 && <span className="text-rose-600 block">-{formatCurrency(p.salaryAdvances)}</span>}
                      </td>

                      <td className="p-4 text-right font-black text-[#5A6D5D] text-sm">
                        {formatCurrency(p.netPay)}
                      </td>

                      <td className="p-4 text-center">
                        <span className="bg-[#EBF0EC] text-[#5A6D5D] font-bold px-2.5 py-1 rounded-full text-[10px] border border-[#D3DDD5]">
                          ✓ {p.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddEmpModal && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <h2 className="text-lg font-bold text-[#2D3436]">Register New Employee</h2>
              <button onClick={() => setShowAddEmpModal(false)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Branch *</label>
                  <select
                    value={empBranchId}
                    onChange={(e) => setEmpBranchId(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Position *</label>
                  <select
                    value={empPosition}
                    onChange={(e) => setEmpPosition(e.target.value as Employee['position'])}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  >
                    {positionsList.map(pos => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#2D3436] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marco Rossi"
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2D3436] mb-1">Base Monthly Salary ($) *</label>
                <input
                  type="number"
                  step="10"
                  min="1"
                  required
                  value={empBaseSalary}
                  onChange={(e) => setEmpBaseSalary(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="email@restaurant.com"
                    value={empEmail}
                    onChange={(e) => setEmpEmail(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E1D8] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddEmpModal(false)}
                  className="px-4 py-2 bg-[#E5E1D8] text-[#2D3436] hover:bg-[#D8D3C8] rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Employee
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Process Payroll Modal */}
      {selectedEmpForPayroll && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-lg w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <div>
                <h2 className="text-lg font-bold text-[#2D3436]">Process Payroll Disbursement</h2>
                <p className="text-xs text-[#8A857C]">{selectedEmpForPayroll.name} • {selectedEmpForPayroll.position}</p>
              </div>
              <button onClick={() => setSelectedEmpForPayroll(null)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRunPayroll} className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Pay Period Month *</label>
                  <input
                    type="month"
                    value={periodMonth}
                    onChange={(e) => setPeriodMonth(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Attendance Days *</label>
                  <input
                    type="number"
                    min="0"
                    max={workingDaysInMonth}
                    value={attendanceDays}
                    onChange={(e) => setAttendanceDays(parseInt(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Bonuses ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={bonuses}
                    onChange={(e) => setBonuses(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Deductions ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={deductions}
                    onChange={(e) => setDeductions(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2D3436] mb-1">Advances ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={salaryAdvances}
                    onChange={(e) => setSalaryAdvances(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] px-3 py-2 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                  />
                </div>
              </div>

              {/* Net Salary Calculation Preview */}
              <div className="bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-3 space-y-1">
                <div className="flex justify-between text-[#2D3436]">
                  <span>Base Monthly Salary:</span>
                  <span className="font-bold">{formatCurrency(selectedEmpForPayroll.baseSalary)}</span>
                </div>
                <div className="flex justify-between text-[#2D3436]">
                  <span>Attendance Pro-rate ({attendanceDays}/{workingDaysInMonth}):</span>
                  <span>{formatCurrency((selectedEmpForPayroll.baseSalary / workingDaysInMonth) * attendanceDays)}</span>
                </div>
                <div className="flex justify-between text-[#5A6D5D]">
                  <span>+ Bonuses:</span>
                  <span>+{formatCurrency(bonuses)}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>- Deductions & Advances:</span>
                  <span>-{formatCurrency(deductions + salaryAdvances)}</span>
                </div>
                <div className="flex justify-between text-[#2D3436] text-sm font-bold pt-1.5 border-t border-[#E5E1D8]">
                  <span>Net Salary Payout:</span>
                  <span className="text-[#5A6D5D]">{formatCurrency(Math.max(0, ((selectedEmpForPayroll.baseSalary / workingDaysInMonth) * attendanceDays) + bonuses - deductions - salaryAdvances))}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E1D8] flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedEmpForPayroll(null)}
                  className="px-4 py-2 bg-[#E5E1D8] text-[#2D3436] hover:bg-[#D8D3C8] rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold rounded-lg shadow-xs"
                >
                  Disburse & Log to Expenses
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
