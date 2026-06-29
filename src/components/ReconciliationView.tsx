import React, { useState } from 'react';
import {
  ClipboardCheck,
  History,
  Plus,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
  AlertOctagon,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Scale,
  Save,
  Undo2,
  FileText,
  User,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { InventoryItem, StockAudit, AuditedIngredient, BusinessProfile } from '../types';
import Markdown from 'react-markdown';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

interface ReconciliationViewProps {
  inventory: InventoryItem[];
  stockAudits: StockAudit[];
  profile: BusinessProfile;
  currentUserEmail: string;
  onSaveStockAudit: (audit: StockAudit, reconcileInventory: boolean) => Promise<void>;
}

export default function ReconciliationView({
  inventory,
  stockAudits,
  profile,
  currentUserEmail,
  onSaveStockAudit
}: ReconciliationViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'HISTORY' | 'NEW_AUDIT'>('HISTORY');
  
  // New Audit Workspace States
  const [auditNotes, setAuditNotes] = useState('');
  const [reconcileSystemStock, setReconcileSystemStock] = useState(true);
  
  // Map of itemId -> actualQuantity (string to allow blank typing)
  const [actualQuantities, setActualQuantities] = useState<Record<string, string>>({});
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  
  // Category filter for audit form
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // AI loading / response states for current session
  const [aiLoading, setAiLoading] = useState(false);
  const [currentAiAdvice, setCurrentAiAdvice] = useState<string | null>(null);
  
  // Expand/collapse for audit logs
  const [expandedAuditId, setExpandedAuditId] = useState<string | null>(null);

  // Get categories for filtering
  const categories = ['ALL', ...Array.from(new Set(inventory.map(item => item.category)))];

  // Initialize all actual values to expected on first load of New Audit
  const handleStartFullAudit = () => {
    const initialActuals: Record<string, string> = {};
    const initialNotes: Record<string, string> = {};
    inventory.forEach(item => {
      initialActuals[item.id] = item.quantity.toString();
      initialNotes[item.id] = '';
    });
    setActualQuantities(initialActuals);
    setItemNotes(initialNotes);
    setActiveSubTab('NEW_AUDIT');
    setCurrentAiAdvice(null);
  };

  const handleStartBlankAudit = () => {
    const initialActuals: Record<string, string> = {};
    const initialNotes: Record<string, string> = {};
    inventory.forEach(item => {
      initialActuals[item.id] = '';
      initialNotes[item.id] = '';
    });
    setActualQuantities(initialActuals);
    setItemNotes(initialNotes);
    setActiveSubTab('NEW_AUDIT');
    setCurrentAiAdvice(null);
  };

  // Helper: Variance status categorization
  const getVarianceStatus = (variancePercent: number): 'Normal' | 'Minor' | 'Warning' | 'Critical' => {
    const absVal = Math.abs(variancePercent);
    if (absVal <= 2) return 'Normal';
    if (absVal <= 5) return 'Minor';
    if (absVal <= 10) return 'Warning';
    return 'Critical';
  };

  // Calculate stats based on audits
  const latestAudit = stockAudits.length > 0 
    ? [...stockAudits].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
    : null;

  // Accuracy calculation helper
  const calculateAccuracy = (audit: StockAudit | null): number => {
    if (!audit || audit.items.length === 0) return 100;
    const totalExpected = audit.items.reduce((sum, item) => sum + Math.abs(item.expectedQuantity), 0);
    if (totalExpected === 0) return 100;
    const totalDifference = audit.items.reduce((sum, item) => sum + Math.abs(item.difference), 0);
    const accuracy = ((totalExpected - totalDifference) / totalExpected) * 100;
    return Math.max(0, Math.min(100, Math.round(accuracy)));
  };

  const accuracyScore = latestAudit ? calculateAccuracy(latestAudit) : 98;
  const itemsWithVarianceCount = latestAudit 
    ? latestAudit.items.filter(item => item.difference !== 0).length 
    : 0;
  const criticalItemsCount = latestAudit 
    ? latestAudit.items.filter(item => item.status === 'Critical').length 
    : 0;
  const latestVarianceValue = latestAudit ? latestAudit.totalVarianceValue : 0;

  // Process the submission
  const handleSubmitAudit = async () => {
    // Collect audited items
    const auditedIngredients: AuditedIngredient[] = [];
    let totalLossVal = 0;

    for (const item of inventory) {
      const actualStr = actualQuantities[item.id];
      if (actualStr === undefined || actualStr.trim() === '') continue; // Skip item if left completely blank

      const actualQty = parseFloat(actualStr);
      if (isNaN(actualQty)) continue;

      const expectedQty = item.quantity;
      const difference = actualQty - expectedQty;
      const variancePercent = expectedQty === 0 
        ? (actualQty === 0 ? 0 : 100) 
        : (difference / expectedQty) * 100;
      
      const status = getVarianceStatus(variancePercent);
      
      // Compute financial loss if negative
      if (difference < 0) {
        totalLossVal += Math.abs(difference) * item.unitCost;
      }

      auditedIngredients.push({
        itemId: item.id,
        itemName: item.name,
        unit: item.unit,
        expectedQuantity: expectedQty,
        actualQuantity: actualQty,
        difference,
        variancePercent,
        status,
        notes: itemNotes[item.id] || undefined
      });
    }

    if (auditedIngredients.length === 0) {
      alert("Please enter actual counts for at least one ingredient to complete the stock audit.");
      return;
    }

    const auditId = `AUD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newAudit: StockAudit = {
      id: auditId,
      date: new Date().toISOString(),
      user: currentUserEmail || 'staff@cafe.com',
      notes: auditNotes || 'Routine operations audit.',
      items: auditedIngredients,
      totalVarianceValue: -parseFloat(totalLossVal.toFixed(2)) // represent shortage as negative loss
    };

    setAiLoading(true);
    setCurrentAiAdvice(null);

    // Call server-side Gemini stock audit route for live recommendations
    try {
      const response = await fetch('/api/gemini-stock-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auditData: newAudit })
      });

      if (response.ok) {
        const data = await response.json();
        newAudit.aiRecommendation = data.text;
        setCurrentAiAdvice(data.text);
      } else {
        throw new Error("API call failed");
      }
    } catch (err) {
      console.error("Gemini advice retrieval failed, using standard offline advice logic:", err);
      // Generate standard local recommendations
      let localAdvice = `### 📋 Heuristic AI Portioning Recommendations for ${auditId}\n\n`;
      const criticalShortages = auditedIngredients.filter(i => i.status === 'Critical' && i.difference < 0);
      
      if (criticalShortages.length > 0) {
        localAdvice += `⚠️ **CRITICAL SHORTAGES NOTED**\n`;
        criticalShortages.forEach(item => {
          localAdvice += `- **${item.itemName}**: Physical stock was **${Math.abs(item.difference).toFixed(2)} ${item.unit}** below standard expectation (-${Math.abs(item.variancePercent).toFixed(1)}%).\n`;
        });
        localAdvice += `\n**Urgent Action Items:**\n`;
        localAdvice += `1. **Verify Serving Spoons/Cups**: Standardize Matcha powder scoops (4g per latte) using exact digital micro-scales.\n`;
        localAdvice += `2. **Enforce Daily Spot Checks**: Audit high-cost items (Ceremonial Matcha, Specialty Oat Milk) daily to isolate staff training gaps.\n`;
        localAdvice += `3. **Assess Deliveries**: Check the next incoming milk batch from suppliers to ensure crates are not pre-leaked.`;
      } else {
        localAdvice += `✅ **NORMAL OPERATIONS SUMMARY**\nAll ingredients audited are tracking within safety thresholds. No over-portioning triggers active. Maintain current portion guides.`;
      }
      newAudit.aiRecommendation = localAdvice;
      setCurrentAiAdvice(localAdvice);
    } finally {
      setAiLoading(false);
    }

    // Save to global state and Firestore
    await onSaveStockAudit(newAudit, reconcileSystemStock);

    // Reset workspace states
    setAuditNotes('');
    setActualQuantities({});
    setItemNotes({});
    setActiveSubTab('HISTORY');
    setExpandedAuditId(auditId); // expand the newly saved audit
  };

  // --- CHART DATA PREPARATION ---
  
  const accuracyTrendData = [...stockAudits]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(audit => ({
      name: new Date(audit.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      Accuracy: calculateAccuracy(audit)
    }));

  const ingredientVarianceMap: Record<string, { name: string; lossValue: number; difference: number }> = {};
  
  stockAudits.forEach(audit => {
    audit.items.forEach(item => {
      if (item.difference !== 0) {
        if (!ingredientVarianceMap[item.itemId]) {
          ingredientVarianceMap[item.itemId] = { name: item.itemName, lossValue: 0, difference: 0 };
        }
        ingredientVarianceMap[item.itemId].difference += Math.abs(item.difference);
        const invItem = inventory.find(i => i.id === item.itemId);
        const cost = invItem ? invItem.unitCost : 1.5;
        ingredientVarianceMap[item.itemId].lossValue += Math.abs(item.difference) * cost;
      }
    });
  });

  const hotspotsData = Object.values(ingredientVarianceMap)
    .sort((a, b) => b.lossValue - a.lossValue)
    .slice(0, 5)
    .map(h => ({
      name: h.name.length > 12 ? h.name.substring(0, 10) + '..' : h.name,
      'Loss Value (RM)': Math.round(h.lossValue * 100) / 100,
      'Qty Variance': Math.round(h.difference * 10) / 10
    }));

  return (
    <div className="flex-1 overflow-y-auto p-4 xl:p-6" id="reconciliation-view-root">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardCheck className="text-teal-600" size={26} />
            Inventory Reconciliation
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Reconcile automatically deducted recipe inventory with physical staff counts to uncoverportioning leakage, food wastage, and unrecorded shrinkage.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {activeSubTab === 'HISTORY' ? (
            <div className="flex gap-2">
              <button
                onClick={handleStartFullAudit}
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-black py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
              >
                <Plus size={15} />
                Full Stock Audit
              </button>
              <button
                onClick={handleStartBlankAudit}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-black py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
              >
                <Scale size={15} />
                Blank Spot Audit
              </button>
            </div>
          ) : (
            <button
              onClick={() => setActiveSubTab('HISTORY')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Undo2 size={15} />
              Back to History
            </button>
          )}
        </div>
      </div>

      {/* RECONCILIATION SUMMARY STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" id="reconciliation-stats">
        
        {/* Card 1: Accuracy */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-teal-50 text-teal-600">
            <CheckCircle size={22} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Inventory Accuracy</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{accuracyScore}%</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Based on latest physical audit</p>
          </div>
        </div>

        {/* Card 2: Variance Discrepancy Value */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className={`p-3 rounded-xl ${latestVarianceValue < 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
            {latestVarianceValue < 0 ? <TrendingDown size={22} /> : <TrendingUp size={22} />}
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Today's Audit Variance</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">
              {latestVarianceValue < 0 ? '-' : ''}{profile.currency} {Math.abs(latestVarianceValue).toFixed(2)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Estimated ingredient leakage cost</p>
          </div>
        </div>

        {/* Card 3: Items with discrepancy */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <AlertTriangle size={22} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Discrepant Ingredients</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{itemsWithVarianceCount} items</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Discrepancies found in last run</p>
          </div>
        </div>

        {/* Card 4: Critical Items */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-50 text-red-600">
            <AlertOctagon size={22} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Critical Variances</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{criticalItemsCount}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Items exceeding 10% variance limit</p>
          </div>
        </div>
      </div>

      {/* SUB-TAB CONTENTS */}
      {activeSubTab === 'HISTORY' ? (
        <div className="space-y-6">
          
          {/* VISUAL ANALYTICS PANEL */}
          {stockAudits.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="reconciliation-charts">
              
              {/* Chart 1: Accuracy Rate Trend */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Audit Accuracy Trend</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Physical reconciliation accuracy rating over time</p>
                  </div>
                  <span className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[9px] font-extrabold rounded-lg uppercase tracking-wider">
                    {"Target: >95%"}
                  </span>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={accuracyTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748B', fontWeight: 600 }} stroke="#E2E8F0" />
                      <YAxis domain={[70, 100]} tick={{ fontSize: 9, fill: '#64748B', fontWeight: 600 }} stroke="#E2E8F0" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '12px', color: '#F8FAFC', fontSize: '11px' }}
                        labelClassName="font-bold text-slate-400"
                      />
                      <Line type="monotone" dataKey="Accuracy" stroke="#0D9488" strokeWidth={3} activeDot={{ r: 6 }} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Top Ingredients with Largest Variance (Loss Hotspots) */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Ingredient Loss Hotspots</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Top ingredients by financial wastage cost (variance)</p>
                  </div>
                  <span className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[9px] font-extrabold rounded-lg uppercase tracking-wider">
                    Loss Value
                  </span>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hotspotsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748B', fontWeight: 600 }} stroke="#E2E8F0" />
                      <YAxis tick={{ fontSize: 9, fill: '#64748B', fontWeight: 600 }} stroke="#E2E8F0" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '12px', color: '#F8FAFC', fontSize: '11px' }}
                        labelClassName="font-bold text-slate-400"
                      />
                      <Bar dataKey="Loss Value (RM)" fill="#E11D48" radius={[4, 4, 0, 0]}>
                        {hotspotsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#E11D48' : index === 1 ? '#F43F5E' : '#FB7185'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* HISTORY SECTION */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <History size={16} className="text-slate-500" />
                Audit Log & Reconciliation Records
              </h3>
              <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {stockAudits.length} Audits Total
              </span>
            </div>

            {stockAudits.length === 0 ? (
              <div className="p-12 text-center">
                <ClipboardCheck size={40} className="text-slate-300 mx-auto mb-3" />
                <h4 className="font-bold text-slate-800 text-sm">No stock audits saved yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Reconcile your stock to check for portion over-pours and unrecorded wastage. Click "Full Stock Audit" above to begin.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {stockAudits.map((audit) => {
                  const isExpanded = expandedAuditId === audit.id;
                  const auditDate = new Date(audit.date);
                  const accuracy = calculateAccuracy(audit);
                  const critCount = audit.items.filter(i => i.status === 'Critical').length;
                  const warnCount = audit.items.filter(i => i.status === 'Warning').length;

                  return (
                    <div key={audit.id} className="transition-all hover:bg-slate-50/50">
                      
                      {/* MAIN HEADER OF COLLAPSIBLE AUDIT */}
                      <div
                        onClick={() => setExpandedAuditId(isExpanded ? null : audit.id)}
                        className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2.5 rounded-xl shrink-0 ${accuracy >= 95 ? 'bg-emerald-50 text-emerald-600' : accuracy >= 90 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                            <Scale size={18} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-black text-xs text-slate-900">{audit.id}</span>
                              <span className="text-slate-400 text-xs">•</span>
                              <span className="text-slate-500 text-xs flex items-center gap-1">
                                <Calendar size={12} />
                                {auditDate.toLocaleString()}
                              </span>
                            </div>
                            <p className="text-slate-600 text-xs mt-1 truncate max-w-[280px] md:max-w-[400px]">
                              {audit.notes || 'Routine stock check.'}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className="text-slate-500 text-[10px] flex items-center gap-1 font-semibold">
                                <User size={10} />
                                {audit.user}
                              </span>
                              {critCount > 0 && (
                                <span className="bg-red-50 text-red-600 text-[9px] font-bold px-1.5 py-0.2 rounded">
                                  {critCount} Critical
                                </span>
                              )}
                              {warnCount > 0 && (
                                <span className="bg-amber-50 text-amber-600 text-[9px] font-bold px-1.5 py-0.2 rounded">
                                  {warnCount} Warning
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* ACCURACY & EXPAND CONTROL */}
                        <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-0 border-slate-100 pt-3 md:pt-0">
                          <div className="text-left md:text-right">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Accuracy Score</p>
                            <h4 className={`text-lg font-black ${accuracy >= 95 ? 'text-teal-600' : accuracy >= 90 ? 'text-amber-500' : 'text-rose-500'}`}>
                              {accuracy}%
                            </h4>
                          </div>

                          <div className="text-left md:text-right shrink-0">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Variance Loss</p>
                            <h4 className="text-sm font-extrabold text-rose-600">
                              -{profile.currency} {Math.abs(audit.totalVarianceValue).toFixed(2)}
                            </h4>
                          </div>

                          <div className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600">
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                        </div>
                      </div>

                      {/* DETAILED EXPANDED DATA */}
                      {isExpanded && (
                        <div className="bg-slate-50/60 p-4 md:p-6 border-t border-slate-100 space-y-5">
                          
                          {/* INGREDIENTS TABLE */}
                          <div>
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2">Audited Ingredients details</h4>
                            <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
                              <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-100/60 text-slate-700 text-[10px] uppercase font-bold border-b border-slate-200/80">
                                  <tr>
                                    <th className="py-2.5 px-3">Ingredient</th>
                                    <th className="py-2.5 px-3 text-right">Expected (System)</th>
                                    <th className="py-2.5 px-3 text-right">Actual Counted</th>
                                    <th className="py-2.5 px-3 text-right">Difference</th>
                                    <th className="py-2.5 px-3 text-right">Variance %</th>
                                    <th className="py-2.5 px-3 text-center">Status</th>
                                    <th className="py-2.5 px-3">Staff Notes</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {audit.items.map((item, idx) => {
                                    const diffColor = item.difference < 0 ? 'text-rose-600' : item.difference > 0 ? 'text-emerald-600' : 'text-slate-400';
                                    const statusBadgeColor = 
                                      item.status === 'Critical' ? 'bg-red-50 text-red-700 border-red-200/60' :
                                      item.status === 'Warning' ? 'bg-amber-50 text-amber-700 border-amber-200/60' :
                                      item.status === 'Minor' ? 'bg-blue-50 text-blue-700 border-blue-200/60' :
                                      'bg-emerald-50 text-emerald-700 border-emerald-200/60';

                                    return (
                                      <tr key={idx} className="hover:bg-slate-50/60">
                                        <td className="py-2.5 px-3 font-bold text-slate-900">{item.itemName}</td>
                                        <td className="py-2.5 px-3 text-right font-medium">{item.expectedQuantity.toFixed(2)} {item.unit}</td>
                                        <td className="py-2.5 px-3 text-right font-semibold text-slate-800">{item.actualQuantity.toFixed(2)} {item.unit}</td>
                                        <td className={`py-2.5 px-3 text-right font-extrabold ${diffColor}`}>
                                          {item.difference > 0 ? '+' : ''}{item.difference.toFixed(2)} {item.unit}
                                        </td>
                                        <td className={`py-2.5 px-3 text-right font-extrabold ${diffColor}`}>
                                          {item.difference > 0 ? '+' : ''}{item.variancePercent.toFixed(1)}%
                                        </td>
                                        <td className="py-2.5 px-3 text-center">
                                          <span className={`inline-block text-[9px] font-black border uppercase px-2 py-0.2 rounded-full ${statusBadgeColor}`}>
                                            {item.status}
                                          </span>
                                        </td>
                                        <td className="py-2.5 px-3 text-slate-500 italic max-w-[200px] truncate" title={item.notes}>
                                          {item.notes || '-'}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* GEMINI AI RECOMMENDATIONS FOR THIS AUDIT */}
                          {audit.aiRecommendation && (
                            <div className="bg-gradient-to-br from-teal-50/50 via-teal-50/20 to-white p-4 rounded-xl border border-teal-200/40">
                              <h4 className="text-xs font-black text-teal-800 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                                <Sparkles size={14} className="text-teal-600 animate-pulse" />
                                Operations Assessment & Action Plan (Gemini AI)
                              </h4>
                              <div className="prose prose-sm max-w-none text-slate-700 text-xs leading-relaxed space-y-1 markdown-body">
                                <Markdown>{audit.aiRecommendation}</Markdown>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* WORKSPACE FOR A NEW AUDIT */
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-xs p-5 md:p-6">
            
            {/* WORKSPACE HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="font-extrabold text-sm text-slate-800">New Physical Stock Counting Sheet</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Input the physical inventory measured on scale below. Items left blank will not be modified.</p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-slate-400 text-xs font-bold">Category:</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-50 text-slate-800 text-xs font-bold border border-slate-200 px-3 py-1.5 rounded-xl outline-hidden focus:border-teal-500"
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* LIST OF INGREDIENTS TO AUDIT */}
            <div className="overflow-x-auto rounded-xl border border-slate-200/80 mb-6">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100/60 text-slate-700 text-[10px] uppercase font-bold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-4">Ingredient Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Expected (System)</th>
                    <th className="py-3 px-4 text-center">Actual Physical Count</th>
                    <th className="py-3 px-4 text-right">Discrepancy Variance</th>
                    <th className="py-3 px-4 text-center">Loss Category</th>
                    <th className="py-3 px-4">Verification Notes / Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inventory
                    .filter(item => selectedCategory === 'ALL' || item.category === selectedCategory)
                    .map((item) => {
                      const actualVal = actualQuantities[item.id] || '';
                      const isFilled = actualVal !== '';
                      const actualQty = parseFloat(actualVal);
                      
                      let difference = 0;
                      let variancePercent = 0;
                      let status: 'Normal' | 'Minor' | 'Warning' | 'Critical' = 'Normal';

                      if (isFilled && !isNaN(actualQty)) {
                        difference = actualQty - item.quantity;
                        variancePercent = item.quantity === 0 
                          ? (actualQty === 0 ? 0 : 100) 
                          : (difference / item.quantity) * 100;
                        status = getVarianceStatus(variancePercent);
                      }

                      const diffColor = difference < 0 ? 'text-rose-600' : difference > 0 ? 'text-emerald-600' : 'text-slate-400';
                      const statusBadgeColor = 
                        status === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' :
                        status === 'Warning' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        status === 'Minor' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-emerald-50 text-emerald-700 border-emerald-200';

                      return (
                        <tr key={item.id} className={`hover:bg-slate-50/50 ${isFilled ? 'bg-slate-50/20' : ''}`}>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-bold text-slate-900">{item.name}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">Min level: {item.minStockLevel} {item.unit}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            {item.quantity.toFixed(2)} {item.unit}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <input
                                type="number"
                                placeholder={item.quantity.toFixed(2)}
                                value={actualVal}
                                onChange={(e) => {
                                  setActualQuantities(prev => ({
                                    ...prev,
                                    [item.id]: e.target.value
                                  }));
                                }}
                                className="w-24 bg-white text-slate-800 text-right text-xs font-bold border border-slate-200 rounded-lg p-1.5 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-hidden"
                                step="0.01"
                                min="0"
                              />
                              <span className="text-slate-400 text-[10px] font-semibold w-8 text-left pl-1">{item.unit}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isFilled && !isNaN(actualQty) ? (
                              <div>
                                <p className={`font-extrabold text-xs ${diffColor}`}>
                                  {difference > 0 ? '+' : ''}{difference.toFixed(2)} {item.unit}
                                </p>
                                <p className={`text-[10px] font-bold ${diffColor}`}>
                                  {difference > 0 ? '+' : ''}{variancePercent.toFixed(1)}%
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-300 italic text-[11px]">Pending count</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isFilled && !isNaN(actualQty) ? (
                              <span className={`inline-block text-[9px] font-black border uppercase px-2 py-0.2 rounded-full ${statusBadgeColor}`}>
                                {status}
                              </span>
                            ) : (
                              <span className="text-slate-300 italic text-[11px]">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              placeholder="e.g., milk spillage"
                              value={itemNotes[item.id] || ''}
                              onChange={(e) => {
                                setItemNotes(prev => ({
                                  ...prev,
                                  [item.id]: e.target.value
                                }));
                              }}
                              className="w-full bg-slate-50/50 text-slate-700 text-xs border border-slate-200 rounded-lg p-1.5 focus:border-teal-500 focus:bg-white outline-hidden"
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* AUDIT META INFORMATION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-5">
              
              {/* Note / Comments */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">General Audit Notes / Comments</label>
                <textarea
                  placeholder="e.g. Weekly stock taking. Checked milk cartons and syrup levels."
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  className="w-full bg-slate-50 text-slate-800 text-xs border border-slate-200 rounded-xl p-3 h-20 outline-hidden focus:border-teal-500 focus:bg-white resize-none"
                />
              </div>

              {/* RECONCILE OPTIONS */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5 mb-1">
                    <Scale size={14} className="text-teal-600" />
                    Automatic Ledger Reconciliation
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Check this option to adjust your active expected inventory to match the counted physical stock. This will automatically log necessary waste or restock transaction logs.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 mt-3 pt-3 border-t border-slate-200/60">
                  <input
                    type="checkbox"
                    id="reconcile-stock-chk"
                    checked={reconcileSystemStock}
                    onChange={(e) => setReconcileSystemStock(e.target.checked)}
                    className="w-4 h-4 text-teal-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-teal-500"
                  />
                  <label htmlFor="reconcile-stock-chk" className="text-xs font-black text-slate-700 select-none cursor-pointer">
                    Adjust active system stock to match actual counts
                  </label>
                </div>
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-5 mt-6">
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <AlertCircle size={14} className="text-teal-600" />
                <span>Audited as operator: <strong>{currentUserEmail}</strong></span>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setActiveSubTab('HISTORY')}
                  className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 px-5 rounded-xl cursor-pointer transition-all"
                >
                  Discard Sheets
                </button>
                <button
                  onClick={handleSubmitAudit}
                  disabled={aiLoading}
                  className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-xs font-black py-2.5 px-5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin text-white" />
                      Gemini Assessor Working...
                    </>
                  ) : (
                    <>
                      <Save size={15} />
                      Submit & Run AI Audit
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
