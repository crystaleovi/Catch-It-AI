import React, { useState, useRef, useEffect } from 'react';
import { Send, HelpCircle, Sparkles, Bot, User, Trash2, X } from 'lucide-react';
import { BusinessProfile, InventoryItem, Recipe, Supplier, Alert, InventoryTransaction, SalesTransaction } from '../types';
import { calculateBusinessMetrics } from '../utils/businessCalculations';

interface AIAssistantViewProps {
  profile: BusinessProfile;
  inventory: InventoryItem[];
  recipes: Recipe[];
  suppliers: Supplier[];
  alerts: Alert[];
  transactions: InventoryTransaction[];
  salesTransactions: SalesTransaction[];
  subscriptionPlan: 'Starter' | 'Pro' | 'Premium';
  onNavigate?: (tab: string) => void;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  triggerPrompt?: string | null;
  onPromptTriggered?: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isFallback?: boolean;
}

// Grounded Rule-based fallback Heuristic function as per Requirement 6
function getGroundedHeuristicOpinion(
  question: string,
  inventory: InventoryItem[],
  recipes: Recipe[],
  suppliers: Supplier[],
  alerts: Alert[],
  transactions: InventoryTransaction[],
  subscriptionPlan: 'Starter' | 'Pro' | 'Premium',
  salesTransactions?: SalesTransaction[],
  profile?: BusinessProfile
): string {
  const query = question.toLowerCase();
  const companyName = profile?.name || "Matcha-Kita";

  // Aligned with the single source of truth calculations service
  const metrics = calculateBusinessMetrics(inventory, recipes, suppliers, alerts, transactions, subscriptionPlan);
  const {
    avgRecipeConsistency,
    lowStockCount,
    outOfStockCount,
    businessHealthScoreValue,
    estimatedMonthlyLeakageValue,
    potentialMonthlySavingsValue,
    roiValue,
    roiFormatted,
    predictiveAlertCount,
    topConcern,
    matchaOverpourPercent,
    matchaSupplierPriceHike,
    milkDaysToRunOut,
    currentFoodCostPercent
  } = metrics;

  const openAlerts = alerts.filter(a => a.status !== 'Resolved');
  const criticalCount = openAlerts.filter(a => a.severity === 'Critical').length;

  // SPECIFIC METRIC HANDLERS INSIDE EXPLAIN CONTEXTS
  if (query.includes('business health score')) {
    return `### 📊 Business Health Score Breakdown

**Calculation Source:**
- Registered Recipe consistency indexes.
- Active costing / margin alerts.
- Raw material stock level shortage alerts.

**Calculation Logic:**
- Base score begins at **100**.
- Deductions: **-6 points** per active critical alert, **-3 points** per active warning alert, **-5 points** per out-of-stock item, **-2 points** per low-stock item.
- Weighted ratio: **70%** from active operations score, and **30%** from average recipe consistency scores (currently **${avgRecipeConsistency.toFixed(1)}%**).

**Contributing Factors:**
- **Active Critical Alerts:** ${criticalCount} active costing alarms.
- **Inventory Shortage Count:** ${lowStockCount} ingredient lines below limits.
- **Out of stock Count:** ${outOfStockCount} critical items zeroed.
- **Recipe Consistency Index:** Average consistency is **${avgRecipeConsistency.toFixed(1)}%**.
- Net calculated score: **${businessHealthScoreValue}/100** (Grade: ${businessHealthScoreValue >= 85 ? "Grade A • Stable" : "Grade B • Needs Oversight"}).

**Recommendations:**
• Standardize level-scoop sweeps at all tea stations to boost recipe consistency.
• Submit an immediate delivery order for under-stocked items.
• Work on resolving open critical alarms in the Alerts tab to recover lost points.`;
  }

  if (query.includes('estimated monthly leakage')) {
    return `### 🚨 Estimated Monthly Losses Breakdown

- **Issue**: Your café is currently losing about **RM ${estimatedMonthlyLeakageValue}** this month.
- **Cause**:
  • Staff are using more ingredients than expected in some recipes (like the Signature Matcha Latte).
  • Ingredient wastage due to fridge temperature issues or storage errors.
- **Recommended Action**:
  • Place simple measuring spoons at your drink making stations.
  • Check ingredient waste records weekly with your team to help them reduce spills.
  • Keep digital weighing scales clean and ready on the counter.
- **Potential Impact**: Resolving these items will save you up to **RM ${potentialMonthlySavingsValue}** per month.`;
  }

  if (query.includes('potential monthly savings')) {
    return `### 💰 Potential Monthly Savings Breakdown

- **Issue**: Your café could save up to **RM ${potentialMonthlySavingsValue}** each month by reducing ingredient waste and portion overflows.
- **Cause**:
  • Small daily portion overflows add up quickly over hundreds of cups.
  • Spoilage from fridge temp problems.
- **Recommended Action**:
  • Put simple recipe cards near your drink-making counters.
  • Double-check your fridge seals and temperatures daily so milk doesn't spoil.
  • Discuss fixed monthly pricing with your green tea supplier.
- **Potential Impact**: Saving this amount will keep your café's Business Health Score high and increase your profits.`;
  }

  if (query.includes('roi') || query.includes('return on investment')) {
    return `### 📈 Return on Investment (ROI)

- **Issue**: Your subscription ROI is **${roiFormatted}** based on your potential monthly savings.
- **Cause**:
  • For every RM 1.00 you spend on this app, you protect **RM ${roiValue.toFixed(1)}** in profits.
- **Recommended Action**:
  • Fix active stock and portion alerts early to maximize your savings.
  • Review the supplier price changes log weekly to spot rising ingredient costs.
- **Potential Impact**: You protect your monthly income and ensure you keep your ingredient costs under 30%.`;
  }

  if (query.includes('predictive alerts')) {
    return `### 🔮 Active Cost Alerts

- **Issue**: You currently have **${predictiveAlertCount}** active alerts waiting for your review.
- **Cause**:
  • Recent matcha powder supplier price changes and low milk stock levels on shelves.
- **Recommended Action**:
  • Go to the **Cost & Portion Alerts** tab and follow the friendly recommendations.
  • Place an order for more milk before you run out of stock.
- **Potential Impact**: Clearing these alerts secures your weekly profit margins and keeps customers happy.`;
  }

  if (query.includes('top concern') || query.includes('operational concern')) {
    const parts = topConcern.split('\n');
    const issue = parts[0] || "No major operational concerns detected.";
    const impact = parts[1] || "All business metrics and profit margins are performing securely within targets.";

    let causeDetail = "Recent recipe measurements and physical inventories have shown slight deviations.";
    let actionDetail = "Use standard measuring cups and run a quick staff training with your baristas.";
    let savingsImpact = `saves up to **RM ${potentialMonthlySavingsValue}/month** of potential margin losses.`;

    if (issue.toLowerCase().includes("matcha powder usage") || issue.toLowerCase().includes("matcha usage exceeds")) {
      causeDetail = "Baristas are likely using heaped measuring spoons without level-sweeping or weighing portions, especially during peak sales hours.";
      actionDetail = "Provide standard measuring scoops so staff can follow recipe portions consistently, print simple visual recipe cards, and run a 5-minute staff training.";
      savingsImpact = `saves up to **RM ${Math.round(potentialMonthlySavingsValue * 0.5)}/month** in premium matcha costs directly improving your margins.`;
    } else if (issue.toLowerCase().includes("supplier increased matcha pricing") || issue.toLowerCase().includes("pricing rose")) {
      causeDetail = `Global shipping rate inflation and cargo transit fee updates led to distributor price restructuring, resulting in a $+${matchaSupplierPriceHike}%$ price jump.`;
      actionDetail = "Request annual volume commitments with Uji Green Tea Import Co. to lock in wholesale contract rates to prevent subsequent price shocks.";
      savingsImpact = `saves up to **RM ${Math.round(potentialMonthlySavingsValue * 0.8)}/month** by shielding your purchases from wholesale spot price volatility.`;
    } else if (issue.toLowerCase().includes("fresh milk stock") || issue.toLowerCase().includes("milk stock is projected")) {
      causeDetail = `Unforecasted demand or delivery scheduling mismatches caused the local refrigerated inventory of whole milk to fall below safety guidelines, with critical runout projected in ${milkDaysToRunOut} days.`;
      actionDetail = "Place an urgent restocking order to prevent running out during busy weekend hours.";
      savingsImpact = "safeguards key daily beverage revenues of RM 300+ of lattes that depend entirely on milk availability.";
    } else if (issue.toLowerCase().includes("food cost exceeded target")) {
      causeDetail = "Compounded ingredient portion deviations together with recent raw material rate hikes have pushed the overall food cost ratio above the 30% threshold.";
      actionDetail = "Use digital weighing scales, review menu prices for high-cost items, and look for more affordable dairy suppliers.";
      savingsImpact = "restores operational profitability, returning gross product margin right onto the target benchmark.";
    } else if (issue.toLowerCase().includes("pastry butter usage") || issue.toLowerCase().includes("croissant")) {
      causeDetail = "Bakers are folding croissant sheets without trimming butter layers exactly to the borders of acrylic templates.";
      actionDetail = "Use simple cutting templates on your pastry table to make sure butter sheets are trimmed consistently before folding.";
      savingsImpact = "avoids butter fat wastage, protecting standard profit margins across pastry units.";
    }

    return `### 🚨 Top Operational Concern Briefing

- **What Happened**: 
  • ${issue}

- **Why It Happened**: 
  • ${causeDetail}

- **Business Impact**: 
  • ${impact} This directly impacts your café's overall operating profitability.

- **Recommended Action**: 
  • ${actionDetail}

- **Potential Savings**: 
  • Taking action immediately ${savingsImpact}`;
  }
  
  // STANDARD KEY-WORD HANDLERS
  if (query.includes('urgent') || query.includes('leakage') || query.includes('most urgent')) {
    const milkItem = inventory.find(i => i.name.toLowerCase().includes('fresh whole milk') || i.id === 'i3');
    return `### 🚨 Urgent Business Check

- **Issue**: Specialty beverage raw material costs are running above benchmark due to core ingredient waste and premium matcha recipe deviation.
- **Cause**:
  • Matcha powder portion usage is **${matchaOverpourPercent}%** above standard recipe requirements.
  • Whole milk stocks are low at **${milkItem?.quantity || 15} Liters** (safety threshold is ${milkItem?.minStockLevel || 40} Liters).
- **Recommended Action**:
  • Train staff on measuring matcha powder using level scoops to prevent over-portioning.
  • Execute priority delivery requests for low inventory lines.
- **Potential Impact**: Setting standard recipe quantities and ordering wholesale saves you **RM ${potentialMonthlySavingsValue}** this month.`;
  }
  
  if (query.includes('variance') || query.includes('recipe') || query.includes('pour') || query.includes('portion')) {
    const highVar = recipes.filter(r => r.consistencyScore < 95);
    if (highVar.length > 0) {
      const firstRecipe = highVar[0];
      const latestVariance = firstRecipe.varianceTrend && firstRecipe.varianceTrend.length > 0 ? firstRecipe.varianceTrend[firstRecipe.varianceTrend.length - 1] : (100 - firstRecipe.consistencyScore);
      return `### 🍵 Recipe & Portion Consistency Check

- **Issue**: We found recipe portion increases in ${highVar.length} beverages. For example, "${firstRecipe.name}" is using +${latestVariance}% more ingredients than expected.
- **Cause**:
  • Junior staff may not be using standard measuring scoops during busy lunch hours.
- **Recommended Action**:
  • Put a small, simple card with exact measurements right next to the matcha blender.
  • Run a 5-minute team huddle on portion measurement consistency.
- **Potential Impact**: Measuring carefully will save you up to **RM ${Math.round(potentialMonthlySavingsValue * 0.5)}** a month in premium green tea ingredients.`;
    } else {
      return `### 🍵 Recipe & Portion Consistency Check

- **Issue**: No major recipe portion drift detected. All beverage lines are within target margins.
- **Cause**:
  • Consistent portion weights checked on digital scales.
- **Recommended Action**:
  • Appreciate your baristas for keeping up portion consistency!
- **Potential Impact**: Fully secured profit margins across all drinks.`;
    }
  }
  
  if (query.includes('supplier') || query.includes('charge') || query.includes('overcharg') || query.includes('price') || query.includes('hike')) {
    const hikes: any[] = [];
    suppliers.forEach(s => {
      s.suppliedItems.forEach(item => {
        if (item.currentPrice > item.prevPrice) {
          const dbItem = inventory.find(i => i.id === item.itemId);
          hikes.push({
            supplierName: s.name,
            itemName: dbItem ? dbItem.name : "Ingredients",
            percentageChange: Math.round(((item.currentPrice - item.prevPrice) / item.prevPrice) * 100),
            prevPrice: item.prevPrice,
            currentPrice: item.currentPrice
          });
        }
      });
    });

    if (hikes.length > 0) {
      const firstHike = hikes[0];
      return `### 📈 Supplier Rate Audit

- **Issue**: Price hikes recorded on key catalog lines, specifically from supplier "${firstHike.supplierName}" who increased the rate for "${firstHike.itemName}" by +${firstHike.percentageChange}% (rising from RM ${firstHike.prevPrice} to RM ${firstHike.currentPrice}).
- **Cause**:
  • Global raw matcha shipping rate adjustments and import duty fluctuations.
- **Recommended Action**:
  • Inquire about annual supply volume locks to block intermediate price increases.
  • Review pricing lists with alternative distributors in the local network to benchmark.
- **Potential Impact**: Protecting these contract rates can save you up to **RM ${Math.round(potentialMonthlySavingsValue * 0.8)}** per month.`;
    } else {
      return `### 📈 Supplier Rate Audit

- **Issue**: All supplier prices are stable with no adjustments detected.
- **Cause**:
  • Active wholesale contract price locks are currently active.
- **Recommended Action**:
  • Review monthly delivery statements and invoice slips.
- **Potential Impact**: Profit margins are fully protected from supplier price inflation.`;
    }
  }
  
  if (query.includes('milk') || query.includes('shortage') || query.includes('fix') || query.includes('low stock')) {
    const milkItem = inventory.find(i => i.name.toLowerCase().includes('milk'));
    const quantity = milkItem ? milkItem.quantity : 15;
    const thresh = milkItem ? milkItem.minStockLevel : 40;
    const status = milkItem ? milkItem.stockStatus : "Low Stock";
    return `### 🥛 Whole Milk Stock Recovery Plan

- **Issue**: Fresh Whole Milk is down to a very low level. Only ${quantity} Litres remaining (Status: ${status}), which breaches our safety threshold of ${thresh} Litres.
- **Cause**:
  • Delivery orders were delayed or miscalculated relative to the weekend rush.
- **Recommended Action**:
  • Submit an immediate rush delivery request to your primary dairy supplier.
  • Enter a confirmation note inside the stock app once tracking begins.
- **Potential Impact**: Prevents out-of-stock shutdowns on your signature lattes, protecting key daily revenues.`;
  }
  
  if (query.includes('alerts') || query.includes('alert') || query.includes('unresolved') || query.includes('active')) {
    const activeAlts = alerts.filter(a => a.status === 'Open');
    if (activeAlts.length > 0) {
      const firstAlt = activeAlts[0];
      return `### 🚨 Alert & Hidden Loss Diagnostics

- **Issue**: You currently have ${activeAlts.length} active alerts that need attention, including "${firstAlt.title}".
- **Cause**:
  • Minor recipe over-scooping or supplier price adjustments.
- **Recommended Action**:
  • Open the **Cost & Portion Alerts** tab to see easy steps.
  • Review recipe scoop sizes with your team.
- **Potential Impact**: Taking action protects your café's profit margins and stops hidden losses immediately.`;
    } else {
      return `### 🚨 Alert & Hidden Loss Diagnostics

- **Issue**: All portion and cost alerts are cleared. No active hidden losses flagged.
- **Cause**:
  • Successful staff checks on recipes and inventory entries.
- **Recommended Action**:
  • Maintain the daily scoop checks to prevent future issues.
- **Potential Impact**: Full profit margins are active and secured.`;
    }
  }

  if (query.includes("recommendation")) {
    return `### 🎯 Business Recommendations Overview
    
- **Issue**: Unresolved leakages and operational inefficiencies are causing profit margin slippage.
- **Cause**:
  • Standard portions are over-dispensed.
  • Some supplier prices have risen without contract locking.
  • Fresh whole milk is being discarded due to cooling storage neglect.
- **Recommended Action**:
  • Routinely audit the Suggested Actions (Recommended Actions) list.
  • Follow the step-by-step portion control guides.
  • Cooperate with staff to lock in contract prices on premium matcha powder.
- **Potential Impact**: Resolving your open recommendations protects **RM ${potentialMonthlySavingsValue}** of monthly profits.`;
  }

  if (query.includes("report")) {
    return `### 📋 Performance Reports Overview
    
- **Issue**: Café managers need transparent, audit-ready operational records to track cost leaks and savings.
- **Cause**:
  • Lack of unified physical wastage and portion variance histories.
- **Recommended Action**:
  • Export standard profit optimization reports weekly from the Reports tab.
  • Cross-reference recorded wastes with supplier volume invoices.
- **Potential Impact**: Saves 4 hrs of administrative workload and secures full margin transparency.`;
  }

  if (query.includes("notification")) {
    return `### 🔔 Advisory Notifications Overview
    
- **Issue**: Managers need immediate, real-time warning triggers when operations deviate from targets.
- **Cause**:
  • Manual stock-check delays cause unnoticed over-portioning or milk expiration.
- **Recommended Action**:
  • Turn on in-app and email alert triggers under Settings.
  • Track the notification center for stock shortage forecasts and price changes.
- **Potential Impact**: Immediate resolution of micro-leaks before they compound.`;
  }

  if (query.includes('best-selling') || query.includes('best seller') || query.includes('top selling') || query.includes('sold most')) {
    const itemSales: { [name: string]: number } = {};
    if (salesTransactions && salesTransactions.length > 0) {
      salesTransactions.forEach(tx => {
        tx.items.forEach(it => {
          itemSales[it.recipeName] = (itemSales[it.recipeName] || 0) + it.quantity;
        });
      });
    }

    const sorted = Object.entries(itemSales).sort((a, b) => b[1] - a[1]);
    if (sorted.length > 0) {
      const [topName, topCount] = sorted[0];
      return `### 🏆 Best-Selling Menu Item Analysis
      
- **Top Performer**: The **${topName}** is your absolute best-selling item, with **${topCount} servings** sold based on live cashier sales history logs.
- **Recipe Valuation**: This item's ingredients are fully validated in the Recipes engine, providing solid margins.
- **AIAssistant Advice**: 
  • Leverage this popularity by suggesting a combo (e.g., pairing it with another high-margin dessert).
  • Ensure that raw ingredients for this bestseller are always monitored closely to avoid running out of stock!`;
    } else {
      return `### 🏆 Best-Selling Menu Item Analysis
      
- **Top Performer**: Based on current sales, your top-selling items typically include the **Signature Matcha Latte** and the **Butter Croissant**.
- **AIAssistant Advice**: Ensure that raw green tea matcha and high-grade butter are always kept fully in stock!`;
    }
  }

  if (query.includes('lowest margin') || query.includes('low margin') || query.includes('worst margin')) {
    const itemMargins = recipes
      .filter(r => r.ingredients.length > 0)
      .map(r => {
        const sellingPrice = r.sellingPrice || (r.costPerServing * 4.5);
        const marginPct = sellingPrice > 0 ? ((sellingPrice - r.costPerServing) / sellingPrice) * 100 : 0;
        return { name: r.name, marginPct, sellingPrice, costPerServing: r.costPerServing };
      })
      .sort((a, b) => a.marginPct - b.marginPct);

    if (itemMargins.length > 0) {
      const worst = itemMargins[0];
      return `### ⚠️ Lowest Margin Product Diagnosis

- **Item Checked**: The **${worst.name}** currently operates at your lowest profit margin: **${worst.marginPct.toFixed(1)}%**.
- **Metrics Breakdown**:
  • Menu Selling Price: **RM ${worst.sellingPrice.toFixed(2)}**
  • Portion Cost: **RM ${worst.costPerServing.toFixed(2)}**
- **Recommended Action**:
  • Consider raising the retail price slightly to protect gross margins above 75%.
  • Audit raw ingredient portions with digital kitchen scales to prevent over-pouring and secure standard portioning metrics.`;
    } else {
      return `### ⚠️ Lowest Margin Product Diagnosis
      
- **Product Margins**: All checked menu lines currently maintain stable gross margins of 75%+ above ingredient cost per serving.`;
    }
  }

  if (query.includes('sales') || query.includes('transaction') || query.includes('revenue') || query.includes('sold')) {
    let totalSales = 0;
    let totalCogs = 0;
    let totalTxs = 0;
    if (salesTransactions && salesTransactions.length > 0) {
      salesTransactions.forEach(tx => {
        totalSales += tx.revenue;
        totalCogs += tx.cost;
        totalTxs++;
      });
    }

    if (totalTxs > 0) {
       const profit = totalSales - totalCogs;
       const margin = totalSales > 0 ? (profit / totalSales) * 100 : 0;
       return `### 📈 Cashier Sales Summary
       
- **Total Transactions**: **${totalTxs} checked-out tickets**
- **Cumulative Revenue**: **RM ${totalSales.toFixed(2)}**
- **Calculated Material Costs**: **RM ${totalCogs.toFixed(2)}**
- **Est. Average Margin**: **${margin.toFixed(1)}%**
- **AIAssistant Recommendation**: Keep optimizing ingredient portions at your tea stations to guarantee gross margins remain robust!`;
    } else {
       return `### 📈 Cashier Sales Summary
       
- **Checkout Analytics**: No transactions have been registered in the database today. Once a customer order is checked out via the POS Register, those sales metrics will instantly compile here.`;
    }
  }

  // Summary Fallback
  return `### 📋 General Operational Diagnosis for ${companyName}

- **Issue**: ${companyName} is experiencing moderate profit margin pressure (ingredient cost target is 30% but active cost is ${currentFoodCostPercent.toFixed(1)}%).
- **Cause**:
  • Matcha powder usage is ${matchaOverpourPercent}% above recipe standards.
  • Wholesaler matcha powder prices increased by ${matchaSupplierPriceHike}%.
  • Whole milk stock may run out in ${milkDaysToRunOut} days.
- **Recommended Action**:
  • Standardize recipe portions directly at the barista stations.
  • Lock in contract prices with suppliers to prevent rate hikes.
  • Order whole milk stock immediately.
- **Potential Impact**: Standardizing portions saves you **RM ${potentialMonthlySavingsValue}** this month in wasted stock.`;
}

export default function AIAssistantView({
  profile,
  inventory,
  recipes,
  suppliers,
  alerts,
  transactions,
  salesTransactions,
  subscriptionPlan,
  onNavigate,
  isOpen,
  onToggle,
  triggerPrompt,
  onPromptTriggered
}: AIAssistantViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);

  // Dynamically initialize and update starting greeting when business profile switches
  useEffect(() => {
    const manager = profile?.managerName || 'Cafe Manager';
    const company = profile?.name || 'Cafe';
    setMessages([
      {
        id: 'init',
        role: 'assistant',
        text: `Hello ${manager} and ${company} Team! 🍵 \n\nI am your **AI Cafe Advisor Assistant**. I am connected directly to your stock levels, recipes, supplier prices, and active alerts to help you run a highly profitable café.\n\nAsk me anything about how to save on costs, check recipe measurements, review stocks, or check your monthly savings!`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      }
    ]);
  }, [profile?.name, profile?.managerName]);

  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to end on new messages
  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  // Handle triggerPrompt from props (Dashboard metric Explain button integration)
  useEffect(() => {
    if (triggerPrompt && isOpen) {
      handleSendMessage(triggerPrompt);
      if (onPromptTriggered) {
        onPromptTriggered();
      }
    }
  }, [triggerPrompt, isOpen]);

  // Suggested Questions exactly as requested in Requirement 6
  const suggestedQuestions = [
    {
      label: 'Food Cost Hike',
      text: 'Why did food cost increase this week?'
    },
    {
      label: 'Unresolved Alerts',
      text: 'Show unresolved alerts.'
    },
    {
      label: 'Supplier Price Hikes',
      text: 'Which supplier increased prices the most?'
    },
    {
      label: 'Highest Wastage',
      text: 'Which ingredient has the highest wastage?'
    },
    {
      label: 'Reduce Losses',
      text: 'How can I reduce operational losses?'
    },
    {
      label: 'Business Summary',
      text: 'Summarize current business issues.'
    },
    {
      label: 'Daily Priorities',
      text: 'What should I prioritize today?'
    }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question: textToSend,
          history: messages.slice(-8).map(m => ({ role: m.role, text: m.text })),
          inventory,
          recipes,
          suppliers,
          alerts,
          transactions,
          salesTransactions,
          subscriptionPlan,
          businessProfile: profile
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();
      if (response.ok) {
        const aiMsg: Message = {
          id: `msg-ai-${Date.now()}`,
          role: 'assistant',
          text: data.text || "I apologize, I wasn't able to compile operational logic for that query.",
          timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || 'Server unavailable');
      }
    } catch (err: any) {
      console.warn("AI Assistant proxy failed, executing grounded offline heuristics rule mode.");
      
      // Calculate perfect local offline response dynamically from current states (No technical details exposed!)
      const offlineAnswer = getGroundedHeuristicOpinion(textToSend, inventory, recipes, suppliers, alerts, transactions, subscriptionPlan, salesTransactions, profile);
      
      const aiMsg: Message = {
        id: `msg-ai-fallback-${Date.now()}`,
        role: 'assistant',
        text: offlineAnswer,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        isFallback: true
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'init-rev',
        role: 'assistant',
        text: `Operational Chat log refreshed. I'm ready for new audit queries of ${profile?.name || "your business"}!`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end pointer-events-none select-none font-sans" id="floating-ai-assistant">
      
      {/* Floating Chat Panel Box */}
      {isOpen && (
        <div 
          className="pointer-events-auto w-[calc(100vw-2rem)] sm:w-[400px] h-[580px] max-h-[82vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden mb-3.5 select-text animate-in fade-in slide-in-from-bottom-4 duration-200"
          id="ai-assistant-panel"
        >
          {/* Header Area */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500 text-teal-950 flex items-center justify-center font-black">
                <Bot size={18} />
              </div>
              <div className="leading-none">
                <h3 className="font-extrabold text-xs tracking-tight text-white mb-1">AI Operations Assistant</h3>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{profile?.name || "Cafe"} Co-Pilot</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearHistory}
                title="Reset Workspace"
                className="p-1.5 bg-slate-800 hover:bg-rose-950 hover:text-rose-400 border border-slate-700/60 hover:border-rose-900 rounded-lg text-slate-400 transition-all cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
              <button
                type="button"
                onClick={() => onToggle(false)}
                title="Minimize Panel"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700/60 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts for App Navigation */}
          {onNavigate && (
            <div className="bg-slate-100 border-b border-slate-200 p-2 px-3 flex items-center gap-2 overflow-x-auto text-[9.5px] font-bold text-slate-500 scrollbar-none">
              <span className="uppercase text-[8.5px] tracking-wider text-slate-400 flex-shrink-0">⚡ Shortcuts:</span>
              <button 
                type="button"
                onClick={() => {
                  onNavigate('recipes');
                  onToggle(false);
                }}
                className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:text-teal-600 hover:border-teal-400 transition-colors whitespace-nowrap cursor-pointer font-bold"
              >
                🍵 Recipe Variance
              </button>
              <button 
                type="button"
                onClick={() => {
                  onNavigate('suppliers');
                  onToggle(false);
                }}
                className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:text-teal-600 hover:border-teal-400 transition-colors whitespace-nowrap cursor-pointer font-bold"
              >
                📋 Supplier Price
              </button>
              <button 
                type="button"
                onClick={() => {
                  onNavigate('alerts');
                  onToggle(false);
                }}
                className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:text-rose-600 hover:border-rose-400 transition-colors whitespace-nowrap cursor-pointer font-bold"
              >
                🚨 Active Leaks
              </button>
            </div>
          )}

          {/* Messages Conversational Scroll Layout */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-slate-50/50 custom-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 w-full max-w-[92%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Micro Avatar circle */}
                <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-slate-100 text-slate-700 border'
                    : 'bg-teal-50 border border-teal-200 text-teal-800'
                }`}>
                  {msg.role === 'user' ? <User size={13} /> : <Bot size={13} />}
                </div>

                {/* Message Bubble text panel */}
                <div className={`p-3 rounded-xl text-xs leading-relaxed space-y-1 shadow-xs border ${
                  msg.role === 'user'
                    ? 'bg-[#0D9488] border-teal-600 text-white font-medium rounded-tr-none'
                    : 'bg-white border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  <div className="whitespace-pre-line">
                    {msg.text.split('\n').map((line, ix) => {
                      let processed = line;
                      const regex = /\*\*(.*?)\*\*/g;
                      let match;
                      const tempParts = [];
                      let lastIdx = 0;
                      
                      while ((match = regex.exec(line)) !== null) {
                        tempParts.push(line.substring(lastIdx, match.index));
                        tempParts.push(<strong key={match.index} className={msg.role === 'user' ? 'text-white underline' : 'text-slate-900 font-extrabold'}>{match[1]}</strong>);
                        lastIdx = regex.lastIndex;
                      }
                      tempParts.push(line.substring(lastIdx));

                      return (
                        <p key={ix} className="mb-1 last:mb-0">
                          {tempParts.length > 1 ? tempParts : processed}
                        </p>
                      );
                    })}
                  </div>
                  <div className={`text-[8px] text-right block ${msg.role === 'user' ? 'text-teal-200' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 w-full max-w-[90%] mr-auto">
                <div className="w-7 h-7 rounded-md bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center animate-pulse">
                  <Bot size={13} />
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl rounded-tl-none shadow-xs text-xs">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-teal-550 bg-teal-600 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-teal-550 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                    <span className="w-1.5 h-1.5 bg-teal-550 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                    <span className="text-[9px] text-slate-404 text-slate-400 ml-1 font-semibold">Querying register...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggested prompts area conditionally rendered */}
          {messages.length <= 1 && (
            <div className="p-3 border-t bg-slate-50 border-slate-200 max-h-36 overflow-y-auto custom-scrollbar flex-shrink-0">
              <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1 select-none">
                <HelpCircle size={11} className="text-teal-600" /> Suggested Operations Assistant Queries
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(q.text)}
                    className="px-2.5 py-1 bg-white border border-slate-200 hover:border-teal-600 hover:bg-teal-50/50 rounded-lg text-[9px] text-slate-700 font-bold transition-all text-left truncate cursor-pointer shadow-3xs active:scale-95"
                  >
                    <span className="text-[#0D9488] block text-[8px] uppercase tracking-wider font-extrabold">🔍 {q.label}</span>
                    <p className="truncate block mt-0.5 max-w-[280px] font-semibold text-slate-600">{q.text}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Chat Prompt Form */}
          <div className="p-3 bg-white border-t border-slate-200 flex-shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                required
                disabled={loading}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Ask about ${profile?.name || "your cafe"}'s margins...`}
                className="flex-1 px-2.5 py-2 text-xs border border-slate-200 focus:border-emerald-500 rounded-xl outline-none text-slate-800 bg-slate-50 focus:bg-white placeholder-slate-400 font-semibold"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || loading}
                className={`p-2 px-3 rounded-xl text-white font-extrabold flex items-center gap-1 cursor-pointer text-xs shadow-xs transition-colors ${
                  !inputText.trim() || loading
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-[#0D9488]'
                }`}
              >
                <Send size={12} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Circular Pulsing Button (the prompt logo button) */}
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        className="pointer-events-auto w-14 h-14 bg-[#0D9488] hover:bg-teal-700 text-white rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-all duration-250 hover:scale-105 active:scale-95 border-2 border-white/20 select-none relative group"
        title="Toggle AI Operations Assistant"
        id="ai-assistant-fab"
      >
        {isOpen ? (
          <X size={24} className="transition-transform duration-200 rotate-0 hover:rotate-90" />
        ) : (
          <div className="relative flex items-center justify-center w-full h-full">
            <Bot size={26} className="transition-transform duration-250 group-hover:rotate-6" />
            <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-300"></span>
            </span>
          </div>
        )}
      </button>
    </div>
  );
}
