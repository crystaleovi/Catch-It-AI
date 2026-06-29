import React, { useState, useRef } from 'react';
import { X, Download, Upload, AlertTriangle, CheckCircle, RefreshCw, FileSpreadsheet, Eye, HelpCircle } from 'lucide-react';
import { InventoryItem, Recipe, Supplier, StockStatus } from '../types';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'inventory' | 'recipes' | 'suppliers';
  inventoryItems: InventoryItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  onImportConfirm: (
    data: any[],
    resolutionMode: 'update' | 'create'
  ) => void;
}

interface ValidationError {
  row: number;
  message: string;
  rawData: string;
}

export default function BulkImportModal({
  isOpen,
  onClose,
  type,
  inventoryItems,
  recipes,
  suppliers,
  onImportConfirm
}: BulkImportModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validRecords, setValidRecords] = useState<any[]>([]);
  const [errorRecords, setErrorRecords] = useState<ValidationError[]>([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [duplicateList, setDuplicateList] = useState<string[]>([]);
  const [duplicateMode, setDuplicateMode] = useState<'update' | 'create'>('update');
  const [activeTab, setActiveTab] = useState<'preview' | 'errors'>('preview');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // 1. Generate column templates
  const getTemplateInfo = () => {
    switch (type) {
      case 'inventory':
        return {
          filename: 'catch_it_inventory_template.csv',
          headers: ['item_name', 'quantity', 'unit', 'supplier', 'cost', 'stock_status'],
          example: `item_name,quantity,unit,supplier,cost,stock_status
Matcha Powder,25,kg,Kyoto Green Imports,95,In Stock
Whole Milk,120,L,Farm Fresh,8.50,In Stock`
        };
      case 'recipes':
        return {
          filename: 'catch_it_recipes_template.csv',
          headers: ['recipe_name', 'ingredient', 'expected_quantity', 'actual_quantity'],
          example: `recipe_name,ingredient,expected_quantity,actual_quantity
Signature Matcha Latte,Matcha Powder,15,15
Signature Matcha Latte,Whole Milk,200,200`
        };
      case 'suppliers':
        return {
          filename: 'catch_it_suppliers_template.csv',
          headers: ['supplier_name', 'ingredient', 'current_price', 'previous_price'],
          example: `supplier_name,ingredient,current_price,previous_price
Kyoto Green Imports,Matcha Powder,95,88
Farm Fresh,Whole Milk,8.50,8.00`
        };
    }
  };

  const template = getTemplateInfo();

  // Helper utility to download templates
  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8," + template.example;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", template.filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper to parse CSV properly with string escaping
  const parseCSV = (text: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let inQuotes = false;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      
      if (inQuotes) {
        if (char === '"') {
          if (nextChar === '"') {
            cell += '"';
            i++; 
          } else {
            inQuotes = false;
          }
        } else {
          cell += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          row.push(cell.trim());
          cell = '';
        } else if (char === '\r' || char === '\n') {
          row.push(cell.trim());
          cell = '';
          if (row.length > 0 && !(row.length === 1 && row[0] === '')) {
            lines.push(row);
          }
          row = [];
          if (char === '\r' && nextChar === '\n') {
            i++; 
          }
        } else {
          cell += char;
        }
      }
    }
    
    if (cell !== '' || row.length > 0) {
      row.push(cell.trim());
      if (row.length > 0 && !(row.length === 1 && row[0] === '')) {
        lines.push(row);
      }
    }
    
    return lines;
  };

  // Handle Drag Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const clearState = () => {
    setFile(null);
    setParsedRows([]);
    setValidRecords([]);
    setErrorRecords([]);
    setSkippedCount(0);
    setDuplicateCount(0);
    setDuplicateList([]);
  };

  // 2. Validate parsed file rows
  const processFile = (fileToProcess: File) => {
    clearState();
    setFile(fileToProcess);

    const reader = new FileReader();
    reader.onload = (event) => {
      const csvText = event.target?.result as string;
      if (!csvText || csvText.trim() === '') {
        setErrorRecords([{ row: 0, message: 'Invalid CSV format detected. Please download and use the provided template.', rawData: '' }]);
        return;
      }

      const rows = parseCSV(csvText);
      if (rows.length === 0) {
        setErrorRecords([{ row: 0, message: 'Invalid CSV format detected. Please download and use the provided template.', rawData: '' }]);
        return;
      }

      const headers = rows[0].map(h => h.toLowerCase().trim());
      const expectedHeaders = template.headers;

      // Check required columns
      const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
      if (missingHeaders.length > 0) {
        setErrorRecords([{ 
          row: 0, 
          message: `Required columns are missing. Missing: ${missingHeaders.join(', ')}. Please review the CSV template.`, 
          rawData: rows[0].join(',') 
        }]);
        return;
      }

      const validList: any[] = [];
      const errorList: ValidationError[] = [];
      let dupCount = 0;
      const dupNames: string[] = [];

      // Loop through data rows (skipping header)
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (row.length === 0 || (row.length === 1 && row[0] === '')) {
          continue; // skip blank row
        }

        // Pad row to match header length just in case
        while (row.length < headers.length) {
          row.push('');
        }

        // Map cells to columns by header name
        const rowData: Record<string, string> = {};
        headers.forEach((h, idx) => {
          rowData[h] = row[idx] || '';
        });

        const rawString = row.join(',');

        if (type === 'inventory') {
          const name = rowData['item_name']?.trim();
          const qtyStr = rowData['quantity']?.trim();
          const unit = rowData['unit']?.trim();
          const supplier = rowData['supplier']?.trim();
          const costStr = rowData['cost']?.trim();
          const status = rowData['stock_status']?.trim() || 'In Stock';

          if (!name || !qtyStr || !unit || !supplier || !costStr) {
            errorList.push({ row: i + 1, message: 'Missing values in one or more required fields.', rawData: rawString });
            continue;
          }

          const qty = Number(qtyStr);
          const cost = Number(costStr);

          if (isNaN(qty) || qty < 0) {
            errorList.push({ row: i + 1, message: `Invalid quantity '${qtyStr}'. Must be a non-negative number.`, rawData: rawString });
            continue;
          }

          if (isNaN(cost) || cost < 0) {
            errorList.push({ row: i + 1, message: `Invalid unit cost '${costStr}'. Must be a non-negative number.`, rawData: rawString });
            continue;
          }

          if (!['In Stock', 'Low Stock', 'Out of Stock'].includes(status)) {
            errorList.push({ row: i + 1, message: `Invalid stock_status '${status}'. Must be 'In Stock', 'Low Stock', or 'Out of Stock'.`, rawData: rawString });
            continue;
          }

          const itemExists = inventoryItems.some(item => item.name.toLowerCase() === name.toLowerCase());
          if (itemExists) {
            dupCount++;
            if (!dupNames.includes(name)) dupNames.push(name);
          }

          validList.push({
            name,
            quantity: qty,
            unit,
            supplier,
            cost,
            stockStatus: status as StockStatus,
            isDuplicate: itemExists
          });

        } else if (type === 'recipes') {
          const recipeName = rowData['recipe_name']?.trim();
          const ingredient = rowData['ingredient']?.trim();
          const expectedQtyStr = rowData['expected_quantity']?.trim();
          const actualQtyStr = rowData['actual_quantity']?.trim();

          if (!recipeName || !ingredient || !expectedQtyStr || !actualQtyStr) {
            errorList.push({ row: i + 1, message: 'Missing values in one or more required fields.', rawData: rawString });
            continue;
          }

          const expectedQty = Number(expectedQtyStr);
          const actualQty = Number(actualQtyStr);

          if (isNaN(expectedQty) || expectedQty < 0) {
            errorList.push({ row: i + 1, message: `Invalid expected_quantity '${expectedQtyStr}'. Must be a non-negative number.`, rawData: rawString });
            continue;
          }

          if (isNaN(actualQty) || actualQty < 0) {
            errorList.push({ row: i + 1, message: `Invalid actual_quantity '${actualQtyStr}'. Must be a non-negative number.`, rawData: rawString });
            continue;
          }

          const recipeExists = recipes.some(r => r.name.toLowerCase() === recipeName.toLowerCase());
          if (recipeExists) {
            dupCount++;
            if (!dupNames.includes(recipeName)) dupNames.push(recipeName);
          }

          validList.push({
            recipeName,
            ingredient,
            expectedQuantity: expectedQty,
            actualQuantity: actualQty,
            isDuplicate: recipeExists
          });

        } else if (type === 'suppliers') {
          const supplierName = rowData['supplier_name']?.trim();
          const ingredient = rowData['ingredient']?.trim();
          const curPriceStr = rowData['current_price']?.trim();
          const prevPriceStr = rowData['previous_price']?.trim();

          if (!supplierName || !ingredient || !curPriceStr || !prevPriceStr) {
            errorList.push({ row: i + 1, message: 'Missing values in one or more required fields.', rawData: rawString });
            continue;
          }

          const curPrice = Number(curPriceStr);
          const prevPrice = Number(prevPriceStr);

          if (isNaN(curPrice) || curPrice < 0) {
            errorList.push({ row: i + 1, message: `Invalid current_price '${curPriceStr}'. Must be a non-negative number.`, rawData: rawString });
            continue;
          }

          if (isNaN(prevPrice) || prevPrice < 0) {
            errorList.push({ row: i + 1, message: `Invalid previous_price '${prevPriceStr}'. Must be a non-negative number.`, rawData: rawString });
            continue;
          }

          const supplierExists = suppliers.some(s => s.name.toLowerCase() === supplierName.toLowerCase());
          if (supplierExists) {
            dupCount++;
            if (!dupNames.includes(supplierName)) dupNames.push(supplierName);
          }

          validList.push({
            supplierName,
            ingredient,
            currentPrice: curPrice,
            previousPrice: prevPrice,
            isDuplicate: supplierExists
          });
        }
      }

      setValidRecords(validList);
      setErrorRecords(errorList);
      setDuplicateCount(dupCount);
      setDuplicateList(dupNames);
      
      if (validList.length === 0 && errorList.length > 0) {
        setActiveTab('errors');
      } else {
        setActiveTab('preview');
      }
    };
    reader.readAsText(fileToProcess);
  };

  const handleConfirmImport = () => {
    if (validRecords.length === 0) return;
    onImportConfirm(validRecords, duplicateMode);
    clearState();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[999]" id="bulk-import-modal">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col w-full max-w-3xl max-h-[90vh] overflow-hidden animate-fade-in">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-50 text-teal-600 rounded-xl">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 leading-none">
                Bulk Import {type.charAt(0).toUpperCase() + type.slice(1)} Records
              </h3>
              <p className="text-[10px] text-slate-500 font-medium mt-1">
                Upload raw CSV data matching standard system metrics to update in bulk
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* CONTENT CHASSIS */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
          
          {/* STEP 1: DOWNLOAD OR DROP FILE */}
          {!file ? (
            <div className="space-y-4">
              {/* Template Guideline Alert */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200.5 flex items-start gap-3">
                <HelpCircle className="text-slate-500 flex-shrink-0 mt-0.5" size={16} />
                <div className="text-xs">
                  <p className="font-extrabold text-slate-800 leading-none">Download Standard CSV Template</p>
                  <p className="text-slate-500 mt-1 leading-relaxed">
                    Always use our pre-formatted template columns to ensure seamless ingestion, zero calculation drift, and clean real-time alerts propagation.
                  </p>
                  <button
                    onClick={downloadTemplate}
                    className="mt-2.5 inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-[11px] font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                  >
                    <Download size={13} /> Download {type.charAt(0).toUpperCase() + type.slice(1)} Template (.csv)
                  </button>
                </div>
              </div>

              {/* Drag and Drop Chassis */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all cursor-pointer ${
                  dragActive ? 'border-teal-500 bg-teal-50/20' : 'border-slate-300 bg-slate-50/20 hover:border-teal-400 hover:bg-teal-50/10'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl mb-3">
                  <Upload size={24} />
                </div>
                <p className="text-xs font-black text-slate-700">Drag & drop your CSV file here</p>
                <p className="text-[10px] text-slate-400 mt-1">or click to browse from directory (Max 10MB)</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* CURRENT FILE HEADER */}
              <div className="px-4 py-3 bg-slate-100 rounded-xl flex items-center justify-between border border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="text-teal-600" size={16} />
                  <span className="font-black text-slate-800">{file.name}</span>
                  <span className="text-slate-400 font-mono text-[10px]">({(file.size / 1024).toFixed(1)} KB)</span>
                </div>
                <button
                  onClick={clearState}
                  className="text-[10px] hover:underline text-rose-500 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={11} /> Upload Different File
                </button>
              </div>

              {/* VALIDATION INSIGHT COUNTS */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl border border-teal-200 bg-teal-50/30 text-teal-700 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold">
                    <CheckCircle size={14} /> Ready to Import
                  </div>
                  <div className="text-lg font-black mt-0.5">{validRecords.length}</div>
                </div>

                <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/30 text-rose-700 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold">
                    <AlertTriangle size={14} /> Row Errors
                  </div>
                  <div className="text-lg font-black mt-0.5">{errorRecords.length}</div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-600 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold">
                    <Eye size={14} /> System Duplicates
                  </div>
                  <div className="text-lg font-black mt-0.5">{duplicateCount}</div>
                </div>
              </div>

              {/* DUPLICATE HANDLING OPTIONS CONTAINER */}
              {duplicateCount > 0 && (
                <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200.5 text-xs text-amber-800">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="text-amber-600 flex-shrink-0 mt-0.5" size={15} />
                    <div className="space-y-2">
                      <p className="font-extrabold text-amber-900 leading-snug">
                        {duplicateCount} duplicate records detected within current system:
                      </p>
                      <p className="text-[10.5px] leading-relaxed text-amber-800/80 max-h-16 overflow-y-auto custom-scrollbar font-semibold">
                        Matches found for: {duplicateList.join(', ')}
                      </p>
                      
                      <div className="flex items-center gap-5 pt-1.5 border-t border-amber-300/40">
                        <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer select-none">
                          <input
                            type="radio"
                            name="dupMode"
                            checked={duplicateMode === 'update'}
                            onChange={() => setDuplicateMode('update')}
                            className="text-amber-600 focus:ring-amber-500 rounded border-amber-300"
                          />
                          Update Existing Record (Overwrite)
                        </label>
                        <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer select-none">
                          <input
                            type="radio"
                            name="dupMode"
                            checked={duplicateMode === 'create'}
                            onChange={() => setDuplicateMode('create')}
                            className="text-amber-600 focus:ring-amber-500 rounded border-amber-300"
                          />
                          Create New Record (Keep Both)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TOGGLING PREVIEW vs ERRORS */}
              <div className="border-b border-slate-200 flex items-center gap-4 text-xs font-bold pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`pb-2 px-1 border-b-2 transition-all cursor-pointer ${
                    activeTab === 'preview' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Valid Records ({validRecords.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('errors')}
                  className={`pb-2 px-1 border-b-2 transition-all cursor-pointer ${
                    activeTab === 'errors' ? 'border-b-2 border-rose-500 text-rose-500' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Validation Errors ({errorRecords.length})
                </button>
              </div>

              {/* LIST DISPLAY SECTION */}
              <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl overflow-hidden bg-white custom-scrollbar">
                {activeTab === 'preview' ? (
                  validRecords.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                      No valid records are ready to import in this file.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs divide-y divide-slate-100">
                      <thead className="bg-slate-50 text-slate-500 font-bold tracking-wider">
                        <tr>
                          {type === 'inventory' && (
                            <>
                              <th className="p-2.5">Name</th>
                              <th className="p-2.5 text-center">Qty</th>
                              <th className="p-2.5">Unit</th>
                              <th className="p-2.5">Supplier</th>
                              <th className="p-2.5 text-right">Cost</th>
                              <th className="p-2.5 text-center">Status</th>
                            </>
                          )}
                          {type === 'recipes' && (
                            <>
                              <th className="p-2.5">Recipe Name</th>
                              <th className="p-2.5">Ingredient</th>
                              <th className="p-2.5 text-right">Expected Qty</th>
                              <th className="p-2.5 text-right">Actual Qty</th>
                            </>
                          )}
                          {type === 'suppliers' && (
                            <>
                              <th className="p-2.5">Supplier Name</th>
                              <th className="p-2.5">Ingredient Name</th>
                              <th className="p-2.5 text-right">Current Price</th>
                              <th className="p-2.5 text-right">Previous Price</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                        {validRecords.map((rec, index) => (
                          <tr key={index} className={rec.isDuplicate ? "bg-amber-50/20" : ""}>
                            {type === 'inventory' && (
                              <>
                                <td className="p-2.5 max-w-[150px] truncate">
                                  {rec.name} {rec.isDuplicate && <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1 rounded ml-1">Dup</span>}
                                </td>
                                <td className="p-2.5 text-center font-mono">{rec.quantity}</td>
                                <td className="p-2.5">{rec.unit}</td>
                                <td className="p-2.5 max-w-[120px] truncate">{rec.supplier}</td>
                                <td className="p-2.5 text-right font-mono">RM {rec.cost.toFixed(2)}</td>
                                <td className="p-2.5 text-center">
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-block text-center ${
                                    rec.stockStatus === 'In Stock' ? 'bg-emerald-50 text-emerald-700' :
                                    rec.stockStatus === 'Low Stock' ? 'bg-amber-50 text-amber-700' :
                                    'bg-rose-50 text-rose-700'
                                  }`}>
                                    {rec.stockStatus}
                                  </span>
                                </td>
                              </>
                            )}
                            {type === 'recipes' && (
                              <>
                                <td className="p-2.5 font-bold">
                                  {rec.recipeName} {rec.isDuplicate && <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1 rounded ml-1">Dup</span>}
                                </td>
                                <td className="p-2.5">{rec.ingredient}</td>
                                <td className="p-2.5 text-right font-mono">{rec.expectedQuantity}</td>
                                <td className="p-2.5 text-right font-mono">{rec.actualQuantity}</td>
                              </>
                            )}
                            {type === 'suppliers' && (
                              <>
                                <td className="p-2.5 font-bold">
                                  {rec.supplierName} {rec.isDuplicate && <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1 rounded ml-1">Dup</span>}
                                </td>
                                <td className="p-2.5">{rec.ingredient}</td>
                                <td className="p-2.5 text-right font-mono">RM {rec.currentPrice.toFixed(2)}</td>
                                <td className="p-2.5 text-right font-mono">RM {rec.previousPrice.toFixed(2)}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                ) : (
                  errorRecords.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                      ✓ No validation errors found in this CSV. All rows are valid!
                    </div>
                  ) : (
                    <div className="divide-y divide-rose-50">
                      {errorRecords.map((err, index) => (
                        <div key={index} className="p-3 bg-rose-50/10 text-rose-800 hover:bg-rose-50/30 transition-all text-xs flex items-start gap-2.5">
                          <AlertTriangle className="text-rose-500 flex-shrink-0 mt-0.5" size={14} />
                          <div>
                            <p className="font-extrabold flex items-center gap-1.5">
                              {err.row > 0 ? `Row ${err.row}:` : 'File Error:'}{' '}
                              <span className="text-rose-700 font-medium">{err.message}</span>
                            </p>
                            {err.rawData && (
                              <p className="font-mono text-[10px] text-slate-400 mt-1 truncate bg-slate-50 p-1.5 rounded border border-slate-100 max-w-xl">
                                Raw Data: {err.rawData}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/40">
          <p className="text-[10px] text-slate-500 font-semibold flex items-center gap-1 leading-none">
            <CheckCircle size={12} className="text-emerald-500" />
            Non-erroneous rows will import safely. Error rows are skipped.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold py-2 px-4 rounded-lg cursor-pointer transition-all active:scale-98"
            >
              Cancel
            </button>
            <button
              disabled={validRecords.length === 0}
              onClick={handleConfirmImport}
              className={`text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition-all active:scale-98 flex items-center gap-1 cursor-pointer ${
                validRecords.length === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  : 'bg-teal-600 hover:bg-teal-700 text-white'
              }`}
            >
              Confirm & Import ({validRecords.length} records)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
