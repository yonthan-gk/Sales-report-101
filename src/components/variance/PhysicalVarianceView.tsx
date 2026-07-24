import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { VarianceReason, VarianceItem } from '../../types';
import { formatCurrency, formatPercentSimple, formatDateTime } from '../../utils/formatters';
import { 
  Scale, 
  CheckCircle2, 
  AlertOctagon, 
  History, 
  Building2, 
  TrendingDown, 
  TrendingUp, 
  ClipboardCheck, 
  FileText,
  X
} from 'lucide-react';

export const PhysicalVarianceView: React.FC = () => {
  const { 
    ingredients, 
    branches, 
    selectedBranchId, 
    physicalCounts, 
    recordPhysicalCount, 
    getBranchName 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'new_count' | 'history'>('new_count');
  const [countBranchId, setCountBranchId] = useState<string>(selectedBranchId === 'all' ? 'b1' : selectedBranchId);

  // Form state for physical count draft
  const [actualCounts, setActualCounts] = useState<Record<string, number>>({});
  const [reasons, setReasons] = useState<Record<string, VarianceReason>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [auditNotes, setAuditNotes] = useState('');

  // History detail modal
  const [selectedHistoryRecord, setSelectedHistoryRecord] = useState<typeof physicalCounts[0] | null>(null);

  const varianceReasonsList: VarianceReason[] = [
    'Waste',
    'Spoilage',
    'Staff meals',
    'Over-portioning',
    'Theft',
    'Counting error',
    'Expired',
    'Other'
  ];

  const handleActualCountChange = (ingId: string, val: string) => {
    const num = parseFloat(val);
    setActualCounts(prev => ({ ...prev, [ingId]: isNaN(num) ? 0 : num }));
  };

  const handleReasonChange = (ingId: string, reason: VarianceReason) => {
    setReasons(prev => ({ ...prev, [ingId]: reason }));
  };

  const handleItemNoteChange = (ingId: string, note: string) => {
    setItemNotes(prev => ({ ...prev, [ingId]: note }));
  };

  const handleSubmitPhysicalCount = (e: React.FormEvent) => {
    e.preventDefault();

    const itemsToSubmit = ingredients.map(ing => {
      const theoreticalQty = ing.stock[countBranchId] || 0;
      const actualQty = actualCounts[ing.id] !== undefined ? actualCounts[ing.id] : theoreticalQty;
      const reason = reasons[ing.id] || 'Waste';
      const notes = itemNotes[ing.id] || '';

      return {
        ingredientId: ing.id,
        actualQty,
        reason,
        notes
      };
    });

    recordPhysicalCount({
      branchId: countBranchId,
      items: itemsToSubmit,
      notes: auditNotes
    });

    alert('Physical stock count submitted & variance history logged successfully!');
    setActualCounts({});
    setReasons({});
    setItemNotes({});
    setAuditNotes('');
    setActiveTab('history');
  };

  // Filter history log by branch
  const filteredHistory = physicalCounts.filter(p => {
    if (selectedBranchId === 'all') return true;
    return p.branchId === selectedBranchId;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E5E1D8] p-5 rounded-2xl shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#2D3436] flex items-center space-x-2">
            <Scale className="w-5 h-5 text-[#5A6D5D]" />
            <span>Physical Inventory & Variance Audit</span>
          </h1>
          <p className="text-xs text-[#8A857C] mt-1">
            Reconcile theoretical vs actual stock, log waste/spoilage/theft loss reasons, and audit operational shrinkage.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center space-x-1 bg-[#F7F5F0] p-1 rounded-xl border border-[#E5E1D8] shrink-0">
          <button
            onClick={() => setActiveTab('new_count')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
              activeTab === 'new_count' 
                ? 'bg-[#5A6D5D] text-white font-bold shadow-2xs' 
                : 'text-[#8A857C] hover:text-[#2D3436]'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Perform Stock Count</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
              activeTab === 'history' 
                ? 'bg-[#5A6D5D] text-white font-bold shadow-2xs' 
                : 'text-[#8A857C] hover:text-[#2D3436]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Variance Log History ({filteredHistory.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Perform Stock Count */}
      {activeTab === 'new_count' && (
        <form onSubmit={handleSubmitPhysicalCount} className="space-y-5">
          
          {/* Branch Picker Header */}
          <div className="bg-white border border-[#E5E1D8] p-4 rounded-xl flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-[#5A6D5D]" />
              <span className="text-xs font-semibold text-[#2D3436]">Auditing Branch:</span>
              <select
                value={countBranchId}
                onChange={(e) => setCountBranchId(e.target.value)}
                className="bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] font-bold text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
              >
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                ))}
              </select>
            </div>

            <div className="text-xs text-[#8A857C]">
              Note: Unedited actual fields default to current theoretical stock.
            </div>
          </div>

          {/* Variance Worksheet Table */}
          <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden shadow-xs">
            <div className="p-4 bg-[#F7F5F0] border-b border-[#E5E1D8] flex justify-between items-center">
              <h3 className="font-bold text-[#2D3436] text-sm">Physical Stock Audit Worksheet</h3>
              <span className="text-xs text-[#8A857C]">{ingredients.length} total ingredients to count</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white border-b border-[#E5E1D8] text-[11px] font-bold text-[#8A857C] uppercase tracking-wider">
                    <th className="p-3">Ingredient & Unit</th>
                    <th className="p-3 text-center">Theoretical Qty</th>
                    <th className="p-3 text-center w-36">Actual Counted Qty</th>
                    <th className="p-3 text-center">Variance Diff</th>
                    <th className="p-3 text-right">Monetary Impact</th>
                    <th className="p-3 text-center w-40">Variance Reason</th>
                    <th className="p-3">Audit Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] text-xs text-[#2D3436]">
                  {ingredients.map(ing => {
                    const theoreticalQty = ing.stock[countBranchId] || 0;
                    const actualQty = actualCounts[ing.id] !== undefined ? actualCounts[ing.id] : theoreticalQty;
                    const diff = actualQty - theoreticalQty;
                    const monetaryImpact = diff * ing.purchasePrice;
                    const pct = theoreticalQty > 0 ? (diff / theoreticalQty) * 100 : 0;

                    return (
                      <tr key={ing.id} className="hover:bg-[#F7F5F0]/60 transition">
                        
                        {/* Name & Unit */}
                        <td className="p-3 font-semibold text-[#2D3436]">
                          <div>{ing.name}</div>
                          <span className="text-[10px] text-[#8A857C] font-mono">{ing.unit} • ${ing.purchasePrice}/{ing.unit}</span>
                        </td>

                        {/* Theoretical Qty */}
                        <td className="p-3 text-center font-bold text-[#2D3436]">
                          {theoreticalQty} {ing.unit}
                        </td>

                        {/* Actual Input */}
                        <td className="p-3 text-center">
                          <input
                            type="number"
                            step="any"
                            value={actualCounts[ing.id] !== undefined ? actualCounts[ing.id] : theoreticalQty}
                            onChange={(e) => handleActualCountChange(ing.id, e.target.value)}
                            className="w-28 bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] font-bold text-center text-xs py-1.5 rounded-lg focus:outline-none focus:border-[#5A6D5D]"
                          />
                        </td>

                        {/* Difference */}
                        <td className="p-3 text-center font-bold">
                          {diff === 0 ? (
                            <span className="text-[#8A857C]">0</span>
                          ) : diff < 0 ? (
                            <span className="text-rose-600 flex items-center justify-center space-x-1">
                              <TrendingDown className="w-3 h-3" />
                              <span>{diff.toFixed(1)} ({pct.toFixed(1)}%)</span>
                            </span>
                          ) : (
                            <span className="text-[#5A6D5D] flex items-center justify-center space-x-1">
                              <TrendingUp className="w-3 h-3" />
                              <span>+{diff.toFixed(1)} (+{pct.toFixed(1)}%)</span>
                            </span>
                          )}
                        </td>

                        {/* Monetary Impact */}
                        <td className="p-3 text-right font-bold">
                          <span className={monetaryImpact < 0 ? 'text-rose-600' : monetaryImpact > 0 ? 'text-[#5A6D5D]' : 'text-[#8A857C]'}>
                            {formatCurrency(monetaryImpact)}
                          </span>
                        </td>

                        {/* Reason Dropdown */}
                        <td className="p-3">
                          <select
                            disabled={diff === 0}
                            value={reasons[ing.id] || 'Waste'}
                            onChange={(e) => handleReasonChange(ing.id, e.target.value as VarianceReason)}
                            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs py-1 px-2 rounded-lg focus:outline-none disabled:opacity-40"
                          >
                            {varianceReasonsList.map(r => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </td>

                        {/* Note */}
                        <td className="p-3">
                          <input
                            type="text"
                            placeholder="Reason details..."
                            value={itemNotes[ing.id] || ''}
                            onChange={(e) => handleItemNoteChange(ing.id, e.target.value)}
                            className="w-full bg-[#F7F5F0] border border-[#E5E1D8] text-[#2D3436] text-xs px-2 py-1 rounded-lg focus:outline-none"
                          />
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Submit Footer */}
            <div className="p-4 bg-[#F7F5F0] border-t border-[#E5E1D8] flex flex-col sm:flex-row items-center justify-between gap-3">
              <input
                type="text"
                placeholder="Manager audit notes (optional)..."
                value={auditNotes}
                onChange={(e) => setAuditNotes(e.target.value)}
                className="w-full sm:w-96 bg-white border border-[#E5E1D8] text-[#2D3436] text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-[#5A6D5D]"
              />

              <button
                type="submit"
                className="flex items-center space-x-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold px-6 py-2.5 rounded-xl transition text-sm shadow-xs shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Physical Count & Reconcile</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: History Audit Log */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {filteredHistory.length === 0 ? (
              <div className="bg-white border border-[#E5E1D8] rounded-2xl p-8 text-center text-[#8A857C]">
                No stock audit logs recorded for this branch yet.
              </div>
            ) : (
              filteredHistory.map(record => (
                <div key={record.id} className="bg-white border border-[#E5E1D8] rounded-2xl p-5 shadow-xs hover:border-[#5A6D5D]/50 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E1D8] gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-[#2D3436] text-base">Audit Record #{record.id.slice(-6)}</span>
                        <span className="bg-[#EBF0EC] text-[#5A6D5D] font-medium text-xs px-2.5 py-0.5 rounded-full border border-[#D3DDD5]">
                          {getBranchName(record.branchId)}
                        </span>
                      </div>
                      <div className="text-xs text-[#8A857C] mt-1">
                        Conducted by {record.conductedBy} on {formatDateTime(record.countDate)}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-base font-black ${record.totalMonetaryLossGain < 0 ? 'text-rose-600' : 'text-[#5A6D5D]'}`}>
                        {formatCurrency(record.totalMonetaryLossGain)}
                      </div>
                      <div className="text-[11px] text-[#8A857C]">Net Variance Impact</div>
                    </div>
                  </div>

                  {/* Summary items */}
                  <div className="py-3 space-y-2">
                    <div className="text-xs font-bold text-[#8A857C] uppercase tracking-wider">
                      Reconciled Items ({record.items.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {record.items.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="bg-[#F7F5F0] p-2.5 rounded-xl border border-[#E5E1D8] text-xs">
                          <div className="font-semibold text-[#2D3436]">{item.ingredientName}</div>
                          <div className="flex justify-between text-[11px] text-[#8A857C] mt-1">
                            <span>Theo: {item.theoreticalQty} → Act: {item.actualQty} {item.unit}</span>
                            <span className={item.monetaryLossGain < 0 ? 'text-rose-600 font-bold' : 'text-[#2D3436]'}>
                              {formatCurrency(item.monetaryLossGain)}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#D4A373] mt-0.5">Reason: {item.reason}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E5E1D8] flex justify-between items-center text-xs">
                    <span className="text-[#8A857C] italic">{record.notes || 'No manager notes attached.'}</span>
                    <button
                      onClick={() => setSelectedHistoryRecord(record)}
                      className="text-[#5A6D5D] hover:text-[#4A5A4D] font-semibold flex items-center space-x-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Complete Variance Audit</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* History Detail Modal */}
      {selectedHistoryRecord && (
        <div className="fixed inset-0 bg-[#2D3436]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#E5E1D8] rounded-2xl max-w-2xl w-full p-6 shadow-xl text-[#2D3436]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
              <div>
                <h3 className="text-lg font-bold text-[#2D3436]">Stock Audit #{selectedHistoryRecord.id.slice(-6)}</h3>
                <p className="text-xs text-[#8A857C]">{getBranchName(selectedHistoryRecord.branchId)} • {formatDateTime(selectedHistoryRecord.countDate)}</p>
              </div>
              <button onClick={() => setSelectedHistoryRecord(null)} className="text-[#8A857C] hover:text-[#2D3436]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E1D8] text-[#8A857C] font-bold uppercase text-[10px]">
                    <th className="pb-2">Ingredient</th>
                    <th className="pb-2 text-center">Theo</th>
                    <th className="pb-2 text-center">Actual</th>
                    <th className="pb-2 text-center">Diff</th>
                    <th className="pb-2 text-right">Monetary</th>
                    <th className="pb-2 text-center">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                  {selectedHistoryRecord.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#F7F5F0]">
                      <td className="py-2 font-semibold text-[#2D3436]">{item.ingredientName}</td>
                      <td className="py-2 text-center">{item.theoreticalQty} {item.unit}</td>
                      <td className="py-2 text-center font-bold text-[#2D3436]">{item.actualQty} {item.unit}</td>
                      <td className="py-2 text-center font-bold">
                        <span className={item.differenceQty < 0 ? 'text-rose-600' : 'text-[#8A857C]'}>
                          {item.differenceQty}
                        </span>
                      </td>
                      <td className="py-2 text-right font-bold">
                        <span className={item.monetaryLossGain < 0 ? 'text-rose-600' : 'text-[#5A6D5D]'}>
                          {formatCurrency(item.monetaryLossGain)}
                        </span>
                      </td>
                      <td className="py-2 text-center text-[#D4A373] font-medium">{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-[#E5E1D8] flex justify-between items-center text-xs">
              <div>
                <span className="text-[#8A857C]">Total Net Variance: </span>
                <span className={`font-bold text-sm ${selectedHistoryRecord.totalMonetaryLossGain < 0 ? 'text-rose-600' : 'text-[#5A6D5D]'}`}>
                  {formatCurrency(selectedHistoryRecord.totalMonetaryLossGain)}
                </span>
              </div>
              <button
                onClick={() => setSelectedHistoryRecord(null)}
                className="px-4 py-2 bg-[#5A6D5D] text-white hover:bg-[#4A5A4D] rounded-lg font-semibold shadow-xs"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
