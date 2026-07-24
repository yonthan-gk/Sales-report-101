import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ImportType, 
  ParsedIngredientRow, 
  ParsedMenuItemRow, 
  autoMapHeaders, 
  parseCsvText, 
  validateIngredientsData, 
  validateMenuItemsData, 
  downloadSampleIngredientCsv, 
  downloadSampleMenuCsv, 
  INGREDIENT_TARGET_FIELDS, 
  MENU_ITEM_TARGET_FIELDS 
} from '../../utils/csvImport';
import { 
  Upload, 
  FileSpreadsheet, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  X, 
  ArrowRight, 
  RefreshCw, 
  SlidersHorizontal, 
  Sparkles,
  FileText,
  Search,
  Plus
} from 'lucide-react';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: ImportType;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'ingredients',
}) => {
  const { ingredients, menuItems, bulkImportIngredients, bulkImportMenuItems, addIngredient } = useApp();

  const [importType, setImportType] = useState<ImportType>(defaultType);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: Upload, 2: Mapping, 3: Preview/Validation, 4: Success

  // Raw file & CSV data
  const [csvRawText, setCsvRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});

  // Options
  const [overwriteExisting, setOverwriteExisting] = useState(true);
  const [autoCreateMissingIngs, setAutoCreateMissingIngs] = useState(true);

  // Filter for preview table
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'warning' | 'error'>('all');
  const [previewSearch, setPreviewSearch] = useState('');

  // Results
  const [importResult, setImportResult] = useState<{ added: number; updated: number; autoCreatedIngs?: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const targetFields = importType === 'ingredients' ? INGREDIENT_TARGET_FIELDS : MENU_ITEM_TARGET_FIELDS;

  // Step 1: Handle File or Text Input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        processRawText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          processRawText(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const processRawText = (text: string) => {
    setCsvRawText(text);
    const { headers, data } = parseCsvText(text);
    setCsvHeaders(headers);
    setCsvRows(data);

    // Auto map headers
    const autoMap = autoMapHeaders(headers, importType);
    setColumnMap(autoMap);

    if (headers.length > 0) {
      setStep(2);
    }
  };

  // Step 2: Update Mapping
  const handleMapChange = (header: string, targetKey: string) => {
    setColumnMap((prev) => {
      const copy = { ...prev };
      if (!targetKey) {
        delete copy[header];
      } else {
        copy[header] = targetKey;
      }
      return copy;
    });
  };

  // Step 3: Validate rows
  const ingredientValidationRows: ParsedIngredientRow[] =
    importType === 'ingredients'
      ? validateIngredientsData(csvRows, columnMap, ingredients)
      : [];

  const menuItemValidationRows: ParsedMenuItemRow[] =
    importType === 'menu_items'
      ? validateMenuItemsData(csvRows, columnMap, menuItems, ingredients)
      : [];

  const totalRowsCount = csvRows.length;
  const validCount =
    importType === 'ingredients'
      ? ingredientValidationRows.filter((r) => r.status === 'valid').length
      : menuItemValidationRows.filter((r) => r.status === 'valid').length;
  const warningCount =
    importType === 'ingredients'
      ? ingredientValidationRows.filter((r) => r.status === 'warning').length
      : menuItemValidationRows.filter((r) => r.status === 'warning').length;
  const errorCount =
    importType === 'ingredients'
      ? ingredientValidationRows.filter((r) => r.status === 'error').length
      : menuItemValidationRows.filter((r) => r.status === 'error').length;

  const validAndWarningCount = validCount + warningCount;

  // Step 4: Perform Bulk Import
  const handleExecuteImport = () => {
    if (importType === 'ingredients') {
      // Import valid & warning rows
      const rowsToImport = ingredientValidationRows
        .filter((r) => r.status !== 'error')
        .map((r) => r.data);

      const res = bulkImportIngredients(rowsToImport, overwriteExisting);
      setImportResult({ added: res.addedCount, updated: res.updatedCount });
      setStep(4);
    } else {
      // Import menu items
      const validRows = menuItemValidationRows.filter((r) => r.status !== 'error');

      // Auto create missing ingredients if option selected
      let createdIngsCount = 0;
      if (autoCreateMissingIngs) {
        const missingSet = new Set<string>();
        validRows.forEach((r) => {
          r.data.missingIngredients.forEach((missing) => missingSet.add(missing));
        });

        const defaultStock: Record<string, number> = { b1: 100, b2: 100, b3: 100 };
        const defaultMinStock: Record<string, number> = { b1: 20, b2: 20, b3: 20 };

        missingSet.forEach((ingName) => {
          addIngredient({
            name: ingName,
            category: 'Dry Goods & Bakery',
            unit: 'kg',
            purchasePrice: 5.0,
            supplier: 'Auto-Created from Menu Import',
            stock: defaultStock,
            minStockLevel: defaultMinStock,
          });
          createdIngsCount++;
        });
      }

      // Prepare items for menu import
      const rowsToImport = validRows.map((r) => ({
        name: r.data.name,
        category: r.data.category,
        sellingPrice: r.data.sellingPrice,
        portionSize: r.data.portionSize,
        description: r.data.description,
        isActive: r.data.isActive,
        recipe: r.data.parsedRecipe,
      }));

      const res = bulkImportMenuItems(rowsToImport, overwriteExisting);
      setImportResult({ added: res.addedCount, updated: res.updatedCount, autoCreatedIngs: createdIngsCount });
      setStep(4);
    }
  };

  const handleReset = () => {
    setCsvRawText('');
    setFileName('');
    setCsvHeaders([]);
    setCsvRows([]);
    setColumnMap({});
    setImportResult(null);
    setStep(1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#E5E1D8] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-[#E5E1D8] bg-[#F7F5F0] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#5A6D5D] text-white rounded-xl shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#2D3436] flex items-center space-x-2">
                <span>Bulk CSV & Excel Data Importer</span>
                <span className="text-[11px] bg-[#5A6D5D]/10 text-[#5A6D5D] font-bold px-2 py-0.5 rounded-full border border-[#5A6D5D]/20">
                  Step {step} of 4
                </span>
              </h2>
              <p className="text-xs text-[#8A857C] mt-0.5">
                Populate inventory ingredients or menu recipes rapidly with validation and mapping.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#8A857C] hover:text-[#2D3436] hover:bg-black/5 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Stepper Banner */}
        <div className="grid grid-cols-4 bg-[#F7F5F0]/60 border-b border-[#E5E1D8] text-xs font-semibold text-center divide-x divide-[#E5E1D8]">
          <div className={`p-2.5 flex items-center justify-center space-x-2 ${step === 1 ? 'bg-white text-[#5A6D5D] font-bold border-b-2 border-[#5A6D5D]' : 'text-[#8A857C]'}`}>
            <span className="w-5 h-5 rounded-full bg-[#5A6D5D]/10 text-[11px] flex items-center justify-center font-bold">1</span>
            <span>Upload CSV</span>
          </div>
          <div className={`p-2.5 flex items-center justify-center space-x-2 ${step === 2 ? 'bg-white text-[#5A6D5D] font-bold border-b-2 border-[#5A6D5D]' : 'text-[#8A857C]'}`}>
            <span className="w-5 h-5 rounded-full bg-[#5A6D5D]/10 text-[11px] flex items-center justify-center font-bold">2</span>
            <span>Map Columns</span>
          </div>
          <div className={`p-2.5 flex items-center justify-center space-x-2 ${step === 3 ? 'bg-white text-[#5A6D5D] font-bold border-b-2 border-[#5A6D5D]' : 'text-[#8A857C]'}`}>
            <span className="w-5 h-5 rounded-full bg-[#5A6D5D]/10 text-[11px] flex items-center justify-center font-bold">3</span>
            <span>Validate & Preview</span>
          </div>
          <div className={`p-2.5 flex items-center justify-center space-x-2 ${step === 4 ? 'bg-white text-[#5A6D5D] font-bold border-b-2 border-[#5A6D5D]' : 'text-[#8A857C]'}`}>
            <span className="w-5 h-5 rounded-full bg-[#5A6D5D]/10 text-[11px] flex items-center justify-center font-bold">4</span>
            <span>Summary</span>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* STEP 1: UPLOAD & TYPE SELECTION */}
          {step === 1 && (
            <div className="space-y-6">
              
              {/* Type Switcher & Sample Download */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#F7F5F0] p-4 rounded-xl border border-[#E5E1D8]">
                <div>
                  <label className="text-xs font-bold text-[#2D3436] block mb-1">
                    Select Target Import Dataset:
                  </label>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setImportType('ingredients')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                        importType === 'ingredients'
                          ? 'bg-[#5A6D5D] text-white shadow-xs'
                          : 'bg-white text-[#8A857C] hover:text-[#2D3436] border border-[#E5E1D8]'
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Ingredients Inventory</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportType('menu_items')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                        importType === 'menu_items'
                          ? 'bg-[#5A6D5D] text-white shadow-xs'
                          : 'bg-white text-[#8A857C] hover:text-[#2D3436] border border-[#E5E1D8]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Menu Items & Recipes</span>
                    </button>
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (importType === 'ingredients') downloadSampleIngredientCsv();
                      else downloadSampleMenuCsv();
                    }}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white hover:bg-[#F7F5F0] text-[#5A6D5D] font-bold px-3.5 py-2 rounded-lg border border-[#5A6D5D]/30 text-xs transition shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-[#5A6D5D]" />
                    <span>Download Sample Template (.csv)</span>
                  </button>
                </div>
              </div>

              {/* File Drag & Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#E5E1D8] hover:border-[#5A6D5D] bg-[#F7F5F0]/50 hover:bg-[#F7F5F0] rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-3"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".csv,.txt"
                  className="hidden"
                />
                <div className="p-4 bg-[#5A6D5D]/10 text-[#5A6D5D] rounded-full">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2D3436]">
                    Click to browse or drop your CSV file here
                  </p>
                  <p className="text-xs text-[#8A857C] mt-1">
                    Supports comma-separated (.csv) files. Max size 5MB.
                  </p>
                </div>
              </div>

              {/* Paste Textarea Alternative */}
              <div>
                <label className="text-xs font-bold text-[#2D3436] block mb-1.5 flex items-center justify-between">
                  <span>Or paste CSV raw text directly:</span>
                  <span className="text-[11px] text-[#8A857C] font-normal">Header row required</span>
                </label>
                <textarea
                  rows={4}
                  value={csvRawText}
                  onChange={(e) => processRawText(e.target.value)}
                  placeholder={
                    importType === 'ingredients'
                      ? "Ingredient Name, Category, Unit, Purchase Price, Supplier, Min Stock, Initial Stock\nBeef Ribeye, Meat & Poultry, kg, 16.50, Prime Meats, 15, 60"
                      : "Item Name, Category, Selling Price, Portion Size, Description, Is Active, Recipe Breakdown\nRibeye Steak, Main Courses, 29.90, 350g, Prime steak, true, \"Beef Ribeye: 0.35 kg\""
                  }
                  className="w-full bg-white border border-[#E5E1D8] rounded-xl p-3 text-xs font-mono text-[#2D3436] focus:outline-none focus:ring-2 focus:ring-[#5A6D5D]"
                />
              </div>

            </div>
          )}

          {/* STEP 2: COLUMN MAPPING */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="bg-[#F7F5F0] p-4 rounded-xl border border-[#E5E1D8] flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[#2D3436]">
                    Detected CSV Columns ({csvHeaders.length})
                  </h3>
                  <p className="text-[11px] text-[#8A857C] mt-0.5">
                    Match each column header in your CSV file to the corresponding field in the restaurant model.
                  </p>
                </div>
                {fileName && (
                  <span className="text-xs font-semibold bg-white border border-[#E5E1D8] text-[#5A6D5D] px-2.5 py-1 rounded-lg">
                    {fileName}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {targetFields.map((field) => {
                  const mappedHeader = Object.keys(columnMap).find((h) => columnMap[h] === field.key) || '';

                  return (
                    <div
                      key={field.key}
                      className="p-3 bg-white border border-[#E5E1D8] rounded-xl flex items-center justify-between gap-2 shadow-2xs"
                    >
                      <div>
                        <span className="text-xs font-bold text-[#2D3436] flex items-center space-x-1">
                          <span>{field.label}</span>
                          {field.required && <span className="text-rose-600 font-bold">*</span>}
                        </span>
                        <span className="text-[10px] text-[#8A857C] block">Target Field</span>
                      </div>

                      <select
                        value={mappedHeader}
                        onChange={(e) => handleMapChange(e.target.value, field.key)}
                        className="bg-[#F7F5F0] border border-[#E5E1D8] text-xs font-semibold text-[#2D3436] px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#5A6D5D] max-w-[180px]"
                      >
                        <option value="">-- Do Not Import --</option>
                        {csvHeaders.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 bg-white text-[#8A857C] hover:text-[#2D3436] border border-[#E5E1D8] rounded-xl text-xs font-bold transition"
                >
                  Back to File
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center space-x-1.5"
                >
                  <span>Proceed to Preview ({csvRows.length} Rows)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PREVIEW & VALIDATION GRID */}
          {step === 3 && (
            <div className="space-y-4">
              
              {/* Summary Metrics Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#F7F5F0] border border-[#E5E1D8] p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-[#8A857C] uppercase block">Total Rows</span>
                  <span className="text-xl font-bold text-[#2D3436]">{totalRowsCount}</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">Valid Records</span>
                  <span className="text-xl font-bold text-emerald-700">{validCount}</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-amber-700 uppercase block">Warnings</span>
                  <span className="text-xl font-bold text-amber-700">{warningCount}</span>
                </div>
                <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-rose-700 uppercase block">Errors (Skipped)</span>
                  <span className="text-xl font-bold text-rose-700">{errorCount}</span>
                </div>
              </div>

              {/* Options & Filter bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#E5E1D8]">
                
                {/* Options Checkboxes */}
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center space-x-1.5 cursor-pointer font-medium text-[#2D3436]">
                    <input
                      type="checkbox"
                      checked={overwriteExisting}
                      onChange={(e) => setOverwriteExisting(e.target.checked)}
                      className="rounded text-[#5A6D5D] focus:ring-[#5A6D5D]"
                    />
                    <span>Overwrite existing items with matching names</span>
                  </label>

                  {importType === 'menu_items' && (
                    <label className="flex items-center space-x-1.5 cursor-pointer font-medium text-[#2D3436]">
                      <input
                        type="checkbox"
                        checked={autoCreateMissingIngs}
                        onChange={(e) => setAutoCreateMissingIngs(e.target.checked)}
                        className="rounded text-[#5A6D5D] focus:ring-[#5A6D5D]"
                      />
                      <span>Auto-create missing ingredients in inventory</span>
                    </label>
                  )}
                </div>

                {/* Status Filter Buttons */}
                <div className="flex items-center space-x-1 bg-[#F7F5F0] p-1 rounded-lg text-xs font-semibold">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-2.5 py-1 rounded-md transition ${statusFilter === 'all' ? 'bg-white text-[#2D3436] shadow-xs' : 'text-[#8A857C]'}`}
                  >
                    All ({totalRowsCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('valid')}
                    className={`px-2.5 py-1 rounded-md transition ${statusFilter === 'valid' ? 'bg-white text-emerald-700 shadow-xs' : 'text-[#8A857C]'}`}
                  >
                    Valid ({validCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('warning')}
                    className={`px-2.5 py-1 rounded-md transition ${statusFilter === 'warning' ? 'bg-white text-amber-700 shadow-xs' : 'text-[#8A857C]'}`}
                  >
                    Warnings ({warningCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('error')}
                    className={`px-2.5 py-1 rounded-md transition ${statusFilter === 'error' ? 'bg-white text-rose-700 shadow-xs' : 'text-[#8A857C]'}`}
                  >
                    Errors ({errorCount})
                  </button>
                </div>

              </div>

              {/* Data Table Preview */}
              <div className="border border-[#E5E1D8] rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 bg-[#F7F5F0] border-b border-[#E5E1D8] text-[10px] font-bold text-[#8A857C] uppercase">
                    <tr>
                      <th className="p-2.5 w-12 text-center">Row</th>
                      <th className="p-2.5 w-24">Status</th>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Category</th>
                      <th className="p-2.5 text-right">{importType === 'ingredients' ? 'Cost ($)' : 'Price ($)'}</th>
                      <th className="p-2.5">{importType === 'ingredients' ? 'Unit / Stock' : 'Portion / Recipe'}</th>
                      <th className="p-2.5">Validation Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E1D8] text-[#2D3436]">
                    {importType === 'ingredients' ? (
                      ingredientValidationRows
                        .filter((r) => statusFilter === 'all' || r.status === statusFilter)
                        .map((row) => (
                          <tr key={row.rowNumber} className="hover:bg-[#F7F5F0]/60">
                            <td className="p-2.5 text-center font-mono text-[#8A857C]">{row.rowNumber}</td>
                            <td className="p-2.5">
                              {row.status === 'valid' && (
                                <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Valid</span>
                                </span>
                              )}
                              {row.status === 'warning' && (
                                <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>Warning</span>
                                </span>
                              )}
                              {row.status === 'error' && (
                                <span className="inline-flex items-center space-x-1 bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  <XCircle className="w-3 h-3" />
                                  <span>Error</span>
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 font-bold">{row.data.name || '<Empty>'}</td>
                            <td className="p-2.5 text-[#8A857C]">{row.data.category}</td>
                            <td className="p-2.5 text-right font-mono font-semibold">${row.data.purchasePrice.toFixed(2)}</td>
                            <td className="p-2.5 text-[#8A857C]">
                              {row.data.unit} (Stock: {row.data.initialStock})
                            </td>
                            <td className="p-2.5 text-[11px]">
                              {row.issues.map((i, idx) => (
                                <div
                                  key={idx}
                                  className={i.type === 'error' ? 'text-rose-600 font-semibold' : 'text-amber-700'}
                                >
                                  • {i.message}
                                </div>
                              ))}
                              {row.issues.length === 0 && <span className="text-emerald-600">Ready to import</span>}
                            </td>
                          </tr>
                        ))
                    ) : (
                      menuItemValidationRows
                        .filter((r) => statusFilter === 'all' || r.status === statusFilter)
                        .map((row) => (
                          <tr key={row.rowNumber} className="hover:bg-[#F7F5F0]/60">
                            <td className="p-2.5 text-center font-mono text-[#8A857C]">{row.rowNumber}</td>
                            <td className="p-2.5">
                              {row.status === 'valid' && (
                                <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Valid</span>
                                </span>
                              )}
                              {row.status === 'warning' && (
                                <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>Warning</span>
                                </span>
                              )}
                              {row.status === 'error' && (
                                <span className="inline-flex items-center space-x-1 bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  <XCircle className="w-3 h-3" />
                                  <span>Error</span>
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 font-bold">{row.data.name || '<Empty>'}</td>
                            <td className="p-2.5 text-[#8A857C]">{row.data.category}</td>
                            <td className="p-2.5 text-right font-mono font-semibold">${row.data.sellingPrice.toFixed(2)}</td>
                            <td className="p-2.5 text-[#8A857C]">
                              {row.data.portionSize} ({row.data.parsedRecipe.length} ingredients)
                            </td>
                            <td className="p-2.5 text-[11px]">
                              {row.issues.map((i, idx) => (
                                <div
                                  key={idx}
                                  className={i.type === 'error' ? 'text-rose-600 font-semibold' : 'text-amber-700'}
                                >
                                  • {i.message}
                                </div>
                              ))}
                              {row.issues.length === 0 && <span className="text-emerald-600">Ready to import</span>}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 bg-white text-[#8A857C] hover:text-[#2D3436] border border-[#E5E1D8] rounded-xl text-xs font-bold transition"
                >
                  Adjust Column Mapping
                </button>
                <button
                  type="button"
                  onClick={handleExecuteImport}
                  disabled={validAndWarningCount === 0}
                  className="px-5 py-2.5 bg-[#5A6D5D] hover:bg-[#4A5A4D] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center space-x-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Execute Import ({validAndWarningCount} Records)</span>
                </button>
              </div>

            </div>
          )}

          {/* STEP 4: SUCCESS SUMMARY */}
          {step === 4 && importResult && (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#2D3436]">
                  Bulk Import Successfully Executed!
                </h3>
                <p className="text-xs text-[#8A857C] mt-1 max-w-md mx-auto">
                  Your dataset has been validated, mapped, and saved to the live restaurant database and local storage.
                </p>
              </div>

              <div className="inline-flex gap-4 bg-[#F7F5F0] border border-[#E5E1D8] p-4 rounded-2xl text-left text-xs">
                <div>
                  <span className="text-[#8A857C] block">New Items Added</span>
                  <span className="text-lg font-bold text-[#5A6D5D]">{importResult.added}</span>
                </div>
                <div className="border-l border-[#E5E1D8] pl-4">
                  <span className="text-[#8A857C] block">Existing Items Updated</span>
                  <span className="text-lg font-bold text-[#D4A373]">{importResult.updated}</span>
                </div>
                {importResult.autoCreatedIngs !== undefined && importResult.autoCreatedIngs > 0 && (
                  <div className="border-l border-[#E5E1D8] pl-4">
                    <span className="text-[#8A857C] block">Auto-Created Ingredients</span>
                    <span className="text-lg font-bold text-emerald-700">{importResult.autoCreatedIngs}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 flex justify-center space-x-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 bg-white hover:bg-[#F7F5F0] text-[#5A6D5D] font-bold border border-[#5A6D5D]/30 rounded-xl text-xs transition"
                >
                  Import Another Dataset
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 bg-[#5A6D5D] hover:bg-[#4A5A4D] text-white font-bold rounded-xl text-xs transition shadow-xs"
                >
                  Done & Close
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
