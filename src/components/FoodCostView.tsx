import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Percent,
  Sparkles,
  Calculator,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Utensils,
  Award,
  DollarSign,
  ChevronRight
} from 'lucide-react';
import { InventoryItem, Recipe, Supplier, BusinessProfile } from '../types';

interface FoodCostViewProps {
  inventory: InventoryItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  profile?: BusinessProfile;
}

export default function FoodCostView({
  inventory,
  recipes,
  suppliers,
  profile
}: FoodCostViewProps) {
  const currency = profile?.currency || 'RM';
  const [activeRecipeDetails, setActiveRecipeDetails] = useState<string | null>(null);

  // Helper to calculate raw cost of standard ingredients inside a recipe
  const calculateRawCost = (recipe: Recipe): number => {
    if (!recipe.ingredients || recipe.ingredients.length === 0) {
      return recipe.costPerServing || 1.5;
    }

    const calculatedSum = recipe.ingredients.reduce((total, ing) => {
      // Find the matched item in core inventory
      const invItem = inventory.find(
        i => i.id === ing.itemId || i.name.toLowerCase() === ing.itemName.toLowerCase()
      );
      
      const unitCost = invItem ? invItem.unitCost : 0;
      
      // Expected required standard ingredient qty
      const ingCost = ing.expectedQuantity * unitCost;
      return total + ingCost;
    }, 0);
    
    // Fallback if calculatedSum is 0
    return Number((calculatedSum > 0 ? calculatedSum : recipe.costPerServing).toFixed(3));
  };

  // Global calculations for the entire recipe inventory
  let totalRevenue = 0;
  let totalCost = 0;
  let healthyPortionCount = 0;
  let warningPortionCount = 0;
  let criticalPortionCount = 0;

  const processedRecipes = recipes.map(recipe => {
    const rawCost = calculateRawCost(recipe);
    const retailPrice = recipe.sellingPrice || (recipe.costPerServing * 4);
    
    const foodCostRatio = retailPrice > 0 ? (rawCost / retailPrice) * 100 : 0;
    const profitMargin = retailPrice > 0 ? ((retailPrice - rawCost) / retailPrice) * 100 : 0;
    const netProfit = retailPrice - rawCost;

    totalRevenue += retailPrice;
    totalCost += rawCost;

    if (foodCostRatio <= 30.0) {
      healthyPortionCount++;
    } else if (foodCostRatio <= 35.0) {
      warningPortionCount++;
    } else {
      criticalPortionCount++;
    }

    return {
      ...recipe,
      rawCost,
      retailPrice,
      foodCostRatio,
      profitMargin,
      netProfit
    };
  });

  const overallAvgFoodCost = totalRevenue > 0 ? (totalCost / totalRevenue) * 100 : 31.4;
  const averageMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 68.6;
  const isHealthyOverall = overallAvgFoodCost <= 30.0;

  // Find worst offender (recipe with maximum food cost ratio)
  const sortedByRatio = [...processedRecipes].sort((a, b) => b.foodCostRatio - a.foodCostRatio);
  const worstOffender = sortedByRatio[0];

  // Find high-margin champions
  const highMarginChampion = [...processedRecipes].sort((a, b) => b.profitMargin - a.profitMargin)[0];

  return (
    <div className="space-y-6" id="food-cost-analytics-container">
      
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
            Portion & Food Cost Analysis
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Real-time tracking of Cost of Goods Sold (COGS), actual menu selling prices, and portion-level margin health indices.
          </p>
        </div>
      </div>

      {/* KPI SCORING METRIC BLOCKS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" id="cogs-stats-dashboard">
        {/* KPI 1 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-slate-400">Avg Food Cost Ratio</span>
            <LaptopMarker text="Goal: ≤30%" color={isHealthyOverall ? 'teal' : 'amber'} />
          </div>
          <div className={`text-2xl font-black mt-1 ${isHealthyOverall ? 'text-teal-600' : 'text-amber-600'}`}>
            {overallAvgFoodCost.toFixed(1)}%
          </div>
          <span className="text-[10px] text-slate-500 font-bold block mt-1">
            {isHealthyOverall ? '✓ Cost controls within target parameters.' : '⚠️ Higher than ideal. Review portions.'}
          </span>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Optimal Recipes (≤30%)</span>
          <div className="text-2xl font-black text-[#0F172A] mt-1">
            {healthyPortionCount} <span className="text-xs text-slate-400 font-medium">/ {recipes.length}</span>
          </div>
          <span className="text-[10px] text-teal-600 font-bold block mt-1">
            Meeting the profitability baseline
          </span>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Peak Leakage Threat</span>
          <div className="text-sm font-bold text-rose-600 mt-1.5 truncate">
            {worstOffender ? worstOffender.name : 'None'}
          </div>
          <span className="text-[10px] text-slate-550 block font-semibold">
            Portion COGS Ratio: {worstOffender ? worstOffender.foodCostRatio.toFixed(1) : 0}%
          </span>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Overall Gross Margin</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {averageMargin.toFixed(1)}%
          </div>
          <span className="text-[10px] text-slate-500 block font-semibold">
            Average profit ratio per sale
          </span>
        </div>
      </div>

      {/* CORE ANALYSIS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN - ACTUAL METRICS TABLE (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b bg-slate-50">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <Calculator size={16} className="text-teal-600" />
              Recipe Profitability & Food Cost Standings
            </h2>
            <p className="text-[10.5px] text-slate-400 mt-0.5">
              Click any beverage or food formula name below to load the ingredient-by-ingredient Cost of Goods Sold cost mapping.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAFBFD] border-b text-slate-500 uppercase font-black text-[9px] tracking-wider font-mono">
                <tr>
                  <th className="p-3.5">Beverage / Food Formula</th>
                  <th className="p-3.5 text-right">Standard COGS</th>
                  <th className="p-3.5 text-right">Retail Menu Price ({currency})</th>
                  <th className="p-3.5 text-right">Food Cost %</th>
                  <th className="p-3.5 text-right">Profit Margin</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right">Target Price</th>
                </tr>
              </thead>
              <tbody className="divide-y font-semibold text-slate-700">
                {processedRecipes.map(recipe => {
                  const targetRetail30 = Number((recipe.rawCost / 0.30).toFixed(2));
                  
                  return (
                    <tr 
                      key={recipe.id} 
                      className={`hover:bg-slate-50/50 transition-colors ${activeRecipeDetails === recipe.id ? 'bg-teal-50/20' : ''}`}
                    >
                      {/* Name and details clicker */}
                      <td className="p-3.5 mt-0.5">
                        <div>
                          <button 
                            onClick={() => setActiveRecipeDetails(activeRecipeDetails === recipe.id ? null : recipe.id)}
                            className="font-bold text-slate-900 border-b border-dashed border-slate-300 hover:border-teal-500 hover:text-teal-600 text-left outline-none cursor-pointer flex items-center gap-1"
                            title="Click to view ingredients breakdown"
                          >
                            <span>{recipe.name}</span>
                            <ChevronRight size={10} className="text-slate-400" />
                          </button>
                          <span className="block text-[10px] text-slate-400 font-medium mt-0.5">{recipe.category}</span>
                        </div>
                      </td>

                      {/* Serving Cost */}
                      <td className="p-3.5 text-right font-mono text-slate-900">
                        {currency} {recipe.rawCost.toFixed(2)}
                      </td>

                      {/* Selling Price - Solid, Static, Elegant formatting */}
                      <td className="p-3.5 text-right font-mono text-slate-900 font-bold">
                        {currency} {recipe.retailPrice.toFixed(2)}
                      </td>

                      {/* Food cost percentage ratio */}
                      <td className="p-3.5 text-right font-mono">
                        <span className={`font-bold ${recipe.foodCostRatio > 35.0 ? 'text-rose-600' : 'text-slate-900'}`}>
                          {recipe.foodCostRatio.toFixed(1)}%
                        </span>
                      </td>

                      {/* Net Gross Profit Margin ratio */}
                      <td className="p-3.5 text-right font-mono">
                        <span className="text-teal-600 font-bold block">+{currency} {recipe.netProfit.toFixed(2)}</span>
                        <span className="text-[9px] font-medium text-slate-400 block font-sans">
                          {recipe.profitMargin.toFixed(1)}% Margin
                        </span>
                      </td>

                      {/* Safety Status */}
                      <td className="p-3.5 text-center">
                        {recipe.foodCostRatio <= 30.0 ? (
                          <span className="bg-emerald-50 text-emerald-700 text-[9px] px-2 py-0.5 rounded-full font-bold border border-emerald-100">
                            OPTIMAL
                          </span>
                        ) : recipe.foodCostRatio <= 35.0 ? (
                          <span className="bg-amber-50 text-amber-700 text-[9px] px-2 py-0.5 rounded-full font-bold border border-amber-100">
                            WARNING
                          </span>
                        ) : (
                          <span className="bg-rose-50 text-rose-700 text-[9px] px-2 py-0.5 rounded-full font-bold border border-rose-100">
                            CRITICAL
                          </span>
                        )}
                      </td>

                      {/* Golden Ratio target menu retail price */}
                      <td className="p-3.5 text-right font-mono text-slate-500 text-[11px]">
                        {currency} {targetRetail30.toFixed(2)}
                        <span className="text-[9px] font-medium text-slate-400 block font-sans">For 30% ratio</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* RECIPE INGREDIENT COST BREAKDOWN DRAWER */}
          {activeRecipeDetails && (() => {
            const recipe = processedRecipes.find(r => r.id === activeRecipeDetails);
            if (!recipe) return null;
            return (
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between gap-4 animate-fade-in text-xs font-semibold">
                <div className="space-y-2 flex-1">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider text-[9.5px]">
                    <Utensils size={12} className="text-teal-600" />
                    Ingredient COGS Breakdown: "{recipe.name}"
                  </h4>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {recipe.ingredients && recipe.ingredients.length > 0 ? (
                      recipe.ingredients.map((ing, idx) => {
                        const invItem = inventory.find(
                          i => i.id === ing.itemId || i.name.toLowerCase() === ing.itemName.toLowerCase()
                        );
                        const unitCost = invItem ? invItem.unitCost : 0;
                        const ingCost = ing.expectedQuantity * unitCost;
                        return (
                          <div key={idx} className="flex justify-between border-b pb-1">
                            <span className="text-slate-500 font-medium">
                              • {ing.itemName} ({ing.expectedQuantity} {ing.unit})
                            </span>
                            <span className="font-mono text-slate-800">
                              Cost: {currency} {ingCost.toFixed(2)}
                              <span className="text-[10px] font-normal text-slate-400 ml-1">
                                (Core Cost: {currency} {unitCost.toFixed(2)}/{invItem?.unit || 'unit'})
                              </span>
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-slate-400 text-2xs italic">No ingredient portions mapped to this recipe formula.</p>
                    )}
                  </div>
                </div>

                <div className="p-3.5 bg-white border rounded-xl md:w-64 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-slate-400 text-[10px] font-bold block uppercase tracking-wider">Formula Recommendations</span>
                    {recipe.foodCostRatio > 30.0 ? (
                      <p className="text-[11px] leading-relaxed text-slate-600 font-medium font-sans">
                        ⚠️ The raw materials cost absorbs <span className="font-bold text-red-500">{recipe.foodCostRatio.toFixed(1)}%</span> of retail revenues. We recommend slightly increasing retail pricing directly in the app, or enforcing portion control on high-cost ingredients.
                      </p>
                    ) : (
                      <p className="text-[11px] leading-relaxed text-emerald-700 font-medium font-sans">
                        ✓ Excellent profit margin! Currently generating <span className="font-bold">{(100 - recipe.foodCostRatio).toFixed(1)}%</span> in contribution margins. Maintain this portioning structure.
                      </p>
                    )}
                  </div>
                  <button 
                    onClick={() => setActiveRecipeDetails(null)}
                    className="mt-3 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-[10px] py-1.5 rounded-lg border text-center transition-all cursor-pointer"
                  >
                    Close Recipe Details
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* RIGHT COLUMN - ANALYSIS TILES (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* STATIC MARGIN PROTECTOR PANEL */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
              <Award size={14} className="text-teal-600" />
              High Margin Champions
            </h3>
            
            {highMarginChampion ? (
              <div className="space-y-3 font-semibold text-xs">
                <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="font-black text-slate-900 text-xs block">{highMarginChampion.name}</span>
                    <span className="text-[10px] text-emerald-700 font-bold block">
                      Profit Margin: {highMarginChampion.profitMargin.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-black text-emerald-600 text-sm block">+{currency} {highMarginChampion.netProfit.toFixed(2)}</span>
                    <span className="text-[9px] text-slate-400 block font-normal">Per Serving</span>
                  </div>
                </div>
                
                <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                  We recommend proactively featuring high-margin items like <strong>{highMarginChampion.name}</strong> on promotional signages, table stands, and peak hours digital boards to increase the overall business gross margin ratio.
                </p>
              </div>
            ) : (
              <p className="text-slate-400 text-2xs italic">No menu items found.</p>
            )}
          </div>

          {/* PORTION CONTROL GUIDE & BEST PRACTICES */}
          <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-slate-300 border border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#14B8A6]" />
              Margin Protection Guidelines
            </h3>
            
            <div className="space-y-3 text-2xs leading-relaxed font-semibold">
              <div className="p-3 bg-slate-800/50 border border-slate-700/30 rounded-lg">
                <span className="text-[#14B8A6] font-bold text-[10px] block uppercase mb-1">Scale Enforcements</span>
                <p className="text-slate-350">
                  Enforce strict physical weighing metrics. A shift of just <strong className="text-white">+2 grams</strong> of matcha powder per cup over-portions beverage ingredients cost by 40% instantly.
                </p>
              </div>

              <div className="p-3 bg-slate-800/50 border border-slate-700/30 rounded-lg">
                <span className="text-[#14B8A6] font-bold text-[10px] block uppercase mb-1">Contract Locking</span>
                <p className="text-slate-350">
                  Since imported sugar syrup and milk have fluctuated upwards, lock weekly pre-determined contracts with "Seremban Dairy Hub" to freeze prices for the next quarter.
                </p>
              </div>

              <div className="p-3 bg-slate-800/50 border border-[#1E293B] rounded-lg">
                <span className="text-[#14B8A6] font-bold text-[10px] block uppercase mb-1">Smart Retail Bundles</span>
                <p className="text-slate-350">
                  Bundle "Signature Matcha Latte" with consistent, high-margin pastries (like croissants with 85% profit margin) to offset dairy inflation margins.
                </p>
              </div>
            </div>
          </div>
          
        </div>

      </div>

    </div>
  );
}

// Compact helper sub-component to show styled laptop marker goal status
interface LaptopMarkerProps {
  text: string;
  color: 'teal' | 'amber' | 'rose';
}
function LaptopMarker({ text, color }: LaptopMarkerProps) {
  const colorStyle = 
    color === 'teal' ? 'bg-teal-50 border border-teal-200 text-teal-700' :
    color === 'rose' ? 'bg-rose-50 border border-rose-200 text-rose-700 animate-pulse' :
    'bg-amber-50 border border-amber-200 text-amber-700';
  
  return (
    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded ${colorStyle}`}>
      {text}
    </span>
  );
}
