import React, { useState } from 'react';
import {
  ChefHat,
  Search,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Scale,
  CheckCircle,
  FileText,
  Percent,
  Trash,
  FileSpreadsheet
} from 'lucide-react';
import { Recipe, RecipeIngredient, InventoryItem } from '../types';
import BulkImportModal from './BulkImportModal';

interface RecipesViewProps {
  recipes: Recipe[];
  inventory: InventoryItem[];
  onAddRecipe: (recipe: Omit<Recipe, 'id' | 'varianceStatus' | 'consistencyScore' | 'varianceTrend'>) => Promise<{ success: boolean; error?: string }>;
  onDeleteRecipe: (id: string) => void;
  onUpdateRecipeIngredient: (recipeId: string, itemId: string, actualQuantity: number) => void;
  onBulkImportRecipes?: (data: any[], resolutionMode: 'update' | 'create') => void;
  onBatchDeductRecipeStock?: (recipeId: string, servingsCount: number) => void;
}

export default function RecipesView({
  recipes,
  inventory,
  onAddRecipe,
  onDeleteRecipe,
  onUpdateRecipeIngredient,
  onBulkImportRecipes,
  onBatchDeductRecipeStock
}: RecipesViewProps) {
  const [search, setSearch] = useState('');
  const [activeRecipeId, setActiveRecipeId] = useState<string>(recipes[0]?.id || '');

  // Batch action state
  const [batchLogQty, setBatchLogQty] = useState(1);
  const [batchSuccess, setBatchSuccess] = useState(false);

  // Add Recipe States
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [recipeName, setRecipeName] = useState('');
  const [recipeCategory, setRecipeCategory] = useState('Bakeries');
  const [customRecipeCategory, setCustomRecipeCategory] = useState('');
  
  // Combine custom & default product categories
  const defaultProductCategories = ['Bakeries', 'Cafés', 'Main Dishes', 'Beverages', 'Dessert', 'Snacks'];
  const existingProductCategories = Array.from(new Set(recipes.map(r => r.category))).filter(Boolean);
  const productCategories = Array.from(new Set([...defaultProductCategories, ...existingProductCategories]));

  // For selecting starting ingredients
  const [selectedIngredients, setSelectedIngredients] = useState<{ itemId: string; expected: number }[]>([
    { itemId: inventory[0]?.id || '', expected: 1 }
  ]);

  const [recipeError, setRecipeError] = useState<string | null>(null);

  const activeRecipe = recipes.find(r => r.id === activeRecipeId);

  // Search filter
  const filteredRecipes = recipes.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddIngredientRow = () => {
    setSelectedIngredients([...selectedIngredients, { itemId: inventory[0]?.id || '', expected: 1 }]);
  };

  const handleCreateRecipeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeName) return;
    setRecipeError(null);

    // Frontend duplicate check
    const normalizedNew = recipeName.trim().toLowerCase().replace(/\s+/g, ' ');
    const exists = recipes.some(r => r.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
    if (exists) {
      setRecipeError(`An ingredient/recipe named '${recipeName.trim()}' already exists. Please select the existing recipe or enter a different name.`);
      return;
    }

    // Convert items
    const ingredients: RecipeIngredient[] = selectedIngredients.map(si => {
      const dbItem = inventory.find(i => i.id === si.itemId);
      return {
        itemId: si.itemId,
        itemName: dbItem ? dbItem.name : 'Unknown',
        expectedQuantity: Number(si.expected),
        actualQuantity: Number(si.expected), // Starts aligned
        unit: dbItem ? dbItem.unit : 'units'
      };
    });

    // Simple estimated cost calculation
    const rawCost = ingredients.reduce((acc, curr) => {
      const dbItem = inventory.find(i => i.id === curr.itemId);
      return acc + (curr.expectedQuantity * (dbItem ? dbItem.unitCost : 1.0));
    }, 0);

    const categoryToUse = recipeCategory === '__NEW_CATEGORY__' ? (customRecipeCategory.trim() || 'Other') : recipeCategory;

    const res = await onAddRecipe({
      name: recipeName.trim(),
      category: categoryToUse,
      costPerServing: Number(rawCost.toFixed(2)) || 0.75,
      ingredients
    });

    if (res.success) {
      setRecipeName('');
      setCustomRecipeCategory('');
      setRecipeCategory('Bakeries');
      setSelectedIngredients([{ itemId: inventory[0]?.id || '', expected: 1 }]);
      setAddModalOpen(false);
    } else {
      setRecipeError(res.error || "Failed to register recipe.");
    }
  };

  return (
    <div className="space-y-6" id="recipes-view">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
            Formula Specifications & Lamination Variance
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Compare target portion values against registered physical counts. Highlights kitchen over-portion leakage.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setImportModalOpen(true)}
            className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
            id="btn-import-recipes-csv"
          >
            <FileSpreadsheet size={14} className="text-teal-600" /> Import CSV
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center gap-1 cursor-pointer shadow-sm transition-all"
            id="btn-add-recipe-modal"
          >
            <Plus size={14} /> New Recipe Spec
          </button>
        </div>
      </div>

      {/* TWO PANEL WORKSPACE: Layout with sidebars */}
      <div className="grid lg:grid-cols-12 gap-5" id="recipe-layout-split">
        
        {/* Left Side: Recipe Lists (5 columns) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col max-h-[600px] overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Find formula spec..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-lg outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/10 transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
            {filteredRecipes.map((r) => {
              const isActive = r.id === activeRecipeId;
              return (
                <div
                  key={r.id}
                  onClick={() => setActiveRecipeId(r.id)}
                  className={`p-3.5 cursor-pointer flex justify-between items-start transition-all ${
                    isActive ? 'bg-teal-50/30 border-r-4 border-[#0D9488]' : 'hover:bg-slate-50/30'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-bold text-slate-400">{r.category}</span>
                    <h3 className="text-xs font-bold text-slate-900 leading-snug">{r.name}</h3>
                    <div className="flex gap-3 text-[10px] text-slate-500">
                      <span>Formula cost: <strong className="text-[#0D9488] font-bold">RM {r.costPerServing.toFixed(2)}</strong></span>
                      <span>Inputs: <strong className="text-slate-800">{r.ingredients.length}</strong></span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                      r.varianceStatus === 'Consistent'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : r.varianceStatus === 'Warning'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200 shadow-xs animate-pulse'
                    }`}>
                      {r.varianceStatus}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold font-mono">
                      {r.consistencyScore}% score
                    </span>
                  </div>
                </div>
              );
            })}
            {filteredRecipes.length === 0 && (
              <div className="p-8 text-center text-slate-400 italic text-xs">No specifications match search tags.</div>
            )}
          </div>
        </div>

        {/* Right Side: Detailed analysis console (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {activeRecipe ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-6 shadow-xs leading-normal" id="recipe-details-panel">
              {/* Top Summary Info */}
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="bg-teal-50 border border-teal-250 text-teal-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                      Category: {activeRecipe.category}
                    </span>
                    <span className="text-2xs text-slate-450 font-medium">Ref ID: {activeRecipe.id}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{activeRecipe.name}</h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right leading-none">
                    <div className="text-2xs text-slate-400 font-bold uppercase">Consistency Index</div>
                    <div className="text-xl font-black text-teal-600 mt-1">{activeRecipe.consistencyScore}%</div>
                  </div>
                  <div className="h-8 border-l border-slate-200"></div>
                  <button
                    onClick={() => onDeleteRecipe(activeRecipe.id)}
                    className="p-2 border border-slate-200 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-50 transition-colors"
                    title="Delete specification"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>

              {/* Consistency & Variance summary widgets */}
              <div className="grid grid-cols-3 gap-3.5" id="recipe-analysis-cards">
                <div className="bg-slate-50 p-3.5 border rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Standard Spec cost</span>
                  <div className="text-sm font-black text-slate-900">RM {activeRecipe.costPerServing.toFixed(2)}</div>
                  <span className="text-[9px] text-slate-400 font-medium">Per plated serving</span>
                </div>

                <div className="bg-slate-50 p-3.5 border rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Max Lamination Variance</span>
                  {/* Find max variance percentage relative to actual check */}
                  {(() => {
                    const maxVar = Math.max(...activeRecipe.ingredients.map(i => {
                      if (i.expectedQuantity === 0) return 0;
                      return Math.round((Math.abs(i.actualQuantity - i.expectedQuantity) / i.expectedQuantity) * 100);
                    }));
                    return (
                      <div className={`text-sm font-black ${maxVar > 15 ? 'text-red-650' : maxVar > 5 ? 'text-amber-600' : 'text-emerald-700'}`}>
                        {maxVar > 0 ? `+${maxVar}%` : '0% (Aligned)'}
                      </div>
                    );
                  })()}
                  <span className="text-[9px] text-slate-400 font-medium font-bold">Portion deviation trigger</span>
                </div>

                <div className="bg-slate-50 p-3.5 border rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Trend status flag</span>
                  <div className={`text-xs font-bold leading-normal ${activeRecipe.varianceStatus === 'Critical' ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {activeRecipe.varianceStatus === 'Critical' ? 'Leakage Risk Detected' : 'Operational safety limits'}
                  </div>
                  <span className="text-[9px] text-slate-400 font-medium">Checks on prep trays</span>
                </div>
              </div>
              {/* COMPARISON WORKSPACE MATRIX */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <Scale size={14} className="text-teal-600" /> Active Ingredient Weight Audits (Interactive)
                  </h3>
                  <span className="text-[10px] text-slate-400 italic">Adjust values below to simulate a real floor count!</span>
                </div>

                <div className="border rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs bg-slate-50/20">
                    <thead className="bg-slate-50 text-slate-450 uppercase font-bold border-b">
                      <tr>
                        <th className="p-3">Component Item</th>
                        <th className="p-3 text-right">Recipe Spec (Expected)</th>
                        <th className="p-3 text-center">Actual Count usage</th>
                        <th className="p-3 text-right">Variance (%)</th>
                        <th className="p-3 text-center">Indicators</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-semibold text-slate-700">
                      {activeRecipe.ingredients.map((ing) => {
                        const variancePct = ing.expectedQuantity > 0 
                          ? Math.round(((ing.actualQuantity - ing.expectedQuantity) / ing.expectedQuantity) * 100)
                          : 0;
                        const hasLeak = variancePct > 10;
                        
                        return (
                          <tr key={ing.itemId} className="bg-white hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-slate-900">{ing.itemName}</td>
                            <td className="p-3 text-right font-mono text-slate-900">
                              {ing.expectedQuantity} {ing.unit}
                            </td>
                            {/* Interactive input for actual portion */}
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={ing.actualQuantity}
                                  onChange={(e) => onUpdateRecipeIngredient(activeRecipe.id, ing.itemId, Number(e.target.value))}
                                  className="w-20 px-2 py-0.5 border text-center font-mono font-bold text-slate-900 rounded outline-none focus:border-teal-500 bg-slate-50"
                                />
                                <span className="text-2xs text-slate-400 font-bold">{ing.unit}</span>
                              </div>
                            </td>
                            <td className={`p-3 text-right font-mono font-bold ${variancePct > 12 ? 'text-red-650' : variancePct > 4 ? 'text-amber-600' : 'text-emerald-700'}`}>
                              {variancePct > 0 ? `+${variancePct}%` : variancePct < 0 ? `${variancePct}%` : '0%'}
                            </td>
                            <td className="p-3 text-center">
                              <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                                variancePct > 12 
                                  ? 'bg-rose-500 animate-ping' 
                                  : variancePct > 4 
                                  ? 'bg-amber-500' 
                                  : 'bg-emerald-500'
                              }`} title={variancePct > 10 ? 'High Portions leak alert' : 'Consistent'}></span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recipe Variance Trend SVG chart */}
              <div className="p-4 border bg-slate-50 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-700">Variance Track (Past 5 Batches)</span>
                  <span className="text-2xs font-mono font-bold text-slate-400">Target safe threshold &lt; 5% Limit</span>
                </div>
                
                {/* Micro mini sparkline area */}
                <div className="h-14 w-full pt-1">
                  <svg className="w-full h-full" viewBox="0 0 400 40" preserveAspectRatio="none">
                    <polyline
                      fill="none"
                      stroke="#0d9488"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={activeRecipe.varianceTrend.map((v, i) => `${(i * 100)}, ${40 - (v * 1.5)}`).join(' ')}
                    />
                    {activeRecipe.varianceTrend.map((v, i) => (
                      <circle
                        key={i}
                        cx={i * 100}
                        cy={40 - (v * 1.5)}
                        r="3.5"
                        fill={v > 12 ? '#ef4444' : '#0d9488'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    ))}
                  </svg>
                  <div className="flex justify-between text-[8px] font-bold text-slate-400 font-mono mt-1">
                    <span>Lot #10</span>
                    <span>Lot #11</span>
                    <span>Lot #12</span>
                    <span>Lot #13</span>
                    <span>Latest batch</span>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-20 text-center text-slate-400 italic text-xs">
              No formulas currently registered. Select or add a formula on the left to review portioning indices.
            </div>
          )}
        </div>

      </div>

      {/* MODAL: NEW SPEC FORMULATION */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-lg w-full p-6 text-xs space-y-4 leading-normal">
            <h3 className="font-bold text-base text-slate-900 border-b pb-2">Add New Recipe Spec</h3>
            <form onSubmit={handleCreateRecipeSubmit} className="space-y-4">
              {recipeError && (
                <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-950 p-3 rounded-lg text-xs font-semibold col-span-2">
                  {recipeError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Recipe Name</label>
                  <input
                    type="text"
                    required
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="e.g. French Almond Scone"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Product Category</label>
                  <select
                    value={recipeCategory}
                    onChange={(e) => setRecipeCategory(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                  >
                    {productCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__NEW_CATEGORY__" className="text-teal-600 font-semibold">+ Create Custom Category...</option>
                  </select>
                  {recipeCategory === '__NEW_CATEGORY__' && (
                    <div className="mt-1.5 p-1 bg-slate-50 border border-slate-100 rounded-lg animate-fadeIn">
                      <input
                        type="text"
                        required
                        value={customRecipeCategory}
                        onChange={(e) => setCustomRecipeCategory(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded text-[11px] bg-white outline-none focus:border-teal-500"
                        placeholder="e.g. Hot Food, Waffles"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic ingredient matrix lines */}
              <div className="space-y-2">
                <div className="flex justify-between items-center bg-slate-100 p-1.5 rounded text-2xs font-bold text-slate-500">
                  <span>Ingredient Item Name</span>
                  <span className="mr-8">Expected Portion weight</span>
                </div>
                {selectedIngredients.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <select
                      value={item.itemId}
                      onChange={(e) => {
                        const next = [...selectedIngredients];
                        next[idx].itemId = e.target.value;
                        setSelectedIngredients(next);
                      }}
                      className="flex-2 px-2 py-1.5 border rounded text-2xs bg-white font-medium"
                    >
                      {inventory.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                    </select>

                    <input
                      type="number"
                      step="0.001"
                      placeholder="e.g. 0.25"
                      value={item.expected}
                      onChange={(e) => {
                        const next = [...selectedIngredients];
                        next[idx].expected = Number(e.target.value);
                        setSelectedIngredients(next);
                      }}
                      className="flex-1 px-2 py-1.5 border rounded text-2xs font-bold text-right"
                    />

                    <button
                      type="button"
                      onClick={() => setSelectedIngredients(selectedIngredients.filter((_, i) => i !== idx))}
                      className="p-1 px-2 border rounded hover:border-red-500 hover:text-red-500 text-slate-400 font-bold"
                    >
                      X
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddIngredientRow}
                  className="text-teal-600 hover:text-teal-700 text-2xs font-bold flex items-center gap-1 mt-1 cursor-pointer"
                >
                  + Add ingredient inventory linkage
                </button>
              </div>

              <div className="flex gap-2 pt-3 justify-end border-t">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer shadow-sm"
                  id="btn-recipe-formula-apply"
                >
                  Save Recipe Specification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL CHASSIS */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        type="recipes"
        inventoryItems={inventory}
        recipes={recipes}
        suppliers={[]}
        onImportConfirm={(data, mode) => {
          if (onBulkImportRecipes) {
            onBulkImportRecipes(data, mode);
          }
        }}
      />

    </div>
  );
}
