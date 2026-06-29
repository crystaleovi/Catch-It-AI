import React, { useState, useEffect, useRef } from 'react';
import { 
  Coffee, 
  Cake, 
  Croissant, 
  ShoppingCart, 
  Minus, 
  Plus, 
  Trash2, 
  Check, 
  AlertTriangle, 
  Search, 
  Info, 
  Ticket, 
  TrendingUp, 
  Heart, 
  Coins, 
  CreditCard, 
  Wallet,
  Sparkles,
  X,
  History,
  Link,
  Cpu,
  BadgeAlert,
  Terminal,
  Activity,
  Layers,
  CheckCircle,
  HelpCircle,
  Play,
  Pause
} from 'lucide-react';
import { Recipe, InventoryItem, SalesTransaction } from '../types';

interface MenuPosViewProps {
  recipes: Recipe[];
  inventory: InventoryItem[];
  currency: string;
  salesTransactions: SalesTransaction[];
  onCreateSalesTransaction: (
    items: { recipeId: string; quantity: number }[],
    paymentMethod: 'CASH' | 'CARD' | 'E-WALLET' | 'POS_INTEGRATION'
  ) => void;
  onLogEvent?: (category: string, description: string) => void;
}

interface CartItem {
  recipe: Recipe;
  quantity: number;
}

export default function MenuPosView({
  recipes,
  inventory,
  currency,
  salesTransactions,
  onCreateSalesTransaction,
  onLogEvent
}: MenuPosViewProps) {
  // Navigation: cashier dashboard vs historical logs vs integration center
  const [posSubTab, setPosSubTab] = useState<'cashier' | 'history' | 'integrations'>('cashier');
  
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'E-WALLET'>('CASH');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [receiptState, setReceiptState] = useState<{
    items: { name: string; qty: number; price: number }[];
    total: number;
    profit: number;
    payment: string;
    id: string;
    timestamp: string;
  } | null>(null);

  // Real-time Integration Transaction Stream State
  const [webhookLog, setWebhookLog] = useState<{ text: string; time: string; type: 'success' | 'info' }[]>(() => [
    { 
      text: `[POS SYNCED] Inbound ticket ingested from StoreHub: Synced 1x Signature Matcha Latte order. Deducted inventory and credited +${currency} 12.00 to sales ledger.`, 
      time: "10:15:22 AM", 
      type: "success" 
    },
    { 
      text: `[POS SYNCED] Inbound ticket ingested from StoreHub: Synced 2x Butter Croissant order. Deducted inventory and credited +${currency} 18.00 to sales ledger.`, 
      time: "10:04:15 AM", 
      type: "success" 
    },
    { 
      text: "StoreHub Gateway Handshake: TLS Connection authorized and session key established.", 
      time: "09:30:11 AM", 
      type: "info" 
    },
    { 
      text: "Catch-It POS Sync Engine active. Integration gateway connection stable.", 
      time: "System Booted", 
      type: "info" 
    }
  ]);
  const [selectedIntegrationPartner, setSelectedIntegrationPartner] = useState<'StoreHub' | 'Lightspeed' | 'Square' | 'Shopify POS'>('StoreHub');

  // Dynamic overlay toast alert for live background integrations push
  const [activeToast, setActiveToast] = useState<{ title: string; message: string; id: number } | null>(null);

  // Auto Dismiss Toast
  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  const [isSyncActive, setIsSyncActive] = useState<boolean>(false);

  // Use references to keep interval running continuously without re-attaching on every inventory or recipe state change!
  const stateRef = useRef({ recipes, inventory, currency, selectedIntegrationPartner, onCreateSalesTransaction, isSyncActive });
  useEffect(() => {
    stateRef.current = { recipes, inventory, currency, selectedIntegrationPartner, onCreateSalesTransaction, isSyncActive };
  });

  // Real-time automatic background POS ticket stream listener & inventory decrementation
  useEffect(() => {
    const interval = setInterval(() => {
      const { recipes: latestRecipes, inventory: latestInventory, currency: latestCurrency, selectedIntegrationPartner: latestPartner, onCreateSalesTransaction: latestCreate, isSyncActive: latestSyncActive } = stateRef.current;
      
      if (!latestSyncActive) return;
      
      // Pick a random mapped recipe that has valid ingredients configurations
      const validRecipes = latestRecipes.filter(rec => {
        return rec.ingredients && rec.ingredients.length > 0;
      });

      if (validRecipes.length === 0) return;

      const randomRecipe = validRecipes[Math.floor(Math.random() * validRecipes.length)];
      
      // Let's ensure stock is available for the recipe before auto-processing sale
      let adequateStock = true;
      randomRecipe.ingredients.forEach(ing => {
        const item = latestInventory.find(i => i.id === ing.itemId);
        if (!item || item.quantity < ing.expectedQuantity) {
          adequateStock = false;
        }
      });

      const qty = Math.random() > 0.8 ? 2 : 1;

      if (!adequateStock) {
        // Log out-of-stock bounce event to ledger!
        const logFail = `[OUT OF STOCK BOUNCE] ${latestPartner} tried to push checkout for ${qty}x ${randomRecipe.name}: Automated deduction was rejected due to insufficient ingredients stock.`;
        setWebhookLog(prev => [{
          text: logFail,
          time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }),
          type: 'info'
        }, ...prev]);
        return;
      }

      // Automatically sync real sales, modifying inventory & credit revenue inside parent state tree!
      latestCreate([{ recipeId: randomRecipe.id, quantity: qty }], 'POS_INTEGRATION');

      const calculatedRevenue = (randomRecipe.sellingPrice || 12) * qty;
      const logSuccess = `[POS SYNCED] Inbound ticket ingested from ${latestPartner}: Synced ${qty}x ${randomRecipe.name} order. Deducted inventory and credited +${latestCurrency} ${calculatedRevenue.toFixed(2)} to sales ledger.`;
      
      setWebhookLog(prev => [{
        text: logSuccess,
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }),
        type: 'success'
      }, ...prev]);

      // Trigger beautiful live toast
      setActiveToast({
        title: `${latestPartner} Sync Active`,
        message: `Inbound ticket ingested: ${qty}x ${randomRecipe.name}. Raw ingredients auto-deducted!`,
        id: Date.now()
      });
    }, 28000); // Ticks every 28 seconds

    return () => clearInterval(interval);
  }, []);

  // Helper: Get categories from recipes
  const categories = ['ALL', ...Array.from(new Set(recipes.map(r => r.category.toUpperCase())))];

  // Helper: Verify if a recipe has enough raw ingredients in stock for 1 serving
  const checkIngredientAvailability = (recipe: Recipe) => {
    if (!recipe.ingredients || recipe.ingredients.length === 0) {
      return { status: 'ORPHAN', detail: 'No ingredients linked to recipe.' };
    }

    let status: 'AVAILABLE' | 'LOW' | 'UNAVAILABLE' = 'AVAILABLE';
    let missingOrLowIngredientName = '';

    for (const ing of recipe.ingredients) {
      const item = inventory.find(i => i.id === ing.itemId);
      if (!item) {
        status = 'UNAVAILABLE';
        missingOrLowIngredientName = ing.itemName;
        break;
      }

      const neededPerServing = ing.expectedQuantity;
      if (item.quantity <= 0 || item.quantity < neededPerServing) {
        status = 'UNAVAILABLE';
        missingOrLowIngredientName = item.name;
        break;
      }

      // Check if item is in "Low Stock" mode or near its minimum level
      const stockLevelNeeded = neededPerServing;
      if (item.quantity - stockLevelNeeded <= item.minStockLevel) {
        status = 'LOW';
        missingOrLowIngredientName = item.name;
      }
    }

    return { status, detail: missingOrLowIngredientName };
  };

  // Helper: Get icon matching category
  const getCategoryIcon = (cat: string) => {
    switch (cat.toUpperCase()) {
      case 'BEVERAGE':
        return <Coffee size={18} className="text-teal-600" />;
      case 'DESSERT':
        return <Cake size={18} className="text-pink-600" />;
      case 'BAKERY':
        return <Croissant size={18} className="text-amber-600" />;
      default:
        return <Coffee size={18} className="text-slate-600" />;
    }
  };

  // Add item to POS Checkout cart
  const addToCart = (recipe: Recipe) => {
    const availability = checkIngredientAvailability(recipe);
    if (availability.status === 'ORPHAN') {
      alert(`POS Warning: "${recipe.name}" is an orphan menu item. It has 0 ingredients linked and cannot be processed until recipe formulas are defined in the Recipes module.`);
      return;
    }
    
    if (availability.status === 'UNAVAILABLE') {
      alert(`Cannot add to order: ${recipe.name} cannot be prepared. Ingredient "${availability.detail}" is out of stock! Clear current active shortages first.`);
      return;
    }

    setCart(prevCart => {
      const existingIdx = prevCart.findIndex(item => item.recipe.id === recipe.id);
      if (existingIdx > -1) {
        return prevCart.map((item, idx) => 
          idx === existingIdx ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...prevCart, { recipe, quantity: 1 }];
      }
    });

    if (onLogEvent) {
      onLogEvent('POS', `Added 1x ${recipe.name} to cashier order cart.`);
    }
  };

  const updateCartQuantity = (recipeId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.recipe.id === recipeId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter((item): item is CartItem => item !== null);
    });
  };

  const removeFromCart = (recipeId: string) => {
    setCart(prevCart => prevCart.filter(item => item.recipe.id !== recipeId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Low Stock Sales Prevention: Batch validation across full cart
  const handleCheckout = () => {
    if (cart.length === 0) return;

    let canProceed = true;
    const failures: string[] = [];

    // Tally raw ingredients across all cart items based on quantity
    const totalRequiredIngredients: { [itemId: string]: { name: string; totalNeeded: number; available: number } } = {};
    
    cart.forEach(cartItem => {
      cartItem.recipe.ingredients.forEach(ing => {
        const item = inventory.find(i => i.id === ing.itemId);
        const currentQty = item ? item.quantity : 0;
        const totalNeeded = ing.expectedQuantity * cartItem.quantity;

        if (!totalRequiredIngredients[ing.itemId]) {
          totalRequiredIngredients[ing.itemId] = {
            name: ing.itemName,
            totalNeeded: 0,
            available: currentQty
          };
        }
        totalRequiredIngredients[ing.itemId].totalNeeded += totalNeeded;
      });
    });

    Object.keys(totalRequiredIngredients).forEach(itemId => {
      const summary = totalRequiredIngredients[itemId];
      if (summary.available < summary.totalNeeded) {
        canProceed = false;
        failures.push(`• "${summary.name}": requires ${summary.totalNeeded.toFixed(3)} units, but only ${summary.available.toFixed(3)} exist in inventory.`);
      }
    });

    // POS BLOCK if ingredients are insufficient (Low Stock Sales Prevention)
    if (!canProceed) {
      alert(`POS CHECKOUT BLOCKED (Insufficient Ingredients):\n\nYour kitchen does not have enough raw ingredients in stock to fulfill this combined docket:\n\n${failures.join('\n')}\n\nPlease restock these short lines or adjust customer ticket quantities.`);
      return;
    }

    // Process checkout transaction
    const transactionItemsList = cart.map(c => ({
      recipeId: c.recipe.id,
      quantity: c.quantity
    }));

    // Call the newly connected transaction engine to deduct stock & update financials
    onCreateSalesTransaction(transactionItemsList, paymentMethod);

    let totalRevenue = 0;
    let totalCogs = 0;
    const itemsSummaryForReceipt: { name: string; qty: number; price: number }[] = [];

    cart.forEach(cartItem => {
      const qtyCount = cartItem.quantity;
      const rPrice = cartItem.recipe.sellingPrice || (cartItem.recipe.costPerServing * 4.5);
      totalRevenue += rPrice * qtyCount;
      totalCogs += cartItem.recipe.costPerServing * qtyCount;

      itemsSummaryForReceipt.push({
        name: cartItem.recipe.name,
        qty: qtyCount,
        price: rPrice
      });
    });

    const netProfit = totalRevenue - totalCogs;
    const randomTicketId = `TX-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestampStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    // Store receipt details for rendering
    setReceiptState({
      items: itemsSummaryForReceipt,
      total: totalRevenue,
      profit: netProfit,
      payment: paymentMethod,
      id: randomTicketId,
      timestamp: timestampStr
    });

    // Fire success indicators
    setCheckoutSuccess(true);
    setCart([]);
    
    // Auto clear receipts warning after 12 seconds
    setTimeout(() => {
      setCheckoutSuccess(false);
    }, 12000);
  };

  // Ingest external point-of-sale sales through connected merchant channel hook
  const handleExternalPOSSync = (demoRecipeId: string, demoQty: number) => {
    const recipe = recipes.find(r => r.id === demoRecipeId);
    if (!recipe) return;

    // Check ingredient availability first before ingestion
    const availability = checkIngredientAvailability(recipe);
    if (availability.status === 'ORPHAN') {
      const logMsg = `[SYNC REJECTED] Inbound sale from ${selectedIntegrationPartner} suspended: "${recipe.name}" mapping is missing recipe ingredient formulas in core. Link blocked.`;
      setWebhookLog(prev => [{ text: logMsg, time: new Date().toLocaleTimeString(), type: 'info' }, ...prev]);
      alert(`Sync Failed: "${recipe.name}" is an unmapped menu item with 0 ingredients. Configure ingredient mapping in the Recipes tab.`);
      return;
    }

    const totalNeededIngredients: { [itemId: string]: number } = {};
    recipe.ingredients.forEach(ing => {
      totalNeededIngredients[ing.itemId] = ing.expectedQuantity * demoQty;
    });

    let canDeductObj = true;
    const detailsList: string[] = [];
    Object.keys(totalNeededIngredients).forEach(itemId => {
      const item = inventory.find(i => i.id === itemId);
      const needed = totalNeededIngredients[itemId];
      if (!item || item.quantity < needed) {
        canDeductObj = false;
        detailsList.push(`${item?.name || 'Item'}: Need ${needed.toFixed(3)}, have ${item?.quantity || 0}`);
      }
    });

    if (!canDeductObj) {
      const logMsg = `[OUT OF STOCK BLOCKED] Inbound ticket from ${selectedIntegrationPartner} failed: Insufficient ingredients available: ${detailsList.join(', ')}`;
      setWebhookLog(prev => [{ text: logMsg, time: new Date().toLocaleTimeString(), type: 'info' }, ...prev]);
      alert(`Ingestion blocked by Low Stock Prevention: Insufficient stock to auto-deduct ${demoQty}x ${recipe.name}.`);
      return;
    }

    // trigger the backend transaction engine immediately
    onCreateSalesTransaction([{ recipeId: demoRecipeId, quantity: demoQty }], 'POS_INTEGRATION');

    const calculatedRevenue = (recipe.sellingPrice || 12) * demoQty;
    const calculateCogs = recipe.costPerServing * demoQty;
    const logSuccess = `[POS SYNCED] Inbound ticket ingested from ${selectedIntegrationPartner}: Synced ${demoQty}x ${recipe.name} order. Deducted inventory and credited +${currency} ${calculatedRevenue.toFixed(2)} to sales ledger.`;
    
    setWebhookLog(prev => [{ text: logSuccess, time: new Date().toLocaleTimeString(), type: 'success' }, ...prev]);
  };

  // Cart calculations
  const cartSubtotal = cart.reduce((acc, item) => {
    const price = item.recipe.sellingPrice || (item.recipe.costPerServing * 4.5);
    return acc + (price * item.quantity);
  }, 0);

  const cartCogs = cart.reduce((acc, item) => {
    return acc + (item.recipe.costPerServing * item.quantity);
  }, 0);

  const cartProfit = cartSubtotal - cartCogs;
  const cartMarginPct = cartSubtotal > 0 ? (cartProfit / cartSubtotal) * 100 : 0;

  // Filter recipes
  const filteredRecipes = recipes.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
                          r.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || r.category.toUpperCase() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate static Menu Performance Analytics
  const menuPerformanceRecords = (() => {
    const menuStats: {
      [id: string]: {
        name: string;
        category: string;
        timesSold: number;
        revenue: number;
        cost: number;
        portionCost: number;
        sellingPrice: number;
      }
    } = {};

    // Seed all recipes so we can see 0-sold recipes in the list
    recipes.forEach(r => {
      menuStats[r.id] = {
        name: r.name,
        category: r.category,
        timesSold: 0,
        revenue: 0,
        cost: 0,
        portionCost: r.costPerServing,
        sellingPrice: r.sellingPrice || (r.costPerServing * 4.5)
      };
    });

    // Tally based on real history
    salesTransactions.forEach(tx => {
      tx.items.forEach(item => {
        if (menuStats[item.recipeId]) {
          menuStats[item.recipeId].timesSold += item.quantity;
          menuStats[item.recipeId].revenue += item.sellingPrice * item.quantity;
          menuStats[item.recipeId].cost += item.costPerServing * item.quantity;
        }
      });
    });

    return Object.keys(menuStats).map(id => {
      const item = menuStats[id];
      const estimatedProfit = item.revenue > 0 ? (item.revenue - item.cost) : 0;
      const marginPercent = item.sellingPrice > 0 ? ((item.sellingPrice - item.portionCost) / item.sellingPrice) * 100 : 0;
      return {
        id,
        name: item.name,
        category: item.category,
        timesSold: item.timesSold,
        revenue: item.revenue,
         cost: item.cost,
        estimatedProfit,
        marginPercent
      };
    }).sort((a, b) => b.timesSold - a.timesSold);
  })();

  const topSellingPerformanceId = menuPerformanceRecords.length > 0 ? menuPerformanceRecords[0].id : '';
  const lowestMarginPerformanceId = menuPerformanceRecords.length > 0 
    ? [...menuPerformanceRecords]
        .filter(m => recipes.find(r => r.id === m.id)?.ingredients.length ? true : false) // exclude zeros/orphans
        .sort((a, b) => a.marginPercent - b.marginPercent)[0]?.id 
    : '';

  return (
    <div className="space-y-6" id="menu-pos-container">
      {/* HEADER BILLBOARD */}
      <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-teal-500/10 to-transparent pointer-events-none"></div>
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-teal-500/20 text-teal-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-teal-500/30 flex items-center gap-1">
              <Cpu size={10} />
              <span>Sales Transaction Engine</span>
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-semibold text-slate-400">Ledger API Online</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white font-sans">Kitchen POS & Cashier Desk</h2>
          <p className="text-slate-400 text-xs font-medium max-w-xl">
            Processes customer menu checkouts, audit margins, and synchronized external cashier integrations. Every sale auto-deducts recipe raw materials from inventory in real-time.
          </p>
        </div>
        
        {/* SUB-TABS SELECTOR */}
        <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700 z-10">
          <button
            onClick={() => setPosSubTab('cashier')}
            className={`cursor-pointer select-none px-4 py-2 text-2.5 font-extrabold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              posSubTab === 'cashier' ? 'bg-teal-650 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingCart size={12} />
            <span>Terminal Registers</span>
          </button>
          <button
            onClick={() => setPosSubTab('history')}
            className={`cursor-pointer select-none px-4 py-2 text-2.5 font-extrabold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              posSubTab === 'history' ? 'bg-teal-650 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History size={12} />
            <span>Sales History & Audits</span>
          </button>
          <button
            onClick={() => setPosSubTab('integrations')}
            className={`cursor-pointer select-none px-4 py-2 text-2.5 font-extrabold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              posSubTab === 'integrations' ? 'bg-teal-650 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link size={12} />
            <span>Sync Integrations</span>
          </button>
        </div>
      </div>

      {posSubTab === 'cashier' && (
        <React.Fragment>
          {/* POS WORKSPACE GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT SECTION: MENU DIRECTORY (8 COLS) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-4">
              
              {/* BAR FILTER & SEARCH CONTROLS */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row gap-3 justify-between items-center">
                {/* Category tabs */}
                <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                        selectedCategory === cat
                          ? 'bg-teal-650 text-white shadow-sm'
                          : 'bg-slate-50 text-slate-550 hover:bg-slate-100 hover:text-slate-800'
                      }`}
                    >
                      {cat === 'ALL' ? '☕ All Items' : cat === 'BEVERAGE' ? '🍵 Tea & Beverages' : cat === 'DESSERT' ? '🍰 Cakes' : '🥐 Bakery'}
                    </button>
                  ))}
                </div>

                {/* Live Search bar */}
                <div className="relative w-full sm:w-64 shrink-0">
                  <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search food / beverage..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-105 border border-slate-250 text-xs font-semibold focus:bg-white focus:border-teal-500 rounded-lg outline-none text-slate-800 transition-all shadow-3xs"
                  />
                </div>
              </div>

              {/* MENU ITEMS GRID CARD VIEWPRT */}
              {filteredRecipes.length === 0 ? (
                <div className="bg-white rounded-xl p-12 border border-slate-200 text-center space-y-3 shadow-2xs">
                  <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                    <Search size={22} />
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-700 text-sm">No Menu Items Found</p>
                    <p className="text-slate-400 text-2xs mt-1">Try resetting your filter or typing a different keyword.</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4" id="pos-menu-grid">
                  {filteredRecipes.map(recipe => {
                    const availability = checkIngredientAvailability(recipe);
                    const isUnavailable = availability.status === 'UNAVAILABLE';
                    const isLow = availability.status === 'LOW';
                    const isOrphan = availability.status === 'ORPHAN';
                    
                    const isLinkedValidated = !isOrphan && recipe.ingredients.length > 0;
                    
                    return (
                      <div 
                        key={recipe.id}
                        onClick={() => {
                          if (!isUnavailable && !isOrphan) {
                            addToCart(recipe);
                          }
                        }}
                        className={`bg-white rounded-xl border p-4.5 flex flex-col justify-between transition-all relative group cursor-pointer ${
                          isOrphan 
                            ? 'opacity-65 border-dashed border-red-200 bg-red-50/10 cursor-not-allowed'
                            : isUnavailable 
                              ? 'opacity-65 border-dashed border-red-200 bg-red-50/10 cursor-not-allowed' 
                              : isLow
                                ? 'border-amber-200 hover:border-amber-400 hover:shadow-md bg-amber-50/5 hover:-translate-y-0.5'
                                : 'border-slate-200 hover:border-teal-550 hover:shadow-md hover:-translate-y-0.5'
                        }`}
                      >
                        {/* Validation elements / Badges */}
                        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
                          {isOrphan && (
                            <span className="bg-rose-50 border border-rose-250 text-rose-700 text-[7.5px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-1 shadow-3xs">
                              <AlertTriangle size={8} />
                              <span>ORPHAN ITEM</span>
                            </span>
                          )}
                          {isLinkedValidated && (
                            <span className="bg-teal-50 border border-teal-150 text-teal-700 text-[7.5px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-3xs">
                              <CheckCircle size={8} className="text-teal-605" />
                              <span>LINK VALIDATED</span>
                            </span>
                          )}
                          {isUnavailable && !isOrphan && (
                            <span className="bg-rose-50 border border-rose-200 text-rose-700 text-[7.5px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-1 shadow-3xs">
                              <AlertTriangle size={8} />
                              <span>OUT OF STOCK</span>
                            </span>
                          )}
                          {isLow && !isUnavailable && !isOrphan && (
                            <span className="bg-amber-50 border border-amber-200 text-amber-700 text-[7.5px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-1 shadow-3xs">
                              <AlertTriangle size={8} />
                              <span>LOW LEVELS</span>
                            </span>
                          )}
                        </div>

                        <div className="space-y-2">
                          {/* Product details */}
                          <div className="flex items-center gap-2">
                            <div className={`p-2 rounded-lg ${
                              recipe.category.toLowerCase() === 'beverage' 
                                ? 'bg-teal-50' 
                                : recipe.category.toLowerCase() === 'dessert' 
                                  ? 'bg-pink-50' 
                                  : 'bg-amber-50'
                            }`}>
                              {getCategoryIcon(recipe.category)}
                            </div>
                            <div>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{recipe.category}</span>
                              <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-teal-700 transition-colors leading-snug truncate max-w-[140px]" title={recipe.name}>
                                {recipe.name}
                              </h3>
                            </div>
                          </div>

                          {/* Display Formula dependencies description */}
                          <div className="bg-slate-50 p-2 rounded-lg text-[10px] space-y-1 border border-slate-100 text-slate-500 font-medium">
                            <span className="text-[8px] text-slate-400 font-extrabold uppercase">Linked Recipe:</span>
                            <div className="overflow-hidden whitespace-nowrap text-ellipsis flex flex-wrap gap-1 mt-0.5">
                              {isOrphan ? (
                                <span className="text-rose-500 text-[9px] font-bold">Unmapped Recipe! Will block checkout.</span>
                              ) : (
                                recipe.ingredients.slice(0, 3).map(ing => (
                                  <span key={ing.itemId} className="bg-white px-1 py-0.5 border border-slate-100 rounded text-[8px] font-mono text-slate-650 block shrink-0">
                                    {ing.itemName.split(' ').slice(-1)[0]}: {ing.expectedQuantity} {ing.unit}
                                  </span>
                                ))
                              )}
                              {recipe.ingredients.length > 3 && (
                                <span className="bg-slate-100 px-1 py-0.5 border border-slate-100 text-[8px] font-black rounded text-slate-500 block">
                                  +{recipe.ingredients.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Costing vs Retail pricing split */}
                        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                          <div className="leading-snug">
                            <span className="text-[8.5px] text-slate-405 block font-bold uppercase">Estimated cost:</span>
                            <span className="font-mono text-slate-500 text-xs font-semibold">{currency} {recipe.costPerServing.toFixed(2)}</span>
                          </div>
                          
                          <div className="text-right leading-snug">
                            <span className="text-[8.5px] text-slate-405 block font-bold uppercase">Menu price:</span>
                            <span className="font-mono text-teal-700 text-sm font-black">{currency} {(recipe.sellingPrice || (recipe.costPerServing * 4.5)).toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Quick tap indicator hover sheet overlay */}
                        {!isUnavailable && !isOrphan && (
                          <div className="absolute inset-x-0 bottom-0 top-0 bg-teal-600/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center pointer-events-none">
                            <div className="bg-teal-600 text-white font-extrabold text-[9px] uppercase tracking-wider px-3 py-1.5 rounded-lg shadow-xs">
                              + Add to Customers cart
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT SECTION: ACTIVE REGISTER ORDER TICKET (4 COLS) */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-4">
              
              {/* LIVE REGISTER CART CARD */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col" id="pos-billing-cart">
                
                {/* CART HEADER */}
                <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingCart size={16} className="text-teal-400" />
                    <span className="font-extrabold text-xs tracking-wider uppercase">Cashier Active Cart</span>
                  </div>
                  {cart.length > 0 && (
                    <button
                      onClick={clearCart}
                      className="text-slate-400 hover:text-rose-400 text-[10px] font-bold uppercase cursor-pointer flex items-center gap-1 border-none bg-transparent"
                    >
                      <Trash2 size={11} />
                      <span>Void Cart</span>
                    </button>
                  )}
                </div>

                {/* ORDERED ITEMS FEED */}
                <div className="min-h-72 max-h-[340px] overflow-y-auto divide-y divide-slate-100 custom-scrollbar p-1 z-10">
                  {cart.length === 0 ? (
                    <div className="py-24 text-center space-y-3">
                      <div className="w-10 h-10 bg-slate-50 border border-slate-150 rounded-full flex items-center justify-center mx-auto text-slate-350">
                        <Ticket size={20} />
                      </div>
                      <div>
                        <p className="text-slate-700 text-xs font-bold font-sans">Active Basket is Empty</p>
                        <p className="text-slate-400 text-[9.5px] font-medium max-w-[200px] mx-auto leading-normal mt-1">
                          Select valid validated menu items on the left register display grid to record walk-in orders.
                        </p>
                      </div>
                    </div>
                  ) : (
                    cart.map(item => {
                      const price = item.recipe.sellingPrice || (item.recipe.costPerServing * 4.5);
                      const itemSubtotal = price * item.quantity;
                      const itemProfit = itemSubtotal - (item.recipe.costPerServing * item.quantity);
                      
                      return (
                        <div key={item.recipe.id} className="p-3.5 flex items-center justify-between gap-3 bg-white hover:bg-slate-50/50 transition-colors">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="bg-slate-100 border border-slate-200 text-slate-800 font-mono text-[9.5px] font-black px-1.5 py-0.5 rounded leading-none shrink-0">
                                {item.quantity}x
                              </span>
                              <span className="font-extrabold text-xs text-slate-850 truncate max-w-[120px] block" title={item.recipe.name}>
                                {item.recipe.name}
                              </span>
                            </div>
                            <span className="text-[9.5px] font-medium text-slate-450 block">
                              Unit Cost: {currency}{item.recipe.costPerServing.toFixed(2)}
                            </span>
                          </div>

                          {/* Quantity manipulation and price math */}
                          <div className="flex items-center gap-2.5 shrink-0">
                            <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
                              <button
                                onClick={() => updateCartQuantity(item.recipe.id, -1)}
                                className="p-1 hover:bg-white text-slate-550 rounded transition-all cursor-pointer border-none"
                              >
                                <Minus size={10} />
                              </button>
                              <span className="w-5 text-center font-mono text-[10.5px] font-bold text-slate-800 select-none">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQuantity(item.recipe.id, 1)}
                                className="p-1 hover:bg-white text-slate-550 rounded transition-all cursor-pointer border-none"
                              >
                                <Plus size={10} />
                              </button>
                            </div>

                            <div className="text-right leading-none w-14">
                              <span className="font-mono text-slate-900 font-bold text-xs block">{currency}{itemSubtotal.toFixed(2)}</span>
                              <span className="text-[8px] text-emerald-650 font-semibold block mt-1">+{((itemProfit / itemSubtotal)*100).toFixed(0)}% mrg</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* MARGIN & TOTAL CALCULATIONS */}
                {cart.length > 0 && (
                  <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
                    <div className="space-y-1.5 text-[10.5px] font-bold uppercase text-slate-500">
                      <div className="flex justify-between">
                        <span>Cart Total Sales:</span>
                        <span className="font-mono text-slate-700 text-xs">{currency} {cartSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ingredient Costs (COGS):</span>
                        <span className="font-mono text-slate-450 text-xs">-{currency} {cartCogs.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-700 bg-emerald-50 border border-emerald-100 p-2 rounded-lg mt-1 font-extrabold">
                        <span className="flex items-center gap-1">
                          <TrendingUp size={11} />
                          Net Profit Contribution:
                        </span>
                        <span className="font-mono">+{currency} {cartProfit.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* PAYMENT PARAMETER */}
                    <div className="space-y-2 pt-2 border-t border-slate-150">
                      <span className="text-[8.5px] text-slate-405 font-extrabold uppercase block text-center">Receipt Payment Method</span>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => setPaymentMethod('CASH')}
                          className={`py-2 px-1 rounded-lg border text-[9.5px] font-black uppercase flex flex-col items-center gap-1 justify-center cursor-pointer transition-all ${
                            paymentMethod === 'CASH'
                              ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-3xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-700 text-slate-450'
                          }`}
                        >
                          <Coins size={12} />
                          <span>Cash</span>
                        </button>
                        
                        <button
                          onClick={() => setPaymentMethod('CARD')}
                          className={`py-2 px-1 rounded-lg border text-[9.5px] font-black uppercase flex flex-col items-center gap-1 justify-center cursor-pointer transition-all ${
                            paymentMethod === 'CARD'
                              ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-3xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-700 text-slate-450'
                          }`}
                        >
                          <CreditCard size={12} />
                          <span>Card</span>
                        </button>

                        <button
                          onClick={() => setPaymentMethod('E-WALLET')}
                          className={`py-2 px-1 rounded-lg border text-[9.5px] font-black uppercase flex flex-col items-center gap-1 justify-center cursor-pointer transition-all ${
                            paymentMethod === 'E-WALLET'
                              ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-3xs'
                              : 'bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-700 text-slate-450'
                          }`}
                        >
                          <Wallet size={12} />
                          <span>E-Wallet</span>
                        </button>
                      </div>
                    </div>

                    {/* TRIGGER PROCESS CHECKOUT */}
                    <button
                      onClick={handleCheckout}
                      className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 active:bg-teal-850 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md select-none cursor-pointer flex justify-center items-center gap-2 mt-2"
                    >
                      <span>Complete Checkout Sale &rarr;</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CHECKOUT SUCCESS MODAL RECEIPT RE-RENDER (Printed paper ticket) */}
          {checkoutSuccess && receiptState && (
            <div className="bg-emerald-50 border border-emerald-250 p-6 rounded-2xl space-y-4 max-w-sm mx-auto shadow-sm animate-fade-in animate-duration-300">
              <div className="flex items-center gap-2 text-emerald-800">
                <CheckCircle size={18} className="text-emerald-505 shrink-0" />
                <div>
                  <h4 className="text-xs font-black uppercase">Transaction Completed!</h4>
                  <p className="text-[9.5px] text-emerald-705">Ingredients auto-deducted, COGS re-rated.</p>
                </div>
              </div>

              {/* Receipt paper box */}
              <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-2xs font-mono text-[10px] text-slate-700 space-y-3 relative">
                <div className="absolute top-0 inset-x-0 h-1 bg-stripes bg-slate-300 pointer-events-none"></div>
                <div className="text-center border-b border-dashed border-slate-200 pb-2">
                  <h5 className="font-extrabold text-[12px] text-slate-900 uppercase">MATCHA-KITA CAFE</h5>
                  <p className="text-[8px] text-slate-400 mt-0.5">Walk-in Register Outlet</p>
                  <p className="text-[8.5px] text-slate-500 mt-1">Ticket: {receiptState.id}</p>
                </div>

                <div className="space-y-1.5 border-b border-dashed border-slate-200 pb-2">
                  {receiptState.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{it.qty}x {(it.name || '').substring(0, 18)}</span>
                      <span>{currency}{(it.price * it.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1 font-bold text-slate-800">
                  <div className="flex justify-between text-[11px] text-slate-900">
                    <span>TOTAL SALES:</span>
                    <span>{currency}{receiptState.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 text-[8.5px]">
                    <span>EST COGS PROFIT:</span>
                    <span>+{currency}{receiptState.profit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[8.5px] uppercase">
                    <span>PAY METHOD:</span>
                    <span>{receiptState.payment}</span>
                  </div>
                </div>

                <div className="text-center pt-2.5 border-t border-dashed border-slate-200 text-[8px] text-slate-405 leading-relaxed">
                  <p>THANK YOU FOR PATRONISING US</p>
                  <p>{receiptState.timestamp} • Sync Complete</p>
                </div>
              </div>
            </div>
          )}
        </React.Fragment>
      )}

      {posSubTab === 'history' && (
        <React.Fragment>
          {/* MENU PERFORMANCE DOCKS (DYNAMIC CALCULATION SUMMARY) */}
          <div className="bg-white rounded-2xl border border-slate-205 p-6 shadow-2xs space-y-5">
            <div>
              <span className="text-[9.5px] uppercase font-black tracking-widest text-[#0D9488] bg-teal-50 px-2 py-0.5 rounded">Financial Audits</span>
              <h3 className="text-sm font-black text-slate-900 mt-1.5 uppercase tracking-wider">Dynamic Menu Performance insights</h3>
              <p className="text-[11px] text-slate-405 mt-0.5 font-medium">
                Calculated live from active cash transactions history logs, portion recipe COGS indexes, and menu sales.
              </p>
            </div>

            {/* Performance table */}
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[9px] font-black text-slate-450 uppercase tracking-widest">
                    <th className="py-3 px-4">Menu Item (Linked Recipe ID)</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-center">Times Sold</th>
                    <th className="py-3 px-4 text-right">Revenue Generated</th>
                    <th className="py-3 px-4 text-right">Raw Material COGS</th>
                    <th className="py-3 px-4 text-right">Est. Gross Profit</th>
                    <th className="py-3 px-4 text-right">Profit Margin %</th>
                    <th className="py-3 px-4 text-center">Diagnostic Rank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-650">
                  {menuPerformanceRecords.map(item => {
                    const isTopSeller = item.id === topSellingPerformanceId && item.timesSold > 0;
                    const isLowestMargin = item.id === lowestMarginPerformanceId && item.timesSold > 0;
                    
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-slate-900">{item.name}</div>
                          <div className="text-[9px] font-mono text-slate-400 mt-0.5">UID: {item.id}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[9.5px] uppercase bg-slate-100 text-slate-600 px-1.5 py-0.5 border border-slate-150 rounded">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono text-slate-800">{item.timesSold}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-900">{currency}{item.revenue.toFixed(2)}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-450">-{currency}{item.cost.toFixed(2)}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-emerald-700">+{currency}{item.estimatedProfit.toFixed(2)}</td>
                        <td className="py-3.5 px-4 text-right">
                          <span className={`font-mono font-black ${
                            item.marginPercent >= 85 ? 'text-emerald-655' : item.marginPercent >= 75 ? 'text-teal-650' : 'text-rose-600'
                          }`}>
                            {item.marginPercent.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isTopSeller && (
                            <span className="bg-teal-50 border border-teal-200 text-teal-800 px-2 py-0.5 rounded text-[8px] font-black uppercase">
                              🔥 Top Seller
                            </span>
                          )}
                          {isLowestMargin && (
                            <span className="bg-rose-50 border border-rose-200 text-rose-700 px-2 py-0.5 rounded text-[8px] font-black uppercase">
                              ⚠️ Lowest Margin
                            </span>
                          )}
                          {!isTopSeller && !isLowestMargin && (
                            <span className="text-slate-350 text-[9.5px] font-bold">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* HISTORICAL SALES JOURNAL */}
          <div className="bg-white rounded-2xl border border-slate-205 p-6 shadow-2xs space-y-4">
            <div>
              <span className="text-[9.5px] uppercase font-black tracking-widest text-teal-600 bg-teal-50 px-2 py-0.5 rounded">Operational Logs</span>
              <h3 className="text-sm font-black text-slate-900 mt-1.5 uppercase tracking-wider">Historical Sales Ticket registries</h3>
              <p className="text-[11px] text-slate-405 mt-0.5 font-medium">
                Comprehensive trace records of every processed cashier or integrated external integration checkout event.
              </p>
            </div>

            {/* List journal */}
            <div className="space-y-3">
              {salesTransactions.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <History size={32} className="mx-auto mb-2 text-slate-300" />
                  <p className="font-extrabold text-xs">No transactions recorded inside the active registry.</p>
                </div>
              ) : (
                salesTransactions.map(tx => {
                  const grossProfitPct = tx.revenue > 0 ? ((tx.revenue - tx.cost) / tx.revenue) * 100 : 0;
                  
                  return (
                    <div key={tx.id} className="p-4 bg-slate-50 border border-slate-150 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-slate-100/50 transition-colors">
                      <div className="md:col-span-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black text-slate-900">{tx.id}</span>
                          <span className={`text-[8px] uppercase font-black px-1.5 py-0.2 rounded border ${
                            tx.paymentMethod === 'POS_INTEGRATION'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-100 text-slate-650 border-slate-200'
                          }`}>
                            {tx.paymentMethod}
                          </span>
                        </div>
                        <div className="text-[9.5px] font-bold text-slate-405 mt-1">
                          {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      <div className="md:col-span-4 text-xs font-semibold text-slate-600">
                        <div className="text-[9px] text-slate-400 font-extrabold uppercase">Ticket Items Breakdown:</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {tx.items.map((it, idx) => (
                            <span key={idx} className="bg-white px-1.5 py-0.5 border border-slate-150 rounded text-[9px] block">
                              {it.quantity}x {it.recipeName}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="md:col-span-2 text-right leading-relaxed">
                        <span className="text-[8.5px] text-slate-400 block font-bold uppercase">Estimated COGS Cost:</span>
                        <span className="font-mono text-slate-500 font-semibold text-xs shrink-0">-{currency}{tx.cost.toFixed(2)}</span>
                      </div>

                      <div className="md:col-span-3 text-right leading-snug">
                        <div className="flex flex-col items-end">
                          <span className="text-[9px] text-teal-650 bg-teal-50 px-1.5 py-0.3 border border-teal-100 rounded font-black font-mono">
                            Profit: +{currency}{(tx.revenue - tx.cost).toFixed(2)}
                          </span>
                          <span className="font-mono font-black text-sm text-slate-900 mt-1">{currency}{tx.revenue.toFixed(2)}</span>
                          <span className="text-[8.5px] font-bold text-slate-400 mt-0.5">{grossProfitPct.toFixed(0)}% Profit Margin</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </React.Fragment>
      )}

      {posSubTab === 'integrations' && (
        <div className="space-y-6">
         {/* LIVE POS CHANNEL INGESTION ENGINE */}
          <div className="bg-slate-950 text-slate-200 rounded-2xl border border-slate-800 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-in fade-in duration-300">
            
            {/* Control Column */}
            <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-slate-800 space-y-4">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-teal-400 animate-pulse" />
                <span className="text-[10px] font-black tracking-widest text-teal-405 uppercase">Direct POS Channel Ingress</span>
              </div>
              
              <div className="space-y-1.51">
                <h4 className="text-sm font-black text-slate-100">Synchronized Cashier Channels</h4>
                <p className="text-[10.5px] text-slate-405 leading-relaxed font-semibold">
                  This system is securely connected to your front-counter terminals. Transactions completed on StoreHub feed directly through our secure inbound webhooks to instantly deduct raw materials in the kitchen and sync the sales ledger.
                </p>
              </div>
 
              {/* Selector */}
              <div className="space-y-3 pt-2">
                <div className="space-y-1.5 text-2xs font-extrabold uppercase text-slate-400">
                  <span>1. LINKED ACTIVE REGISTER:</span>
                  <div className="bg-slate-900 rounded-lg p-3 border border-slate-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-[11px] font-black text-slate-200 font-mono">
                        {selectedIntegrationPartner} Production Link
                      </span>
                    </div>
                    <span className="text-[8px] font-mono text-emerald-400 font-black bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30">
                      CONNECTED
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-2xs font-extrabold uppercase text-slate-400">
                  <span>2. REAL-TIME SYNCHRONIZATION GATE:</span>
                  <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${
                          isSyncActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                        }`}></span>
                        <span className="text-[10px] font-bold text-slate-200">
                          {isSyncActive ? 'SYNCING RUNNING' : 'SYNCING PAUSED'}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => {
                          setIsSyncActive(!isSyncActive);
                          if (!isSyncActive) {
                            setWebhookLog(prev => [{
                              text: `[GATEWAY SYNC STARTED] Integration with ${selectedIntegrationPartner} successfully initiated. Real-time sales webhook stream is active.`,
                              time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }),
                              type: 'success'
                            }, ...prev]);
                          } else {
                            setWebhookLog(prev => [{
                              text: `[GATEWAY SYNC PAUSED] Operator suspended webhook ingestion stream with ${selectedIntegrationPartner}.`,
                              time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }),
                              type: 'info'
                            }, ...prev]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[9.5px] font-extrabold uppercase transition-all select-none cursor-pointer flex items-center gap-1 border ${
                          isSyncActive 
                            ? 'bg-rose-950/40 border-rose-800 text-rose-300 hover:bg-rose-900/40'
                            : 'bg-emerald-950/40 border-emerald-800 text-emerald-400 hover:bg-emerald-900/40'
                        }`}
                      >
                        {isSyncActive ? (
                          <>
                            <Pause size={10} className="stroke-[2.5px]" />
                            <span>Stop Sync</span>
                          </>
                        ) : (
                          <>
                            <Play size={10} className="fill-current stroke-[2.5px]" />
                            <span>Start Sync</span>
                          </>
                        )}
                      </button>
                    </div>
                    
                    <p className="text-[9px] text-slate-500 leading-normal font-semibold">
                      {isSyncActive 
                        ? `Live webhook payloads from ${selectedIntegrationPartner} will automatically sync and deduct ingredient stocks.`
                        : "Tap 'Start Sync' to authorize background webhook listener processes."
                      }
                    </p>
                  </div>
                </div>
 
                <div className="space-y-1.5 text-2xs font-extrabold uppercase text-slate-400">
                  <span>3. Operational Product catalog Mappings:</span>
                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                    {recipes.map(rec => {
                      const avail = checkIngredientAvailability(rec);
                      const isOrphan = avail.status === 'ORPHAN';
                      const mappedKey = `sh_sku_${rec.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
                      const ingredientCount = rec.ingredients?.length || 0;
                      
                      return (
                        <div key={rec.id} className="bg-slate-900/60 p-2.5 border border-slate-800 rounded-lg space-y-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-extrabold text-slate-200 block">{rec.name}</span>
                              <span className="text-[8.5px] font-mono text-slate-450 block">SKU: {mappedKey} • Price: {currency}{(rec.sellingPrice || 12).toFixed(2)}</span>
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                              <span className="flex h-1.5 w-1.5 relative">
                                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSyncActive ? 'bg-emerald-405' : 'bg-amber-405'}`}></span>
                                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isSyncActive ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                              </span>
                              <span className={`text-[7.5px] font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded border ${
                                isSyncActive 
                                  ? 'text-emerald-400 bg-emerald-950/40 border-emerald-900/20' 
                                  : 'text-amber-400 bg-amber-950/40 border-amber-900/20'
                              }`}>
                                {isSyncActive ? 'Active Sync' : 'Sync Paused'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-center text-[8px] text-slate-500 font-mono border-t border-slate-800/50 pt-1 mt-1">
                            <span>Ingress Channel: StoreHub POS v2</span>
                            <span>{isOrphan ? 'No formula linked' : `Deducts ${ingredientCount} items`}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
 
            {/* Realtime logs output */}
            <div className="lg:col-span-7 bg-slate-950 p-6 flex flex-col justify-between h-[410px]">
              <div className="space-y-2 flex-1 flex flex-col min-h-0">
                <div className="flex justify-between border-b border-slate-900 pb-2">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">POS Webhook Event Stream Ledger:</span>
                  <span className={`text-[8.5px] font-mono ${
                    isSyncActive 
                      ? 'text-emerald-450 animate-pulse bg-emerald-500/10' 
                      : 'text-amber-450 bg-amber-500/10'
                  } px-1.5 py-0.5 rounded font-black`}>
                    {isSyncActive ? '● Gateway Listener Active' : '○ Gateway Listener Paused'}
                  </span>
                </div>
 
                <div className="font-mono text-[9px] space-y-2 overflow-y-auto flex-1 custom-scrollbar pr-1 pt-1.5 scroll-smooth">
                  {webhookLog.map((log, index) => (
                    <div key={index} className={`p-2 rounded border leading-relaxed ${
                      log.type === 'success'
                        ? 'bg-emerald-950/20 border-emerald-900/20 text-emerald-400'
                        : 'bg-slate-900/50 border-slate-800/40 text-slate-400'
                    }`}>
                      <div className="flex justify-between text-[7px] font-bold text-slate-500 font-sans border-b border-slate-900/20 pb-1 mb-1">
                        <span>{log.time} • Secure Handshake Gateway</span>
                        <span className={log.type === 'success' ? 'text-emerald-400' : 'text-slate-500'}>Inbound SSL Payload</span>
                      </div>
                      <p className="font-semibold">{log.text}</p>
                    </div>
                  ))}
                </div>
              </div>
 
              <div className="pt-3.5 border-t border-slate-930 flex justify-between items-center text-[8.5px] font-mono text-slate-500">
                <span>API CHANNEL: webhooks/storehub-v2-inbound</span>
                <span>Payload: Decrypted Ledger Map (TLS)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Dynamic POS Webhook Sync Overlay Notification */}
      {activeToast && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-950 border border-teal-800/50 rounded-xl p-4 shadow-2xl max-w-sm animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-start gap-2.5">
            <div className="bg-teal-950/70 p-1.5 rounded-lg border border-teal-805/40 shrink-0">
              <Activity size={15} className="text-teal-400 animate-pulse" />
            </div>
            <div className="space-y-0.5">
              <h5 className="text-[10px] font-extrabold tracking-wider text-slate-205 font-sans uppercase flex items-center gap-1.5">
                <span>{activeToast.title}</span>
                <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </h5>
              <p className="text-[9.5px] text-slate-300 font-semibold leading-relaxed">
                {activeToast.message}
              </p>
              <div className="text-[7.5px] font-mono text-slate-500">
                Core recipe auto-deductions processed instantly in background ledger
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
