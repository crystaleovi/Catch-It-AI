import React, { useState } from 'react';
import {
  LineChart,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Percent,
  CheckCircle,
  FileText,
  Loader2,
  ListFilter
} from 'lucide-react';
import { InventoryItem, Recipe, Supplier, InventoryTransaction, BusinessProfile, StockAudit, PurchaseRecord } from '../types';
import { exportToExcel, exportToPDF, exportFullCafeDataToPDF } from '../utils/reportExporter';
import { calculateBusinessMetrics } from '../utils/businessCalculations';

interface ReportsViewProps {
  inventory: InventoryItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  transactions: InventoryTransaction[];
  profile?: BusinessProfile;
  stockAudits: StockAudit[];
  purchaseHistory?: PurchaseRecord[];
}

export default function ReportsView({
  inventory,
  recipes,
  suppliers,
  transactions,
  profile,
  stockAudits,
  purchaseHistory = []
}: ReportsViewProps) {
  const [activeReportTab, setActiveReportTab] = useState<'SUMMARY' | 'WASTE' | 'SUPPLIERS' | 'PURCHASES'>('SUMMARY');
  const [exportLoading, setExportLoading] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [fullExportLoading, setFullExportLoading] = useState<boolean>(false);

  const handleFullExportAction = () => {
    setFullExportLoading(true);
    setTimeout(() => {
      try {
        exportFullCafeDataToPDF(inventory, recipes, suppliers, transactions, profile, stockAudits);
        setFullExportLoading(false);
        setExportSuccess(`Compiled all master inventory, recipe, supplier, and audit data into a single PDF report.`);
        setTimeout(() => {
          setExportSuccess(null);
        }, 4000);
      } catch (err) {
        console.error('Failed to export full database:', err);
        setFullExportLoading(false);
      }
    }, 1500);
  };

  const handleExportAction = (format: 'PDF' | 'EXCEL', reportName: string) => {
    setExportLoading(format);
    setTimeout(() => {
      try {
        if (format === 'EXCEL') {
          exportToExcel(activeReportTab, inventory, recipes, suppliers, transactions, profile?.name, purchaseHistory);
        } else if (format === 'PDF') {
          exportToPDF(activeReportTab, inventory, recipes, suppliers, transactions, profile?.name || 'Matcha-Kita', stockAudits, purchaseHistory);
        }
        setExportLoading(null);
        setExportSuccess(`Compiled and exported "${reportName}" to system downloads folder in ${format} format.`);
        setTimeout(() => {
          setExportSuccess(null);
        }, 3500);
      } catch (err) {
        console.error('Failed to export dynamic report:', err);
        setExportLoading(null);
      }
    }, 1200);
  };

  // Metrics calculations from single source of truth calculations service
  const metrics = calculateBusinessMetrics(inventory, recipes, suppliers, [], transactions, 'Premium');
  const {
    avgRecipeConsistency,
    estimatedMonthlyLeakageValue,
    potentialMonthlySavingsValue
  } = metrics;

  const totalWastedQty = transactions
    .filter(t => t.type === 'WASTE')
    .reduce((acc, t) => acc + t.quantity, 0);

  const totalWastedCost = transactions
    .filter(t => t.type === 'WASTE')
    .reduce((acc, t) => {
      const item = inventory.find(i => i.id === t.itemId);
      const cost = item ? item.unitCost : 1.5;
      return acc + (t.quantity * cost);
    }, 0);

  return (
    <div className="space-y-6" id="reports-view-container">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
            Business Reports
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Simple summaries of ingredient waste, supplier price changes, and recipe consistency checks.
          </p>
        </div>
        <div>
          <button
            onClick={handleFullExportAction}
            disabled={fullExportLoading}
            className="bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-xs font-black py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            {fullExportLoading ? (
              <Loader2 size={15} className="animate-spin text-white" />
            ) : (
              <FileText size={15} />
            )}
            Export Full Cafe Database (PDF)
          </button>
        </div>
      </div>

      {/* SUCCESS POPUP FROM MOCK EXPORT SYSTEM */}
      {exportSuccess && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-900 text-xs p-4 rounded-xl flex items-start gap-3 shadow-md animate-bounce" id="export-success-banner">
          <CheckCircle className="text-emerald-600 mt-0.5" size={16} />
          <div>
            <strong className="font-bold">Export Complete:</strong> {exportSuccess}
          </div>
        </div>
      )}

      {/* STATS OVERVIEW CARDS - Prominently displaying Leakage and Savings with single source of truth calculations */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" id="reports-overview">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Recipe Consistency Score</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{Math.round(avgRecipeConsistency)}%</div>
          <span className="text-[10px] text-emerald-600 font-bold">Standard target limit &gt; 85%</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Cost of Wasted Ingredients</span>
          <div className="text-2xl font-black text-rose-600 mt-1">RM {totalWastedCost.toFixed(2)}</div>
          <span className="text-[10px] text-rose-550 font-bold">{totalWastedQty} total units written off</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Estimated Monthly Leakage</span>
          <div className="text-2xl font-black text-red-600 mt-1">RM {estimatedMonthlyLeakageValue}</div>
          <span className="text-[10px] text-rose-500 font-bold">Dynamic portion leakage + logged waste</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Potential Monthly Savings</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">RM {potentialMonthlySavingsValue}</div>
          <span className="text-[10px] text-emerald-600 font-bold font-mono">By tightening consistency controls</span>
        </div>
      </div>

      {/* FILTER BUTTON TABS FOR VARIOUS RUNS */}
      <div className="bg-white p-3 border border-slate-200 rounded-xl flex items-center justify-between gap-4 flex-wrap shadow-2xs">
        <div className="flex gap-2.5">
          <button
            onClick={() => setActiveReportTab('SUMMARY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
              activeReportTab === 'SUMMARY'
                ? 'bg-teal-600 text-white'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Business Summary
          </button>
          <button
            onClick={() => setActiveReportTab('WASTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
              activeReportTab === 'WASTE'
                ? 'bg-teal-600 text-white'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Ingredient Waste Records
          </button>
          <button
            onClick={() => setActiveReportTab('SUPPLIERS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
              activeReportTab === 'SUPPLIERS'
                ? 'bg-teal-600 text-white'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Supplier Price Tracker
          </button>
          <button
            onClick={() => setActiveReportTab('PURCHASES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
              activeReportTab === 'PURCHASES'
                ? 'bg-teal-600 text-white'
                : 'text-slate-500 hover:text-slate-900'
            }`}
            id="btn-report-purchases-tab"
          >
            Purchase History
          </button>
        </div>

        {/* Dynamic export actions based on active view tab selection */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportAction('EXCEL', `${activeReportTab}_REPORT_2026`)}
            disabled={exportLoading !== null}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3 rounded-lg flex items-center gap-1 cursor-pointer"
          >
            {exportLoading === 'EXCEL' ? (
              <Loader2 size={14} className="animate-spin text-teal-600" />
            ) : (
              <FileSpreadsheet size={14} />
            )}
            Download Excel XLS
          </button>
          <button
            onClick={() => handleExportAction('PDF', `${activeReportTab}_REPORT_2026`)}
            disabled={exportLoading !== null}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center gap-1 cursor-pointer"
          >
            {exportLoading === 'PDF' ? (
              <Loader2 size={14} className="animate-spin text-teal-600" />
            ) : (
              <Download size={14} />
            )}
            Compile Digest PDF
          </button>
        </div>
      </div>

      {/* ACTIVE REPORT CANVAS */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-6 shadow-xs leading-normal">
        
        {/* TAB 1: OPERATIONAL SUMMARY REPORT */}
        {activeReportTab === 'SUMMARY' && (
          <div className="space-y-6" id="report-summary-tab">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-slate-900">Yearly Ingredient Waste & Recipe Consistency Summary</h3>
              <p className="text-[10.5px] text-slate-400 mt-0.5">A simple comparison of the ingredients you bought versus what was actually used in recipes</p>
            </div>

            {/* SVG Visual graph mapping monthly leak shrink losses */}
            <div className="p-4 bg-slate-50 border rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest text-[10px]">Monthly Missing Stock & Hidden Losses</h4>
              
              <div className="h-44 w-full relative">
                {/* SVG multi bar vertical mapping */}
                <svg className="w-full h-full" viewBox="0 0 500 120" preserveAspectRatio="none">
                  {/* Guidelines */}
                  <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="10" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="10" y1="115" x2="500" y2="115" stroke="#e2e8f0" strokeWidth="1.2" />

                  {/* JAN Bar */}
                  <rect x="35" y="60" width="30" height="55" rx="3" fill="#0d9488" />
                  {/* FEB Bar */}
                  <rect x="115" y="45" width="30" height="70" rx="3" fill="#0d9488" />
                  {/* MAR Bar (Spike waste) */}
                  <rect x="195" y="15" width="30" height="100" rx="3" fill="#ff4d4d animate-pulse" />
                  {/* APR Bar */}
                  <rect x="275" y="55" width="30" height="60" rx="3" fill="#0d9488" />
                  {/* MAY Bar */}
                  <rect x="355" y="40" width="30" height="75" rx="3" fill="#0d9488" />
                  {/* JUN Bar (Current) */}
                  <rect x="435" y="50" width="30" height="65" rx="3" fill="#0d9488" />
                </svg>

                <div className="flex justify-between text-[10px] font-bold text-slate-400 font-mono mt-1 px-4">
                  <span>JAN (RM 150)</span>
                  <span>FEB (RM 210)</span>
                  <span>MAR (Cooler Issue RM 450)</span>
                  <span>APR (RM 180)</span>
                  <span>MAY (RM 230)</span>
                  <span>JUN (RM 190 target)</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="p-4 border rounded-xl space-y-2">
                <span className="text-slate-450 uppercase tracking-widest text-[10px]">Ingredient Waste Areas</span>
                <ul className="space-y-1.5 text-slate-700">
                  <li className="flex justify-between border-b pb-1"><span>1. Fridge Milk Spoilage</span> <strong className="text-red-500">RM 84.00 lost</strong></li>
                  <li className="flex justify-between border-b pb-1"><span>2. Over-hydrated Dough batches</span> <strong className="text-amber-600">RM 45.00 logged</strong></li>
                  <li className="flex justify-between"><span>3. Damaged Paper Packaging</span> <strong className="text-slate-600">RM 18.50 logged</strong></li>
                </ul>
              </div>

              <div className="p-4 border rounded-xl space-y-2">
                <span className="text-slate-450 uppercase tracking-widest text-[10px]">Advisor's Recommendation</span>
                <p className="text-[11px] leading-relaxed text-slate-605">
                  Your average ingredient waste is at 4.2%. This is very good because it is below the general café industry target of 5.0%. Keep helpful portioning guides near prep counters to maintain this.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INVENTORY & WASTE LEDGER */}
        {activeReportTab === 'WASTE' && (
          <div className="space-y-6" id="report-waste-tab">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-slate-900">Wastage Tracker Log</h3>
              <p className="text-[10.5px] text-slate-400 mt-0.5">List of wasted ingredients logged by your kitchen team</p>
            </div>

            <div className="border rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs bg-white">
                <thead className="bg-slate-50 text-slate-450 uppercase font-bold border-b">
                  <tr>
                    <th className="p-3">Wasted Item</th>
                    <th className="p-3 text-right">Lost Quantity</th>
                    <th className="p-3 text-right">Item Unit Cost</th>
                    <th className="p-3 text-right">Total Cost of Waste</th>
                    <th className="p-3">Reason for Waste</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-semibold text-slate-700">
                  {transactions.filter(t => t.type === 'WASTE').map((tx) => {
                    const item = inventory.find(i => i.id === tx.itemId);
                    const cost = item ? item.unitCost : 1.2;
                    const lossValue = tx.quantity * cost;
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-slate-900">{tx.itemName}</td>
                        <td className="p-3 text-right font-mono text-slate-900">{tx.quantity} {item?.unit || 'units'}</td>
                        <td className="p-3 text-right font-mono text-slate-500">RM {cost.toFixed(2)}</td>
                        <td className="p-3 text-right font-mono text-rose-600 font-bold">RM {lossValue.toFixed(2)}</td>
                        <td className="p-3 text-slate-500 text-[11px]">{tx.wasteReason || 'Manual adjustment write-off'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SUPPLIER COST CREEP */}
        {activeReportTab === 'SUPPLIERS' && (
          <div className="space-y-6" id="report-suppliers-tab">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-slate-900">Supplier Price Changes & Food Inflation Tracker</h3>
              <p className="text-[10.5px] text-slate-450 mt-0.5">Compare current supplier pricing against last month to quickly spot price increases.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 border rounded-xl space-y-3">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Price Changes This Month By Category</h4>
                {/* Visual bar list */}
                <div className="space-y-2.5 text-2xs font-bold text-slate-650">
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Dairy products</span> <span className="text-rose-500">+14.5%</span></div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-rose-500" style={{ width: '85%' }}></div></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Espresso Roasts</span> <span className="text-rose-500">+18.9%</span></div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-rose-500" style={{ width: '100%' }}></div></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Wheat Flour Staples</span> <span className="text-teal-600 font-mono">Stable (0.0%)</span></div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-teal-500" style={{ width: '15%' }}></div></div>
                  </div>
                </div>
              </div>

              <div className="p-4 border rounded-xl space-y-2">
                <span className="text-slate-450 uppercase tracking-widest text-[10px] block">Price Change Analysis</span>
                <p className="text-[11px] leading-relaxed text-slate-605">
                  Espresso coffee beans and imported butter had the highest price increases this month. We suggest discussing a 6-month contract with your coffee bean supplier to protect your profit margin.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PURCHASE HISTORY */}
        {activeReportTab === 'PURCHASES' && (
          <div className="space-y-6" id="report-purchases-tab">
            <div className="border-b pb-4">
              <h3 className="text-sm font-black text-slate-900">Commercial Purchase History & Supplier Invoices</h3>
              <p className="text-[10.5px] text-slate-450 mt-0.5">Historical log of all raw ingredient stock purchases received into inventory.</p>
            </div>

            <div className="overflow-x-auto border rounded-xl bg-white shadow-3xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Invoice #</th>
                    <th className="p-3.5">Ingredient</th>
                    <th className="p-3.5">Supplier</th>
                    <th className="p-3.5 text-right">Quantity</th>
                    <th className="p-3.5 text-right">Unit Price</th>
                    <th className="p-3.5 text-right">Total Cost</th>
                    <th className="p-3.5">Purchase Date</th>
                    <th className="p-3.5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-semibold text-slate-700">
                  {purchaseHistory.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center p-8 text-slate-400 italic">No stock purchases have been recorded yet.</td>
                    </tr>
                  ) : (
                    [...purchaseHistory]
                      .sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime())
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="p-3.5 text-slate-900 font-bold font-mono">{p.invoiceNumber || 'N/A'}</td>
                          <td className="p-3.5">{p.ingredientName}</td>
                          <td className="p-3.5 text-slate-600">{p.supplierName}</td>
                          <td className="p-3.5 text-right font-mono text-slate-900">{p.quantityPurchased}</td>
                          <td className="p-3.5 text-right font-mono text-slate-900">RM {p.purchasePrice.toFixed(2)}</td>
                          <td className="p-3.5 text-right font-mono text-teal-600">RM {(p.quantityPurchased * p.purchasePrice).toFixed(2)}</td>
                          <td className="p-3.5 text-slate-500 text-2xs">
                            {new Date(p.purchaseDate).toLocaleDateString()} {new Date(p.purchaseDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </td>
                          <td className="p-3.5 text-slate-400 font-medium text-2xs max-w-xs truncate" title={p.remarks}>{p.remarks || '-'}</td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
