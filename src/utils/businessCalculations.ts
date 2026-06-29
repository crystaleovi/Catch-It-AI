import { InventoryItem, Recipe, Alert, InventoryTransaction, SalesTransaction, StockAudit } from '../types';

export interface BusinessMetrics {
  lowStockCount: number;
  outOfStockCount: number;
  totalStockValue: number;
  avgRecipeConsistency: number;
  stockDeduction: number;
  alertsDeduction: number;
  operationalScore: number;
  calculatedHealthScore: number;
  businessHealthScoreValue: number;
  monthlyPortionLeakage: number;
  monthlyWasteLeakage: number;
  estimatedMonthlyLeakageValue: number;
  potentialMonthlySavingsValue: number;
  plansPricing: Record<string, number>;
  currentPlanCost: number;
  roiValue: number;
  roiFormatted: string;
  predictiveAlertCount: number;
  topConcern: string;
  predictiveAlerts?: any[];
  matchaOverpourPercent: number;
  matchaSupplierPriceHike: number;
  milkDaysToRunOut: number;
  currentFoodCostPercent: number;
  reconciliationDeduction?: number;
}

export function calculateBusinessMetrics(
  inventory: InventoryItem[],
  recipes: Recipe[],
  suppliers: any[],
  alerts: Alert[],
  transactions: InventoryTransaction[],
  subscriptionPlan: string,
  salesTransactions?: SalesTransaction[],
  stockAudits?: StockAudit[]
): BusinessMetrics {
  const openAlerts = alerts.filter(a => a.status !== 'Resolved');
  const criticalAlerts = openAlerts.filter(a => a.severity === 'Critical');
  const warningAlerts = openAlerts.filter(a => a.severity === 'Warning');
  
  const lowStockCount = inventory.filter(i => {
    // Standard stock status or custom check
    return i.stockStatus === 'Low Stock' || (i.quantity <= i.minStockLevel && i.quantity > 0);
  }).length;

  const outOfStockCount = inventory.filter(i => {
    return i.stockStatus === 'Out of Stock' || i.quantity <= 0;
  }).length;

  const totalStockValue = inventory.reduce((acc, curr) => acc + (curr.quantity * curr.unitCost), 0);

  // 1. Business Health Score (0-100)
  const avgRecipeConsistency = recipes.length > 0
    ? recipes.reduce((sum, r) => sum + r.consistencyScore, 0) / recipes.length
    : 100;
  
  // Operational score deduction from stock audits
  let reconciliationDeduction = 0;
  if (stockAudits && stockAudits.length > 0) {
    const sortedAudits = [...stockAudits].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestAudit = sortedAudits[0];
    if (latestAudit && latestAudit.items) {
      latestAudit.items.forEach(item => {
        if (item.status === 'Critical') {
          reconciliationDeduction += 8;
        } else if (item.status === 'Warning') {
          reconciliationDeduction += 4;
        }
      });
    }
  }

  const stockDeduction = (lowStockCount * 2) + (outOfStockCount * 5);
  const alertsDeduction = (criticalAlerts.length * 6) + (warningAlerts.length * 3);
  const operationalScore = Math.max(0, 100 - stockDeduction - alertsDeduction - reconciliationDeduction);
  
  const calculatedHealthScore = Math.round((operationalScore * 0.7) + (avgRecipeConsistency * 0.3));
  const businessHealthScoreValue = Math.max(40, Math.min(100, calculatedHealthScore));

  // 2. Estimated Monthly Leakage
  const monthlyPortionLeakage = recipes.reduce((total, r) => {
    const servingDiff = r.ingredients.reduce((sum, ing) => {
      if (ing.actualQuantity > ing.expectedQuantity) {
        const invItem = inventory.find(i => i.id === ing.itemId || i.name.toLowerCase() === ing.itemName.toLowerCase());
        const unitCost = invItem ? invItem.unitCost : 0;
        return sum + ((ing.actualQuantity - ing.expectedQuantity) * unitCost);
      }
      return sum;
    }, 0);
    const estimatedMonthlyServings = r.varianceStatus === 'Critical' ? 600 : r.varianceStatus === 'Warning' ? 300 : 100;
    return total + (servingDiff * estimatedMonthlyServings);
  }, 0);

  const monthlyWasteLeakage = transactions && transactions.length > 0
    ? transactions
        .filter(t => t.type === 'WASTE')
        .reduce((sum, tx) => {
          const invItem = inventory.find(i => i.id === tx.itemId || i.name.toLowerCase() === tx.itemName.toLowerCase());
          const unitCost = invItem ? invItem.unitCost : 0;
          return sum + (tx.quantity * unitCost);
        }, 0) * 4
    : 0;

  const estimatedMonthlyLeakageValue = Math.round(monthlyPortionLeakage + monthlyWasteLeakage);

  // 3. Potential Monthly Savings
  const potentialMonthlySavingsValue = Math.round(monthlyPortionLeakage * 0.95 + monthlyWasteLeakage * 0.75);

  // 4. Return on Investment (ROI)
  const plansPricing: Record<string, number> = { Starter: 39, Pro: 79, Premium: 129 };
  const currentPlanCost = plansPricing[subscriptionPlan] || 129;
  const roiValue = currentPlanCost > 0 ? (potentialMonthlySavingsValue / currentPlanCost) : 0;
  const roiFormatted = roiValue.toFixed(1) + 'x';

  // 5. Predictive Alerts & Forecasting (Trend-Based)
  const predictiveAlerts: Array<{
    id: string;
    type: string;
    title: string;
    description: string;
    severity: 'Critical' | 'Warning' | 'Information';
    recommendation: string;
    source: string;
  }> = [];

  // 5.1. Inventory Runout Forecast (from inventory + transactions)
  inventory.forEach(item => {
    const itemTx = transactions ? transactions.filter(t => t.itemId === item.id) : [];
    const usageTx = itemTx.filter(t => t.type === 'STOCK_OUT' || t.type === 'WASTE');
    const totalUsed = usageTx.reduce((sum, tx) => sum + tx.quantity, 0);
    
    let dailyUsage = 0;
    if (usageTx.length > 0) {
      dailyUsage = totalUsed / 7; // standard 7-day usage mapping
    } else {
      const nameLower = item.name.toLowerCase();
      if (nameLower.includes('matcha')) {
        dailyUsage = 0.5; // kg/day
      } else if (nameLower.includes('milk')) {
        dailyUsage = 8.0; // Litres/day
      } else if (nameLower.includes('sugar') || nameLower.includes('sweetener')) {
        dailyUsage = 1.0;
      } else {
        dailyUsage = 1.2;
      }
    }
    
    if (dailyUsage > 0) {
      const daysToRunOut = item.quantity / dailyUsage;
      if (daysToRunOut <= 6) {
        predictiveAlerts.push({
          id: `pred-stock-${item.id}`,
          type: 'Inventory Shortage',
          title: `Projected Stockout: ${item.name}`,
          description: `Current stock of ${item.name} is ${item.quantity.toFixed(1)} ${item.unit}. Average daily usage of ${dailyUsage.toFixed(1)} ${item.unit}/day predicts full runout in ${Math.ceil(daysToRunOut)} days.`,
          severity: daysToRunOut <= 2 ? 'Critical' : 'Warning',
          recommendation: `Order supplementary safety stock of ${item.name} immediately via primary distributors before operations are interrupted.`,
          source: 'Inventory & Transaction Logs Trend'
        });
      }
    }
  });

  // 5.2. Food Cost Index and Target Warning (Trend-Based or Actual Transactions)
  let currentFoodCostPercent = 31.4;
  if (salesTransactions && salesTransactions.length > 0) {
    const totalRevenue = salesTransactions.reduce((sum, tx) => sum + tx.revenue, 0);
    const totalCost = salesTransactions.reduce((sum, tx) => sum + tx.cost, 0);
    currentFoodCostPercent = totalRevenue > 0 ? (totalCost / totalRevenue) * 100 : 31.4;
  } else {
    const assumedSalePrice = 18.00;
    const avgCostPerServing = recipes.length > 0 
      ? recipes.reduce((sum, r) => sum + r.costPerServing, 0) / recipes.length 
      : 1.5;
    const currentFoodCostRatio = avgCostPerServing / assumedSalePrice;
    currentFoodCostPercent = currentFoodCostRatio * 100;
  }
  
  let totalSupplierPriceRatioSum = 0;
  let supplierItemCount = 0;
  if (suppliers && suppliers.length > 0) {
    suppliers.forEach(s => {
      if (s.suppliedItems) {
        s.suppliedItems.forEach((item: any) => {
          if (item.prevPrice > 0) {
            totalSupplierPriceRatioSum += (item.currentPrice / item.prevPrice);
            supplierItemCount++;
          }
        });
      }
    });
  }
  
  const avgPriceHikeRatio = supplierItemCount > 0 ? (totalSupplierPriceRatioSum / supplierItemCount) : 1.05;
  const weeklyIncrease = (avgPriceHikeRatio - 1) * 100;
  const projectedFoodCostNextMonth = currentFoodCostPercent + (weeklyIncrease * 4);
  const targetFoodCost = 30.0;

  if (projectedFoodCostNextMonth > targetFoodCost) {
    predictiveAlerts.push({
      id: 'pred-foodcost-target',
      type: 'Food Cost Increase',
      title: 'Food Cost Exceeds Target Prediction',
      description: `Current Food Cost is ${currentFoodCostPercent.toFixed(1)}% (Target: ${targetFoodCost}%). Supplier price changes trace a weekly cost increase of ${weeklyIncrease.toFixed(1)}%. Forecast shows food cost may exceed target and hit ${projectedFoodCostNextMonth.toFixed(1)}% next month.`,
      severity: 'Critical',
      recommendation: 'Tighten portion control, negotiate lower rates for matcha powder/tea leaves, or slightly adjust menu retail prices to offset supplier price bumps.',
      source: 'Supplier Price & Recipe Cost Trend'
    });
  }

  // 5.3. Supplier Price Trend Warning
  if (avgPriceHikeRatio > 1.0) {
    const hikePct = (avgPriceHikeRatio - 1) * 100;
    predictiveAlerts.push({
      id: 'pred-supplier-trend',
      type: 'Supplier Price Increase',
      title: 'Supplier Cost Trajectory Alert',
      description: `Historical supplier audits show a consistent upward trend of +${hikePct.toFixed(1)}% in wholesale costs. Forecast predicts material purchase expenses will continue rising unless fixed-price contracts are executed.`,
      severity: 'Warning',
      recommendation: 'Request annual volume commit agreements with Uji Green Tea Import Co. and other suppliers to lock down wholesale prices.',
      source: 'Distributor Contract Audit Trend'
    });
  }

  // 5.4. Calculate dynamic parameters from raw stored data
  const matchaRecipe = recipes.find(r => r.name.toLowerCase().includes('signature matcha latte') || r.id === 'r1');
  let matchaOverpourPercent = 24; // baseline fallback
  if (matchaRecipe) {
    const matchaIng = matchaRecipe.ingredients.find(ing => ing.itemName.toLowerCase().includes('matcha') || ing.itemId === 'i1');
    if (matchaIng && matchaIng.expectedQuantity > 0) {
      matchaOverpourPercent = Math.round(((matchaIng.actualQuantity - matchaIng.expectedQuantity) / matchaIng.expectedQuantity) * 100);
    }
  }

  const croissantRecipe = recipes.find(r => r.name.toLowerCase().includes('croissant') || r.id === 'r6');
  let butterOverpourPercent = 31; // baseline fallback
  if (croissantRecipe) {
    const butterIng = croissantRecipe.ingredients.find(ing => ing.itemName.toLowerCase().includes('butter') || ing.itemId === 'i12');
    if (butterIng && butterIng.expectedQuantity > 0) {
      butterOverpourPercent = Math.round(((butterIng.actualQuantity - butterIng.expectedQuantity) / butterIng.expectedQuantity) * 100);
    }
  }

  let matchaSupplierPriceHike = 11; // baseline fallback
  const ujisup = suppliers.find(s => s.name.toLowerCase().includes('uji green tea') || s.id === 'sup1');
  if (ujisup && ujisup.suppliedItems) {
    const matchaItem = ujisup.suppliedItems.find((item: any) => item.itemId === 'i1');
    if (matchaItem && matchaItem.prevPrice > 0) {
      matchaSupplierPriceHike = Math.round(((matchaItem.currentPrice - matchaItem.prevPrice) / matchaItem.prevPrice) * 100);
    }
  }

  const milkItemForRunout = inventory.find(i => i.name.toLowerCase().includes('fresh whole milk') || i.id === 'i3');
  let milkDaysToRunOut = 4; // baseline fallback
  if (milkItemForRunout) {
    const itemTx = transactions ? transactions.filter(t => t.itemId === milkItemForRunout.id) : [];
    const usageTx = itemTx.filter(t => t.type === 'STOCK_OUT' || t.type === 'WASTE');
    const totalUsed = usageTx.reduce((sum, tx) => sum + tx.quantity, 0);
    let dailyUsage = 8.0; // standard fallback
    if (usageTx.length > 0) {
      dailyUsage = totalUsed / 7;
    }
    if (dailyUsage > 0) {
      milkDaysToRunOut = Math.max(1, Math.ceil(milkItemForRunout.quantity / dailyUsage));
    }
  }

  const predictiveAlertCount = predictiveAlerts.length;

  // 6. Top Concern determined dynamically (Prioritized operational analysis)
  let topConcernIssue = "";
  let topConcernImpact = "";

  const criticalList = openAlerts.filter(a => a.severity === 'Critical');

  // Priority 1: Critical Alerts (Check first for any active critical operational alarms)
  if (criticalList.length > 0) {
    const firstCritical = criticalList[0];
    let title = firstCritical.title;
    // Strip/clean any legacy forbidden patterns to enforce operational framing
    title = title
      .replace(/Signature Matcha Latte is using too much matcha/gi, `Matcha powder usage is ${matchaOverpourPercent}% above recipe standards`)
      .replace(/Matcha powder usage is \d+% above recipe standards/gi, `Matcha powder usage is ${matchaOverpourPercent}% above recipe standards`)
      .replace(/Oat Milk Latte is using too much oat milk/gi, "Oat milk usage exceeds recipe standards")
      .replace(/Croissant is using too much butter/gi, `Pastry butter usage is ${butterOverpourPercent}% above standard recipe requirements`)
      .replace(/Premium Matcha is costing too much/gi, "Wholesale premium matcha pricing exceeded target limits")
      .replace(/Supplier increased matcha pricing by \d+%/gi, `Supplier increased matcha pricing by ${matchaSupplierPriceHike}%`);

    topConcernIssue = title;
    
    if (title.toLowerCase().includes('matcha powder usage')) {
      topConcernImpact = "This may increase ingredient costs and reduce profit margins.";
    } else if (title.toLowerCase().includes('supplier increased')) {
      topConcernImpact = "Ingredient costs may continue rising if current purchasing patterns continue.";
    } else {
      topConcernImpact = firstCritical.description ? firstCritical.description.split('\n')[0].replace(/^Problem:\s*/i, '') : "This may increase ingredient costs and reduce profit margins.";
    }
  }
  // Priority 2: Recipe Over-Portioning (e.g. any high over-portion variance)
  else if (recipes.some(r => r.varianceStatus === 'Critical' || r.consistencyScore < 85)) {
    topConcernIssue = "Staff may be using larger portions than the standard recipe requires.";
    topConcernImpact = "This increases ingredient costs and directly harms menu margins.";
  }
  // Priority 3: Supplier Price Increases (check active wholesaler inflation logs)
  else if (avgPriceHikeRatio > 1.05) {
    const percentRise = Math.round((avgPriceHikeRatio - 1) * 100);
    topConcernIssue = `Supplier increased matcha pricing by ${percentRise}%.`;
    topConcernImpact = "Ingredient costs may continue rising if current purchasing patterns continue.";
  }
  // Priority 4: Food Cost Increases (ratio above standard 30% benchmark)
  else if (currentFoodCostPercent > targetFoodCost) {
    topConcernIssue = "Food cost exceeded target due to ingredient overuse.";
    topConcernImpact = "This reduces the overall operating profitability of the café.";
  }
  // Priority 5: Low Stock Risks (out of stock count or low stock alerts)
  else if (outOfStockCount > 0 || lowStockCount > 0) {
    const milkItem = inventory.find(i => i.name.toLowerCase().includes('milk') && i.quantity <= i.minStockLevel);
    if (milkItem) {
      topConcernIssue = `Fresh milk stock is projected to run out in ${milkDaysToRunOut} days.`;
      topConcernImpact = "Potential risk of menu item shortages.";
    } else {
      topConcernIssue = "Key ingredients are running low on physical shelves.";
      topConcernImpact = "Potential risk of menu item shortages.";
    }
  }
  // Priority 6: Inventory Leakage
  else if (estimatedMonthlyLeakageValue > 50) {
    topConcernIssue = "Hidden inventory leakage was detected this month.";
    topConcernImpact = "This increases unaccounted shrinkage and directly reduces weekly revenue.";
  }

  // If no concern matched at all:
  if (!topConcernIssue) {
    topConcernIssue = "No Major Concerns Detected";
    topConcernImpact = "All business metrics and profit margins are performing securely within targets.";
  }

  const topConcernStr = `${topConcernIssue}\n${topConcernImpact}`;
  const topConcern = topConcernStr;

  return {
    lowStockCount,
    outOfStockCount,
    totalStockValue,
    avgRecipeConsistency,
    stockDeduction,
    alertsDeduction,
    operationalScore,
    calculatedHealthScore,
    businessHealthScoreValue,
    monthlyPortionLeakage,
    monthlyWasteLeakage,
    estimatedMonthlyLeakageValue,
    potentialMonthlySavingsValue,
    plansPricing,
    currentPlanCost,
    roiValue,
    roiFormatted,
    predictiveAlertCount,
    topConcern,
    predictiveAlerts,
    matchaOverpourPercent,
    matchaSupplierPriceHike,
    milkDaysToRunOut,
    currentFoodCostPercent,
    reconciliationDeduction
  };
}
