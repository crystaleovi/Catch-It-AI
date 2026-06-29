import React from 'react';
import {
  TrendingUp,
  Activity,
  CheckCircle,
  AlertOctagon,
  Award,
  ArrowRight,
  TrendingDown,
  Info
} from 'lucide-react';
import { InventoryItem, Recipe, Supplier, Alert, InventoryTransaction } from '../types';
import { calculateBusinessMetrics } from '../utils/businessCalculations';

interface HealthScoreViewProps {
  inventory: InventoryItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  alerts: Alert[];
  transactions: InventoryTransaction[];
  onNavigate: (tab: string) => void;
}

export default function HealthScoreView({
  inventory,
  recipes,
  suppliers,
  alerts,
  transactions,
  onNavigate
}: HealthScoreViewProps) {
  
  // 1. Inventory Health calculation:
  // - Deduct points for low/out of stock items
  // - Safe ratio = items not Low/Out of Stock / total items
  const totalItems = inventory.length;
  const inStockItems = inventory.filter(item => item.stockStatus === 'In Stock').length;
  const stockRatio = totalItems > 0 ? (inStockItems / totalItems) * 100 : 100;
  
  // Waste cost check:
  // Total cost generated from WASTE transactions
  const wasteTxCount = transactions.filter(t => t.type === 'WASTE').length;
  const wasteDeduction = Math.min(25, wasteTxCount * 5); // 5 points deducted per logged wastage file
  const propInventoryScore = Math.max(30, Math.round(stockRatio - wasteDeduction));

  // 2. Recipe Consistency calculation:
  // - Take average of recipe.consistencyScore
  const totalRecipes = recipes.length;
  const sumRecipesScore = recipes.reduce((sum, r) => sum + (r.consistencyScore || 100), 0);
  const propRecipeScore = totalRecipes > 0 ? Math.round(sumRecipesScore / totalRecipes) : 100;

  // 3. Supplier Stability calculation:
  // - Deduct points based on recent price hikes or supplier price alerts
  const priceHikeAlerts = alerts.filter(a => a.type === 'Supplier Price Increase' && a.status === 'Open').length;
  const propSupplierScore = Math.max(40, 100 - (priceHikeAlerts * 15));

  // 4. Food Cost Health calculation:
  // - Analyze average food cost percentage index
  // - Healthy benchmark for cafe: Food cost should be under 35% of menu sale price (or profit margin > 65%)
  let countProfitable = 0;
  recipes.forEach(r => {
    // Standard sales price for beverage is around USD 4-6 / RM 15-20
    // Standard ingredients cost is around RM 2-5
    // Let's assume average sales price is RM 18.00 if not stated
    const assumedSalePrice = 18.00;
    const costRatio = r.costPerServing / assumedSalePrice;
    if (costRatio <= 0.35) { // Under 35% cost ratio
      countProfitable++;
    }
  });
  const profitRatio = totalRecipes > 0 ? (countProfitable / totalRecipes) * 100 : 100;
  const propFoodCostScore = Math.max(50, Math.round(profitRatio));

  // 5. Alert Severity deductions:
  // - Critical open: -15 pts
  // - Warning open: -5 pts
  const criticalCount = alerts.filter(a => a.status === 'Open' && a.severity === 'Critical').length;
  const warningCount = alerts.filter(a => a.status === 'Open' && a.severity === 'Warning').length;
  const alertDeductionTotal = (criticalCount * 15) + (warningCount * 5);
  const propAlertScore = Math.max(30, 100 - alertDeductionTotal);

  // Overall Business health score computation aligned with single source of truth calculations
  const metrics = calculateBusinessMetrics(inventory, recipes, suppliers, alerts, transactions, 'Premium');
  const overallScore = metrics.businessHealthScoreValue;

  // Determine certification grading
  let gradeTitle = "C - Fragile Margin";
  let gradeColor = "text-rose-600 bg-rose-50 border-rose-250";
  let descriptionText = "Matcha-Kita's margins are currently exposed to operational friction and kitchen portion overflows. Immediate remediation is needed.";
  
  if (overallScore >= 90) {
    gradeTitle = "A+ Highly Profitable!";
    gradeColor = "text-emerald-700 bg-emerald-50 border-emerald-200";
    descriptionText = "Excellent! Your scoops are highly consistent and supplier prices are stable. Matcha-Kita in Seremban is working with great financial health and maximum profits.";
  } else if (overallScore >= 80) {
    gradeTitle = "A Healthy!";
    gradeColor = "text-teal-700 bg-teal-50 border-teal-200";
    descriptionText = "Looking good! Only minor portion differences found. Keep tracking stock levels and measuring ingredients to protect your gains.";
  } else if (overallScore >= 70) {
    gradeTitle = "B Take Action!";
    gradeColor = "text-amber-700 bg-amber-50 border-amber-200";
    descriptionText = "Some losses detected. Portions are slightly over target and recent supplier price changes are squeezing your drink profits. Let's make some simple adjustments.";
  }

  // Individual metric definitions
  const metricsList = [
    {
      title: 'Raw Inventory Health',
      description: 'How close stock levels are to your safety targets and waste rates.',
      score: propInventoryScore,
      weight: '20%',
      assessment: propInventoryScore >= 85 ? 'Healthy Stock' : propInventoryScore >= 70 ? 'Low Stock Warnings' : 'High Waste Levels',
      actionText: 'Review low stock milk quantities & restrict wastage write-offs.',
      actionTab: 'inventory'
    },
    {
      title: 'Recipe & Scoop Consistency',
      description: 'How consistently actual recipe scoop portion sizes match standard targets.',
      score: propRecipeScore,
      weight: '25%',
      assessment: propRecipeScore >= 90 ? 'Perfect Portions' : propRecipeScore >= 75 ? 'Minor Over-scoops' : 'Severe Measuring Excess',
      actionText: 'Update physical barista weight logs on Signature Matcha Latte.',
      actionTab: 'recipes'
    },
    {
      title: 'Supplier Price Stability',
      description: 'Supplier price changes compared over time.',
      score: propSupplierScore,
      weight: '15%',
      assessment: propSupplierScore >= 85 ? 'Stable' : propSupplierScore >= 70 ? 'Price Increase Warning' : 'Critical Price Hikes',
      actionText: 'Check supplier price adjustments and approach green tea importers.',
      actionTab: 'suppliers'
    },
    {
      title: 'Drink Profit Margins',
      description: 'The target cost of ingredients versus the menu selling prices.',
      score: propFoodCostScore,
      weight: '25%',
      assessment: propFoodCostScore >= 85 ? 'Highly Profitable' : propFoodCostScore >= 70 ? 'Low Profit Warning' : 'Under Profit Target',
      actionText: 'Review recipe markup charts & food cost profiles.',
      actionTab: 'reports'
    },
    {
      title: 'Cleared Alerts',
      description: 'How quickly open cost alerts are resolved.',
      score: propAlertScore,
      weight: '15%',
      assessment: propAlertScore >= 90 ? 'All Clear' : propAlertScore >= 70 ? 'Needs Attention' : 'Overdue Alerts',
      actionText: 'Acknowledge and mark open portioning alerts as Resolved.',
      actionTab: 'alerts'
    }
  ];

  return (
    <div className="space-y-6" id="health-score-viewport">
      
      {/* Page Title Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
          Matcha-Kita Profitability & Health Score card
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          A clear and simple summary of your café's business health and profitability.
        </p>
      </div>

      {/* Main Dial and Certification Block */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Score Dial Card */}
        <div className="bg-white p-6 border border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#0D9488]"></div>
          
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">
            Overall Health Score
          </span>

          <div className="relative flex items-center justify-center mb-4">
            {/* Elegant Circle Progress bar using CSS */}
            <div className="w-36 h-36 rounded-full flex items-center justify-center bg-teal-50 border-4 border-teal-500/30">
              <span className="text-5xl font-extrabold text-slate-900 leading-none">
                {overallScore}
                <span className="text-xs text-slate-400 font-bold block mt-1">/ 100</span>
              </span>
            </div>
          </div>

          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${gradeColor}`}>
            {gradeTitle}
          </span>
        </div>

        {/* Diagnostic Assessment Narrative */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-900"></div>

          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="text-teal-650" size={16} /> Business Health & Profit Certificate
            </h3>
            <p className="text-xs text-slate-650 leading-relaxed font-medium">
              {descriptionText}
            </p>

            <div className="bg-slate-50 border rounded-xl p-4 flex items-start gap-3 text-xs leading-normal">
              <Info className="text-slate-400 flex-shrink-0 mt-0.5" size={14} />
              <div>
                <strong className="text-slate-800 font-bold block">Healthy District Average:</strong>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  High-yield matcha cafes operate at a healthy average score of <strong className="text-slate-800">82+</strong>. Standard over-portioning is the primary reason why cafés run into financial issues.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
            <button
               onClick={() => onNavigate('recommendations')}
              className="text-xs font-bold px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer transition-all flex items-center gap-1 shadow-sm"
            >
              Ask the AI Assistant <ArrowRight size={12} />
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs font-bold px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer transition-all"
            >
              Analyze Cost Ledgers
            </button>
          </div>
        </div>

      </div>

      {/* Metric Criteria Items Grid */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Activity size={14} /> Live Metric Diagnostic Breakdown
        </h3>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {metricsList.map((m, idx) => {
            const isHealthy = m.score >= 80;
            const isWarning = m.score >= 60 && m.score < 80;
            const scoreColor = isHealthy ? 'text-emerald-600' : isWarning ? 'text-amber-500' : 'text-rose-600';
            const progressColor = isHealthy ? 'bg-emerald-500' : isWarning ? 'bg-amber-500' : 'bg-rose-600';

            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-350 transition-all group"
              >
                <div className="space-y-2">
                  {/* Title Bar */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 leading-tight group-hover:text-[#0D9488] transition-colors">
                        {m.title}
                      </h4>
                      <p className="text-[10px] text-slate-450 mt-0.5 leading-normal">
                        {m.description}
                      </p>
                    </div>
                    <span className={`text-lg font-black font-mono leading-none ${scoreColor}`}>
                      {m.score}
                    </span>
                  </div>

                  {/* Rating Badge */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      {m.assessment}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 ml-auto font-medium">
                      Weight: {m.weight}
                    </span>
                  </div>

                  {/* Score progress bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                    <div className={`h-full rounded-full ${progressColor}`} style={{ width: `${m.score}%` }}></div>
                  </div>
                </div>

                {/* Direct corrective link */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col justify-end">
                  <p className="text-[10px] text-slate-500 italic leading-snug mb-2">
                    <strong>Remedial:</strong> {m.actionText}
                  </p>
                  <button
                    onClick={() => onNavigate(m.actionTab)}
                    className="text-[10px] font-black text-teal-650 hover:text-teal-850 hover:underline flex items-center gap-0.5 cursor-pointer text-left focus:outline-none"
                  >
                    Manage records <ArrowRight size={10} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
