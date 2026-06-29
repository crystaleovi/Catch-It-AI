import React, { useState, useEffect } from 'react';
import {
  AlertOctagon,
  ShieldCheck,
  TrendingUp,
  Package,
  PlusCircle,
  Clock,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Users,
  Utensils,
  Zap,
  Activity,
  History,
  CheckCircle,
  Briefcase,
  Bell,
  SlidersHorizontal,
  ChevronRight,
  TrendingDown,
  Info
} from 'lucide-react';
import { Alert, InventoryItem, Recipe, Supplier, SaaSNotification, InventoryTransaction, SalesTransaction, BusinessProfile, StockAudit } from '../types';
import { calculateBusinessMetrics } from '../utils/businessCalculations';

interface DashboardViewProps {
  alerts: Alert[];
  inventory: InventoryItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  transactions: InventoryTransaction[];
  salesTransactions: SalesTransaction[];
  stockAudits: StockAudit[];
  onNavigate: (tab: string) => void;
  onQuickAddStock: () => void;
  onQuickAddRecipe: () => void;
  onQuickAddSupplier: () => void;
  onExplainMetric?: (metricName: string) => void;
  notifications: SaaSNotification[];
  subscriptionPlan: 'Starter' | 'Pro' | 'Premium';
  profile?: BusinessProfile;
}

export default function DashboardView({
  alerts,
  inventory,
  recipes,
  suppliers,
  transactions,
  salesTransactions,
  stockAudits,
  onNavigate,
  onQuickAddStock,
  onQuickAddRecipe,
  onQuickAddSupplier,
  onExplainMetric,
  notifications,
  subscriptionPlan,
  profile
}: DashboardViewProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Add a natural premium loading state for the executive dashboard
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // Calculate dynamic metrics using single source of truth calculations service
  const metrics = calculateBusinessMetrics(inventory, recipes, suppliers, alerts, transactions, subscriptionPlan, salesTransactions, stockAudits);
  const {
    lowStockCount,
    outOfStockCount,
    totalStockValue,
    avgRecipeConsistency,
    businessHealthScoreValue,
    estimatedMonthlyLeakageValue,
    potentialMonthlySavingsValue,
    currentPlanCost,
    roiFormatted,
    predictiveAlertCount,
    topConcern,
    currentFoodCostPercent,
    matchaOverpourPercent,
    matchaSupplierPriceHike,
    milkDaysToRunOut
  } = metrics;

  // Compute Sales Insights dynamically from actual sales transactions
  const salesPerformance = (() => {
    const itemStats: {
      [id: string]: {
        name: string;
        soldQty: number;
        revenue: number;
        cost: number;
      }
    } = {};

    salesTransactions.forEach(tx => {
      tx.items.forEach(item => {
        if (!itemStats[item.recipeId]) {
          itemStats[item.recipeId] = {
            name: item.recipeName,
            soldQty: 0,
            revenue: 0,
            cost: 0
          };
        }
        itemStats[item.recipeId].soldQty += item.quantity;
        itemStats[item.recipeId].revenue += item.sellingPrice * item.quantity;
        itemStats[item.recipeId].cost += item.costPerServing * item.quantity;
      });
    });

    const statsArray = Object.keys(itemStats).map(id => {
      const stats = itemStats[id];
      const profit = stats.revenue - stats.cost;
      const marginPercent = stats.revenue > 0 ? (profit / stats.revenue) * 100 : 0;
      return {
        id,
        name: stats.name,
        soldQty: stats.soldQty,
        revenue: stats.revenue,
        cost: stats.cost,
        profit,
        marginPercent
      };
    });

    // Top Selling Item (by quantity sold)
    const topSelling = statsArray.length > 0 
      ? [...statsArray].sort((a, b) => b.soldQty - a.soldQty)[0] 
      : { name: 'Signature Matcha Latte', soldQty: 19 };

    // Highest Profit Item (by total profit value)
    const highestProfit = statsArray.length > 0 
      ? [...statsArray].sort((a, b) => b.profit - a.profit)[0] 
      : { name: 'Signature Matcha Latte', profit: 206.15 };

    // Lowest Margin Item (by profit margin percentage)
    const lowestMargin = statsArray.length > 0 
      ? [...statsArray].sort((a, b) => a.marginPercent - b.marginPercent)[0] 
      : { name: 'Matcha Soft Serve', marginPercent: 85.0 };

    // Today's Transactions Count
    const todayStr = new Date().toDateString();
    const todayTransactions = salesTransactions.filter(tx => {
      return new Date(tx.date).toDateString() === todayStr;
    });

    return {
      topSelling,
      highestProfit,
      lowestMargin,
      todayTransactionsCount: todayTransactions.length,
      todayRevenue: todayTransactions.reduce((sum, tx) => sum + tx.revenue, 0),
      todayTransactions
    };
  })();

  const milkItem = inventory.find(i => i.name.toLowerCase().includes('milk') || i.id === 'i3');
  const milkQuantity = milkItem ? milkItem.quantity : 15;
  const milkMinLevel = milkItem ? milkItem.minStockLevel : 40;
  const milkUnit = milkItem ? milkItem.unit : 'Litres';

  const openAlerts = alerts.filter(a => a.status !== 'Resolved');
  const criticalAlerts = openAlerts.filter(a => a.status !== 'Resolved' && a.severity === 'Critical');
  const warningAlerts = openAlerts.filter(a => a.status !== 'Resolved' && a.severity === 'Warning');

  // Fallback / Data validation check as per Requirement 5
  const hasSufficientData = inventory.length > 0 && recipes.length > 0;

  // Keep original overallHealthScore for subcomponents or legacy references if any
  const overallHealthScore = businessHealthScoreValue;

  const renderMetric = (title: string, value: string, textClass: string, idSuffix: string) => {
    const isTopConcern = title === "Top Concern";
    return (
      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex flex-col justify-between" id={`kpi-card-${idSuffix}`}>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{title}</span>
          {hasSufficientData ? (
            isTopConcern ? (
              <div className="mt-1 flex flex-col gap-1 text-left min-h-[50px] justify-center">
                {value.split('\n').map((line, idx) => (
                  <span 
                    key={idx} 
                    className={idx === 0 
                      ? "text-[11.5px] font-extrabold text-amber-400 leading-tight block" 
                      : "text-[10px] font-semibold text-slate-400 leading-snug block mt-0.5 border-t border-slate-800/40 pt-1"
                    }
                  >
                    {line}
                  </span>
                ))}
              </div>
            ) : (
              <span className={`text-xl font-black mt-1 block ${textClass}`}>{value}</span>
            )
          ) : (
            <span className="text-[9px] text-rose-400 font-medium leading-tight block mt-1.5 px-1 py-1 bg-rose-950/20 border border-rose-900/45 rounded">
              Insufficient data available to calculate this metric.
            </span>
          )}
        </div>
        <button
          onClick={() => onExplainMetric?.(title)}
          className="mt-2.5 px-2 py-0.5 bg-slate-850 hover:bg-slate-800 text-teal-300 hover:text-teal-200 font-extrabold text-[9px] tracking-wider rounded border border-slate-800/80 flex items-center gap-1 mx-auto cursor-pointer select-none transition-colors"
          id={`btn-explain-${idSuffix}`}
        >
          <span>ⓘ Explain</span>
        </button>
      </div>
    );
  };

  // Dynamic Inventory Accuracy from latest stock audit
  const sortedAudits = [...(stockAudits || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const latestAudit = sortedAudits[0];
  const previousAudit = sortedAudits[1];

  const calculateAuditAccuracy = (audit: any): number => {
    if (!audit || audit.items.length === 0) return 100;
    const totalExpected = audit.items.reduce((sum: number, item: any) => sum + Math.abs(item.expectedQuantity), 0);
    if (totalExpected === 0) return 100;
    const totalDifference = audit.items.reduce((sum: number, item: any) => sum + Math.abs(item.difference), 0);
    const accuracy = ((totalExpected - totalDifference) / totalExpected) * 100;
    return Math.max(0, Math.min(100, Math.round(accuracy)));
  };

  const latestAccuracy = latestAudit ? calculateAuditAccuracy(latestAudit) : 98;
  const previousAccuracy = previousAudit ? calculateAuditAccuracy(previousAudit) : 95;
  const accuracyDiff = latestAccuracy - previousAccuracy;

  // Detailed Metrics Breakdown with realistic explanations
  const healthMetrics = [
    {
      title: "Stock Levels",
      score: lowStockCount > 3 ? 78 : lowStockCount > 0 ? 88 : 96,
      desc: lowStockCount > 0 
        ? `${lowStockCount} ingredients are running low on the shelves.` 
        : "All primary ingredients are well stocked with no shortages.",
      status: lowStockCount > 0 ? "Warning" : "Secure"
    },
    {
      title: "Recipe Consistency Check",
      score: recipes.some(r => r.consistencyScore < 85) ? 82 : 92,
      desc: recipes.some(r => r.consistencyScore < 85)
        ? "Staff used more ingredients than the recipe requires on recent shifts."
        : "Excellent work! Barista spoonfuls and cup portions are highly consistent.",
      status: recipes.some(r => r.consistencyScore < 85) ? "Needs Check" : "Consistent"
    },
    {
      title: "Inventory Accuracy",
      score: latestAccuracy,
      desc: latestAudit
        ? `Based on physical audit ${latestAudit.id} completed on ${new Date(latestAudit.date).toLocaleDateString()}.`
        : "No active discrepancy recorded. Complete a physical stock audit to verify expected levels.",
      status: latestAudit 
        ? (accuracyDiff >= 0 ? `+${accuracyDiff}% vs last` : `${accuracyDiff}% vs last`)
        : "No audits yet"
    },
    {
      title: "Food Cost Status",
      score: 81,
      desc: `Your ingredient costs are at ${currentFoodCostPercent.toFixed(1)}% (Your target goal is 30%).`,
      status: "Exceeded Target"
    },
    {
      title: "Active Cost Alerts",
      score: criticalAlerts.length > 1 ? 75 : criticalAlerts.length === 1 ? 88 : 98,
      desc: criticalAlerts.length > 0
        ? `You have ${criticalAlerts.length} active cost leak alerts to review today.`
        : "All clear! No current cost or portion alerts detected.",
      status: criticalAlerts.length > 0 ? "Alerts Active" : "All Good"
    }
  ];

  if (isLoading) {
    const cafeName = profile?.name || 'Matcha-Kita';
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center space-y-4" id="dashboard-loading-state">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-teal-600 animate-spin"></div>
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-teal-600 animate-pulse" size={14} />
        </div>
        <div className="text-center">
          <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">Syncing {cafeName} Operations</h3>
          <p className="text-[11px] text-slate-450 mt-1">Reviewing recipe portions, ingredient values, and supplier price logs...</p>
        </div>
      </div>
    );
  }

  const cafeName = profile?.name || 'Matcha-Kita';
  const cafeType = profile?.type || 'Café';
  const cafeAddress = profile?.address || '18 Jalan Dato Bandar Tunggal, Seremban, Negeri Sembilan';
  const managerName = profile?.managerName || 'Najwa Mohd Amin';
  const roleName = profile?.tagline || 'Operations Manager';
  
  // Calculate dynamic initials for standard F&B name
  const initials = cafeName
    .split(/[\s-]+/)
    .map(word => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'MK';

  return (
    <div className="space-y-6" id="dashboard-view">
      
      {/* 1. HERO SECTION & WELCOME LANDING */}
      <div className="relative overflow-hidden bg-[#0F172A] border border-slate-800 p-6 rounded-2xl shadow-xl text-white">
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-teal-500/10 blur-xl"></div>
        <div className="absolute left-1/3 bottom-0 -mb-16 w-80 h-80 rounded-full bg-teal-600/5 blur-2xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-teal-850 border-2 border-teal-500/30 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              <span className="text-xl font-black text-teal-300">{initials}</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black tracking-tight font-sans">{cafeName}</h1>
                <span className="px-2 py-0.5 bg-teal-950 border border-teal-600/50 text-[10px] font-black tracking-widest uppercase rounded text-teal-300">{cafeType}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">{cafeAddress}</p>
              
              <h2 className="text-base font-extrabold text-teal-200 mt-2">
                Welcome Back, {managerName} • {roleName}
              </h2>
            </div>
          </div>

          {/* Elegant SaaS Subscription overview widget inside Hero card */}
          <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between text-xs font-semibold gap-5 shadow-inner min-w-[280px]">
            <div className="space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-black block">Active Subscription</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-white">{subscriptionPlan} Plan</span>
                <span className="px-1.5 py-0.2 bg-teal-950/60 text-teal-400 text-[8px] font-black uppercase rounded border border-teal-800/50">
                  Active
                </span>
              </div>
              <span className="text-[9.5px] text-slate-400 block font-mono">Renewal: July 12, 2026</span>
            </div>
            {subscriptionPlan !== 'Premium' ? (
              <button
                onClick={() => onNavigate('settings')}
                className="px-3.5 py-2 bg-[#0D9488] hover:bg-teal-700 text-white font-black text-[9.5px] rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer uppercase tracking-wider select-none"
              >
                <span>Upgrade</span>
                <ArrowRight size={10} />
              </button>
            ) : (
              <div className="text-amber-400 font-black text-[9px] flex items-center gap-1 bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-900/50 uppercase tracking-widest">
                <Sparkles size={11} className="text-amber-400 animate-pulse" />
                <span>Premium VIP</span>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Executive Overview Bento board - Standardized 5 Metrics Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 mt-6 pt-6 border-t border-slate-800/60 text-center">
          {renderMetric("Business Health Score", `${overallHealthScore}/100`, "text-emerald-400", "health-score")}
          {renderMetric("Active Alerts", `${openAlerts.length} Active`, "text-rose-400", "active-alerts")}
          {renderMetric("Estimated Monthly Leakage", `RM ${estimatedMonthlyLeakageValue}`, "text-red-400", "monthly-leakage")}
          {renderMetric("Potential Monthly Savings", `RM ${potentialMonthlySavingsValue}`, "text-emerald-400", "potential-savings")}
          {renderMetric("Top Concern", topConcern, "text-amber-400", "top-concern")}
        </div>
      </div>

      {/* 2. TODAY'S KEY INSIGHT */}
      <div id="today-key-insight" className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4.5 shadow-2xs">
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center flex-shrink-0 border border-amber-200/60 shadow-3xs">
            <Sparkles size={18} className="text-amber-600 animate-pulse" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider flex items-center gap-1">
              ⭐ Today's Key Insight
            </span>
            <h3 className="text-sm font-black text-slate-900 tracking-tight leading-snug">
              Food cost is currently at {currentFoodCostPercent.toFixed(1)}% due to milk wastage and matcha supplier price changes.
            </h3>
            <p className="text-[11.5px] text-slate-650 leading-relaxed font-semibold">
              Signature Matcha Latte recipes are using more matcha powder than expected (<strong className="text-slate-900 font-extrabold">+{matchaOverpourPercent}% over target</strong>). Whole milk stock is low at <strong className="text-slate-900 font-extrabold">{milkQuantity} {milkUnit}</strong> (safe standard is {milkMinLevel} {milkUnit}). You can protect <strong className="text-teal-700 font-extrabold">RM {potentialMonthlySavingsValue}</strong> of monthly losses by helping staff measure ingredients accurately and reviewing supplier pricing.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('ai-assistant')}
          className="px-4.5 py-2.5 bg-amber-600 hover:bg-amber-705 active:scale-98 text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer whitespace-nowrap shadow-xs hover:shadow-sm"
        >
          Consult Advisor &rarr;
        </button>
      </div>

      {/* 3. BUSINESS HEALTH SCORE DEEP DIVE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-teal-605">Performance Matrix</span>
            <h3 className="text-base font-black text-slate-900 tracking-tight mt-0.5">{cafeName} Business Health Score</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Overall Rating:</span>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-black">
              {overallHealthScore >= 85 ? 'Grade A • Stable' : 'Grade B • Needs Oversight'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-slate-900 text-white rounded-2xl p-5 flex flex-col justify-between space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] uppercase font-black tracking-widest text-[#0D9488]">Active Score</span>
                <h2 className="text-4xl font-extrabold text-slate-100 font-sans tracking-tight mt-1.5">
                  {hasSufficientData ? `${overallHealthScore}%` : "N/A"}
                </h2>
              </div>
              <button
                onClick={() => onExplainMetric?.('Business Health Score')}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-teal-300 font-extrabold text-[9px] rounded border border-slate-700 cursor-pointer select-none transition-colors"
              >
                <span>ⓘ Explain</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              {hasSufficientData 
                ? "Based on raw usage logs, wholesale price creep parameters, and outstanding high-severity leaks checked today."
                : "Insufficient data available to calculate this metric."}
            </p>
          </div>

          <div className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {healthMetrics.slice(0, 5).map((metric, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-slate-800">{metric.title}</span>
                    <span className={`text-[9px] uppercase font-serif px-1.5 py-0.2 rounded font-black ${
                      metric.score >= 90 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
                    }`}>
                      {metric.score}/100
                    </span>
                  </div>
                  <p className="text-[10.5px] text-slate-550 mt-2 leading-relaxed font-semibold">
                    {metric.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 mt-2 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                  <span>Status Indicator</span>
                  <span className={metric.score >= 90 ? 'text-teal-605' : 'text-amber-600'}>{metric.status}</span>
                </div>
              </div>
            ))}
          </div>

          {/* New Row: Sales Analytics & Margin Insights */}
          <div className="col-span-1 md:col-span-5 border-t border-slate-100 pt-4 mt-2">
            <div className="flex items-center gap-1.5 mb-3.5">
              <span className="text-[9px] uppercase font-black tracking-widest text-teal-600 bg-teal-50 px-2 py-0.5 rounded">Sales Engine</span>
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-400">POS Performance & Profit Margin Audit</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* 1. Top Selling */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col justify-between hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-slate-800">Top Selling Menu Item</span>
                    <span className="text-[9px] uppercase px-2 py-0.5 bg-teal-50 text-teal-700 rounded font-black">
                      #{salesPerformance.topSelling.soldQty} Sold
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-555 mt-2 leading-relaxed font-semibold">
                    <span className="text-slate-900 font-extrabold">{salesPerformance.topSelling.name}</span> leads terminal ticket volume, pushing inventory turnover rates.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-150 mt-3.5 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                  <span>Sales Volume Leader</span>
                  <span className="text-teal-605 font-extrabold">Active</span>
                </div>
              </div>

              {/* 2. Highest Profit Contributor */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col justify-between hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-slate-800">High Yield Contributor</span>
                    <span className="text-[9px] px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded font-black font-mono">
                      +RM {salesPerformance.highestProfit.profit.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-555 mt-2 leading-relaxed font-semibold">
                    <span className="text-slate-900 font-extrabold">{salesPerformance.highestProfit.name}</span> generates our largest absolute profit dollar yield today.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-150 mt-3.5 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                  <span>Gross Profit Max</span>
                  <span className="text-emerald-600 font-extrabold">Healthy</span>
                </div>
              </div>

              {/* 3. Lowest Margin Warning */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col justify-between hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-rose-700 flex items-center gap-1">
                      <span>Lowest Margin</span>
                    </span>
                    <span className="text-[9px] px-2 py-0.5 bg-rose-50 text-rose-600 rounded font-black font-mono">
                      {salesPerformance.lowestMargin.marginPercent.toFixed(1)}% Margin
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-555 mt-2 leading-relaxed font-semibold">
                    At-risk menu pricing or heavy portioning detected on <span className="text-slate-900 font-extrabold">{salesPerformance.lowestMargin.name}</span>.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-150 mt-3.5 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                  <span>Pricing Audit Alert</span>
                  <span className="text-rose-600 font-extrabold">Needs Review</span>
                </div>
              </div>

              {/* 4. Today's Transactions Summary */}
              <div className="p-4 bg-slate-100/50 border border-slate-200 rounded-xl flex flex-col justify-between hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-slate-800">Shift Cashier Summary</span>
                    <span className="text-[9px] uppercase px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-black">
                      {salesPerformance.todayTransactionsCount} Orders
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-555 mt-2 leading-relaxed font-semibold">
                    POS terminal recorded a total batch turnover of <span className="text-slate-900 font-extrabold font-mono">RM {salesPerformance.todayRevenue.toFixed(2)}</span>.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-150 mt-3.5 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                  <span>Shift Cashflow</span>
                  <span className="text-blue-605 font-extrabold">POS Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. CRITICAL ACTIVE ALERTS SECTION */}
      <div id="dashboard-critical-alerts-board" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <AlertOctagon size={16} className="text-rose-500" />
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
              Critical Operational Alerts ({openAlerts.length})
            </h3>
          </div>
          <button
            onClick={() => onNavigate('alerts')}
            className="text-teal-600 hover:text-teal-750 text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            Review Alerts Console &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {openAlerts.slice(0, 2).map((alert) => (
            <div
              key={alert.id}
              onClick={() => onNavigate('alerts')}
              className="p-4 bg-rose-50/30 border border-rose-100 rounded-xl hover:border-rose-200 hover:bg-rose-50/50 transition-all cursor-pointer space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[9px] font-black rounded uppercase tracking-wider">
                  {alert.severity} Alarm
                </span>
                <span className="text-[10px] text-slate-450 font-mono font-medium">{alert.date}</span>
              </div>

              <div>
                <h4 className="text-sm font-extrabold text-slate-900">{alert.title}</h4>
                <p className="text-xs text-slate-600 mt-1 font-semibold leading-relaxed">
                  {alert.description}
                </p>
              </div>

              <div className="p-3 bg-white/70 border border-rose-100 rounded-lg space-y-1 text-[11px] leading-relaxed">
                <p className="font-semibold text-slate-700">
                  <strong className="text-slate-900 font-extrabold">Probable Cause:</strong> {alert.rootCause || "Late-shift portioning differences on drink stations."}
                </p>
                <p className="font-semibold text-teal-800">
                  <strong className="text-slate-900 font-extrabold">Recommended Action:</strong> Put level measuring procedures in physical display at tea counters and retrain secondary barista teams.
                </p>
              </div>
            </div>
          ))}

          {openAlerts.length === 0 && (
            <div className="md:col-span-2 text-center py-12 px-4 space-y-3">
              <div className="w-12 h-12 bg-emerald-50 rounded-full text-emerald-600 flex items-center justify-center border border-emerald-100 mx-auto">
                <CheckCircle size={20} />
              </div>
              <h4 className="font-extrabold text-slate-800 text-sm">No Active Alerts</h4>
              <p className="text-xs text-slate-450 max-w-sm mx-auto">
                Great job. No operational issues currently require attention.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 5. OPERATIONAL KPIs & TREND ANALYSIS (SVGs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="dashboard-middle-section">
        
        {/* Left column - SVGs and statistics (Span 8) */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                <Activity size={14} className="text-teal-650" /> Business Operations Trend Analysis
              </h3>
              <span className="text-2xs text-slate-400 font-mono font-medium">Seremban Outlet • Past 4 Weeks</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Chart 1: Food cost SERVINGS */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span className="text-slate-700 font-extrabold">Food Cost Efficiency Ratio</span>
                  <span className="text-teal-605 font-black">31.4% Weighted Average</span>
                </div>
                <div className="h-32 bg-slate-50 border border-slate-150 rounded-xl p-3 flex flex-col justify-between">
                  {/* Premium customized SVG chart */}
                  <svg className="w-full h-16" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGradient-1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0d9488" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path d="M 0,32 L 25,27 L 50,30 L 75,18 L 100,12" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M 0,32 L 25,27 L 50,30 L 75,18 L 100,12 L 100,40 L 0,40 Z" fill="url(#chartGradient-1)" />
                    <circle cx="0" cy="32" r="1.5" fill="#0d9488" />
                    <circle cx="25" cy="27" r="1.5" fill="#0d9488" />
                    <circle cx="50" cy="30" r="1.5" fill="#0d9488" />
                    <circle cx="75" cy="18" r="1.5" fill="#0d9488" />
                    <circle cx="100" cy="12" r="2.5" fill="#0D9488" />
                  </svg>
                  <div className="flex justify-between text-[8px] font-mono text-slate-450 font-bold border-t border-slate-100 pt-1">
                    <span>Week 1: {currentFoodCostPercent.toFixed(1)}%</span>
                    <span>Week 2: 33.4%</span>
                    <span>Week 3: 31.4%</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-550 leading-relaxed font-semibold italic pl-1">
                  * Daily scoop checks have saved RM {Math.round(potentialMonthlySavingsValue * 0.5)} in wasted ingredients.
                </p>
              </div>

              {/* Chart 2: Barista scoop variance */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span className="text-slate-700 font-extrabold">Barista Scoop Consistency</span>
                  <span className="text-amber-500 font-black">Within Goal</span>
                </div>
                <div className="h-32 bg-slate-50 border border-slate-150 rounded-xl p-3 flex flex-col justify-between">
                  <svg className="w-full h-16" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGradient-2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path d="M 0,8 L 25,12 L 50,28 L 75,22 L 100,34" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M 0,8 L 25,12 L 50,28 L 75,22 L 100,34 L 100,40 L 0,40 Z" fill="url(#chartGradient-2)" />
                    <circle cx="0" cy="8" r="1.5" fill="#f59e0b" />
                    <circle cx="25" cy="12" r="1.5" fill="#f59e0b" />
                    <circle cx="50" cy="28" r="1.5" fill="#f59e0b" />
                    <circle cx="75" cy="22" r="1.5" fill="#f59e0b" />
                    <circle cx="100" cy="34" r="2.5" fill="#f59e0b" />
                  </svg>
                  <div className="flex justify-between text-[8px] font-mono text-slate-450 font-bold border-t border-slate-100 pt-1">
                    <span>Mon: +{matchaOverpourPercent.toFixed(1)}%</span>
                    <span>Wed: +6.5%</span>
                    <span>Today: +1.2%</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-550 leading-relaxed font-semibold italic pl-1">
                  * Staff trained on leveled spoons and measuring cups on Wednesday.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column - Recent notifications feed list (Span 4) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-5 rounded-xl shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-1.5 text-slate-900">
                <Bell size={16} className="text-teal-605" />
                <h3 className="text-xs font-black uppercase tracking-wide">Live Feed</h3>
              </div>
              <span className="bg-teal-50 border border-teal-150 text-[#0d9488] font-bold text-[8px] uppercase px-2 py-0.5 rounded-full">
                {notifications.filter(n => !n.isRead).length} New
              </span>
            </div>

            {/* Notification logs list */}
            <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
              {notifications.slice(0, 4).map((notif) => {
                const getColors = (severity: string) => {
                  switch (severity) {
                    case 'Critical': return 'border-l-rose-500 bg-rose-50/25';
                    case 'Warning': return 'border-l-amber-500 bg-amber-50/20';
                    default: return 'border-l-teal-500 bg-teal-50/10';
                  }
                };
                return (
                  <div 
                    key={notif.id}
                    onClick={() => onNavigate('notifications')}
                    className={`p-3 border border-slate-150 rounded-xl border-l-4 ${getColors(notif.severity)} cursor-pointer hover:border-slate-300 transition-all text-[11px] space-y-1`}
                  >
                    <div className="flex justify-between items-center text-[8.5px] text-slate-400 font-bold">
                      <span className="uppercase tracking-wider font-semibold">{notif.type}</span>
                      <span>{notif.timestamp}</span>
                    </div>
                    <h4 className="font-extrabold text-slate-800 leading-tight truncate">{notif.title}</h4>
                    <p className="text-slate-500 leading-normal line-clamp-1 font-semibold">{notif.description}</p>
                  </div>
                );
              })}
              {notifications.length === 0 && (
                <div className="text-center py-12 px-4 space-y-2">
                  <Bell size={18} className="text-slate-300 mx-auto" />
                  <p className="text-[11px] text-slate-400 italic">No business alerts registered.</p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate('notifications')}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-805 text-white font-extrabold uppercase text-[9.5px] rounded-lg tracking-wider text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <span>View All Notifications</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* 6. AI BUSINESS ADVISORY & RECENT OPERATIONS LOG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="dashboard-bottom-grid">
        
        {/* Column 1: AI Suggested recommendations (Span 6) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 lg:col-span-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={14} className="text-teal-650" /> Suggested Operating Procedures
            </h3>
            <button
              onClick={() => onNavigate('recommendations')}
              className="text-teal-605 hover:text-teal-700 text-[10px] font-black uppercase cursor-pointer"
            >
              Analyze Recommendations &rarr;
            </button>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 bg-teal-50/20 border border-teal-100 rounded-xl space-y-1.5">
              <span className="text-[8px] font-black uppercase bg-teal-100 text-teal-800 px-2 py-0.5 rounded">High Savings</span>
              <h4 className="text-xs font-extrabold text-slate-850">Standardize Signature Matcha Latte Portions</h4>
              <p className="text-[11px] text-slate-550 leading-relaxed font-semibold">
                Direct staff to run level-swept scoop techniques to reduce the +{matchaOverpourPercent}% ingredient over-pouring. Saves RM {Math.round(potentialMonthlySavingsValue * 0.5)}/month.
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5">
              <span className="text-[8px] font-black uppercase bg-slate-200 text-slate-655 px-2 py-0.5 rounded">Supplier Lock</span>
              <h4 className="text-xs font-extrabold text-slate-850">Lock In Premium Matcha wholesale Contract</h4>
              <p className="text-[11px] text-slate-550 leading-relaxed font-semibold">
                Inquire with Japanese imported tea partners to secure annual volume lockups, neutralizing the +{matchaSupplierPriceHike}% rate creep.
              </p>
            </div>
          </div>
        </div>

        {/* Column 2: Recent Operations Logs and Quick buttons (Span 6) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 lg:col-span-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                <Activity size={14} className="text-slate-850" /> System Commands & Shortcuts
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4 text-[10px] font-black uppercase tracking-wider text-slate-700">
              <button
                onClick={onQuickAddStock}
                className="bg-slate-50 hover:bg-slate-100 active:scale-98 border p-3 rounded-xl flex flex-col justify-center gap-2 text-left cursor-pointer transition-all shadow-3xs"
              >
                <Package size={15} className="text-teal-605" />
                <span>Update Stock Balance</span>
              </button>

              <button
                onClick={onQuickAddRecipe}
                className="bg-slate-50 hover:bg-slate-100 active:scale-98 border p-3 rounded-xl flex flex-col justify-center gap-2 text-left cursor-pointer transition-all shadow-3xs"
              >
                <Utensils size={15} className="text-[#0D9488]" />
                <span>Configure Recipe Spec</span>
              </button>

              <button
                onClick={() => onNavigate('ai-assistant')}
                className="bg-slate-50 hover:bg-slate-100 active:scale-98 border p-3 rounded-xl flex flex-col justify-center gap-2 text-left cursor-pointer transition-all shadow-3xs"
              >
                <Zap size={15} className="text-amber-500 animate-pulse" />
                <span>AI Operating Advisor</span>
              </button>

              <button
                onClick={() => onNavigate('reports')}
                className="bg-slate-50 hover:bg-slate-100 active:scale-98 border p-3 rounded-xl flex flex-col justify-center gap-2 text-left cursor-pointer transition-all shadow-3xs"
              >
                <Briefcase size={15} className="text-blue-655" />
                <span>Executive Reports</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block">Operator Audit Log</span>
            <div className="flex gap-2.5 text-[11px] items-start font-medium leading-relaxed">
              <div className="w-5.5 h-5.5 bg-slate-900 text-teal-400 font-extrabold font-mono rounded-full flex items-center justify-center flex-shrink-0 text-[8px] select-none border border-slate-800">
                OP
              </div>
              <div>
                <p className="text-slate-650 font-bold">Pocket scale accuracy check performed for barista counter in Seremban.</p>
                <span className="text-[9px] text-slate-400 font-mono font-medium block mt-0.5">10 minutes ago</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
