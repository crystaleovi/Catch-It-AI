import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BusinessProfile,
  NotificationSettings,
  Supplier,
  InventoryItem,
  Recipe,
  Alert,
  Recommendation,
  ActivityLog,
  SupportTicket,
  InventoryTransaction,
  StockStatus,
  AlertStatus,
  AlertSeverity,
  SaaSNotification,
  SalesTransaction,
  StockAudit,
  PurchaseRecord
} from './types';
import {
  initialBusinessProfile,
  initialNotificationSettings,
  initialSuppliers,
  initialInventory,
  initialRecipes,
  initialAlerts,
  initialRecommendations,
  initialActivityLogs,
  initialSupportTickets,
  initialTransactions,
  initialSaaSNotifications,
  initialSalesTransactions,
  initialStockAudits,
  initialPurchaseHistory
} from './initialData';

import AuthModule from './components/AuthModule';
import SetupWizard from './components/SetupWizard';
import MainLayout from './components/MainLayout';
import DashboardView from './components/DashboardView';
import InventoryView from './components/InventoryView';
import RecipesView from './components/RecipesView';
import MenuPosView from './components/MenuPosView';
import SuppliersView from './components/SuppliersView';
import AlertsView from './components/AlertsView';
import ReportsView from './components/ReportsView';
import FoodCostView from './components/FoodCostView';
import AIRecommendationsView from './components/AIRecommendationsView';
import ActivityView from './components/ActivityView';
import SettingsView from './components/SettingsView';
import HelpView from './components/HelpView';
import AIAssistantView from './components/AIAssistantView';
import HealthScoreView from './components/HealthScoreView';
import BusinessProfileView from './components/BusinessProfileView';
import NotificationsCenterView from './components/NotificationsCenterView';
import DashboardTour from './components/DashboardTour';
import ReconciliationView from './components/ReconciliationView';
import { calculateBusinessMetrics } from './utils/businessCalculations';

import UpgradeModal from './components/UpgradeModal';
import { SubscriptionTier, isFeatureUnlocked } from './utils/subscription';
import { doc, setDoc, getDoc, getDocs, collection, deleteDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';

export default function App() {
  // Application Phase state Orchestrator
  // Stages: 'SPLASH' | 'AUTH' | 'SETUP_WIZARD' | 'PLATFORM'
  const [appPhase, setAppPhase] = useState<'SPLASH' | 'AUTH' | 'SETUP_WIZARD' | 'PLATFORM'>('SPLASH');
  const [isSessionVerified, setIsSessionVerified] = useState<boolean>(false);
  
  // SaaS Subscription States
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionTier>(() => {
    try {
      const saved = localStorage.getItem('catch_it_ai_subscription_plan');
      if (saved === 'Starter' || saved === 'Pro' || saved === 'Premium') {
        return saved as SubscriptionTier;
      }
    } catch (_) {}
    return 'Premium'; // Default is Premium per instructions
  });
  const [isGatingModalOpen, setIsGatingModalOpen] = useState(false);
  const [gatingTargetPlan, setGatingTargetPlan] = useState<SubscriptionTier>('Pro');

  const handleUpdatePlan = (newPlan: SubscriptionTier) => {
    setSubscriptionPlan(newPlan);
    localStorage.setItem('catch_it_ai_subscription_plan', newPlan);
    
    // Add an inline SaaS notification of successful plan update
    const alertId = `notif-${Date.now()}`;
    setSaasNotifications(prev => [
      {
        id: alertId,
        type: 'Report Generated',
        title: `Plan Configured: ${newPlan}`,
        description: `Your business has been scaled to the ${newPlan} subscription tier. Operating caps adjusted.`,
        timestamp: new Date().toISOString(),
        isRead: false,
        severity: 'Information'
      },
      ...prev
    ]);
  };

  // Platform View Tabs State
  const [activeTab, _setActiveTab] = useState<string>('dashboard');
  const [tabHistory, setTabHistory] = useState<string[]>([]);
  const [tourActive, setTourActive] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [aiAssistantPrompt, setAiAssistantPrompt] = useState<string | null>(null);

  const handleExplainMetric = (metricName: string) => {
    // Generate identical metrics from single source of truth
    const {
      lowStockCount,
      outOfStockCount,
      avgRecipeConsistency,
      businessHealthScoreValue,
      estimatedMonthlyLeakageValue,
      potentialMonthlySavingsValue,
      currentPlanCost,
      roiFormatted,
      predictiveAlertCount,
      topConcern
    } = calculateBusinessMetrics(inventory, recipes, suppliers, alerts, transactions, subscriptionPlan, salesTransactions, stockAudits);

    const openAlerts = alerts.filter(a => a.status !== 'Resolved');
    const criticalAlerts = openAlerts.filter(a => a.severity === 'Critical');
    const warningAlerts = openAlerts.filter(a => a.severity === 'Warning');

    const assumedSalePrice = 18.00;
    const avgCostPerServing = recipes.length > 0 
      ? recipes.reduce((sum, r) => sum + r.costPerServing, 0) / recipes.length 
      : 1.5;
    const currentFoodCostPercent = (avgCostPerServing / assumedSalePrice) * 100;

    // Create an explicit, pre-packaged prompt for the AI Co-Pilot containing perfect calculations
    let promptText = `Explain ${metricName}\n\n`;
    promptText += `[Current Data Context]\n`;
    promptText += `- Business Health Score: ${businessHealthScoreValue}/100\n`;
    promptText += `- Inventory Health: ${lowStockCount} items low stock, ${outOfStockCount} items out of stock\n`;
    promptText += `- Recipe Consistency: Average consistency is ${avgRecipeConsistency.toFixed(1)}%\n`;
    promptText += `- Supplier Stability: Active wholesale hikes recorded on premium stock lines\n`;
    promptText += `- Food Cost Health: ${currentFoodCostPercent.toFixed(1)}% active index (Target: 30%)\n`;
    promptText += `- Estimated Monthly Leakage: RM ${estimatedMonthlyLeakageValue}\n`;
    promptText += `- Potential Monthly Savings: RM ${potentialMonthlySavingsValue}\n`;
    promptText += `- ROI: ${roiFormatted} (on active ${subscriptionPlan} plan costing RM ${currentPlanCost}/month)\n`;
    promptText += `- Predictive Risk Alerts Count: ${predictiveAlertCount} active alarms\n`;
    promptText += `- Current Alerts: ${openAlerts.length} unresolved alerts (${criticalAlerts.length} Critical, ${warningAlerts.length} Warning)\n`;
    promptText += `- Active Recommendations: ${recommendations.filter(r => r.status === 'Open').length} available\n`;
    promptText += `- Active Notifications Count: ${saasNotifications.filter(sn => !sn.isRead).length} unread warnings\n`;
    promptText += `- Top Operational Concern: ${topConcern}\n\n`;

    const cafeName = profile?.name || 'Matcha-Kita';
    const cafeLocation = profile?.address || '18 Jalan Dato Bandar Tunggal, Seremban, Negeri Sembilan';

    promptText += `Please explain this specified metric or module as ${cafeName}'s Commercial Operations Advisor. Your explanation must include:\n`;
    promptText += `1. What the score/metric/module means in plain terms for ${cafeName}\n`;
    promptText += `2. Why it has this specific current value or status based on our real-time operational datasets\n`;
    promptText += `3. Which major factors reduced or underperform in this area\n`;
    promptText += `4. Which factors are strong and protecting our café's business margins\n`;
    promptText += `5. Explicit actions we should take to improve/address it, with estimated RM impact or potential savings details where applicable.\n\n`;
    promptText += `Remember, you are the friendly Operations Advisor for ${cafeName} located in ${cafeLocation}. Never include any generic disclaimers such as "I cannot access this metric" or "I do not have information".`;

    setAiAssistantPrompt(promptText);
    handleToggleChat(true);
  };

  const setActiveTab = (tabId: string | ((prev: string) => string)) => {
    const nextTab = typeof tabId === 'function' ? tabId(activeTab) : tabId;
    
    // Feature gating checks
    if (!isFeatureUnlocked(subscriptionPlan, nextTab)) {
      setGatingTargetPlan(subscriptionPlan === 'Starter' ? 'Pro' : 'Premium');
      setIsGatingModalOpen(true);
      return;
    }

    if (nextTab === 'ai-assistant') {
      handleToggleChat(true);
      return;
    }
    if (nextTab === activeTab) return;
    setTabHistory(prev => [...prev, activeTab]);
    _setActiveTab(nextTab);
  };

  const handleToggleChat = (open: boolean) => {
    if (open && !isFeatureUnlocked(subscriptionPlan, 'ai-assistant')) {
      setGatingTargetPlan('Pro');
      setIsGatingModalOpen(true);
      return;
    }
    setIsChatOpen(open);
  };

  const handleGoBack = () => {
    if (tabHistory.length === 0) return;
    const prev = tabHistory[tabHistory.length - 1];
    setTabHistory(prevHistory => prevHistory.slice(0, -1));
    _setActiveTab(prev);
  };

  // Business Profiles database states
  const [profile, setProfile] = useState<BusinessProfile>(initialBusinessProfile);
  const [notifications, setNotifications] = useState<NotificationSettings>(initialNotificationSettings);
  
  // Master Data state definitions
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [units, setUnits] = useState<{ id: string; name: string }[]>([]);
  const [warehouses, setWarehouses] = useState<{ id: string; name: string }[]>([]);

  // Operational databases states
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(initialRecommendations);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initialActivityLogs);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(initialSupportTickets);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>(initialTransactions);
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseRecord[]>(initialPurchaseHistory);
  const [salesTransactions, setSalesTransactions] = useState<SalesTransaction[]>(initialSalesTransactions);
  const [saasNotifications, setSaasNotifications] = useState<SaaSNotification[]>(initialSaaSNotifications);
  const [stockAudits, setStockAudits] = useState<StockAudit[]>(initialStockAudits);

  // Generative AI State properties
  const [aiGeneratedAdvice, setAiGeneratedAdvice] = useState<string | null>(null);
  const [aiIsGenerating, setAiIsGenerating] = useState<boolean>(false);

  const handleMarkNotifRead = (id: string) => {
    setSaasNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllNotifsRead = () => {
    setSaasNotifications(prev =>
      prev.map(n => ({ ...n, isRead: true }))
    );
  };

  const handleClearReadNotifs = () => {
    setSaasNotifications(prev => prev.filter(n => !n.isRead));
  };

  // Load user data dynamically from Firestore
  const loadUserData = async (uid: string) => {
    try {
      const profileDocRef = doc(db, `users/${uid}/businessProfile/default`);
      const profileSnap = await getDoc(profileDocRef);
      
      if (!profileSnap.exists()) {
        console.log("No custom profile found in Firestore. Seeding database with original parameters...");
        await setDoc(profileDocRef, initialBusinessProfile);
        
        await setDoc(doc(db, `users/${uid}/notificationSettings/default`), initialNotificationSettings);
        
        const seedCollection = async (collName: string, items: any[]) => {
          for (const item of items) {
            await setDoc(doc(db, `users/${uid}/${collName}/${item.id}`), item);
          }
        };

        const defaultCategories = ['Dairy', 'Baking Staples', 'Packaging', 'Coffee & Tea', 'Matcha & Tea', 'Syrups', 'Cold Items'].map((n, idx) => ({ id: `cat-${idx}`, name: n }));
        const defaultUnits = ['kg', 'g', 'litre', 'ml', 'pcs', 'box', 'pack', 'bottle', 'can'].map((n, idx) => ({ id: `unit-${idx}`, name: n }));
        const defaultWarehouses = ['Main Warehouse', 'Kitchen Pantry', 'Cold Storage'].map((n, idx) => ({ id: `wh-${idx}`, name: n }));

        await seedCollection('inventory', initialInventory);
        await seedCollection('transactions', initialTransactions);
        await seedCollection('recipes', initialRecipes);
        await seedCollection('suppliers', initialSuppliers);
        await seedCollection('alerts', initialAlerts);
        await seedCollection('recommendations', initialRecommendations);
        await seedCollection('activityLogs', initialActivityLogs);
        await seedCollection('supportTickets', initialSupportTickets);
        await seedCollection('saasNotifications', initialSaaSNotifications);
        await seedCollection('salesTransactions', initialSalesTransactions);
        await seedCollection('stockAudits', initialStockAudits);
        await seedCollection('purchaseHistory', initialPurchaseHistory);
        await seedCollection('categories', defaultCategories);
        await seedCollection('units', defaultUnits);
        await seedCollection('warehouses', defaultWarehouses);
        return;
      }

      setProfile(profileSnap.data() as BusinessProfile);

      const settingsSnap = await getDoc(doc(db, `users/${uid}/notificationSettings/default`));
      if (settingsSnap.exists()) {
        setNotifications(settingsSnap.data() as NotificationSettings);
      }

      const fetchCollectionData = async (collName: string): Promise<any[]> => {
        const snap = await getDocs(collection(db, `users/${uid}/${collName}`));
        return snap.docs.map(d => d.data());
      };

      const [
        loadedInventory,
        loadedTransactions,
        loadedRecipes,
        loadedSuppliers,
        loadedAlerts,
        loadedRecommendations,
        loadedActivity,
        loadedTickets,
        loadedNotifs,
        loadedSalesTx,
        loadedAudits,
        loadedPurchases,
        loadedCategories,
        loadedUnits,
        loadedWarehouses
      ] = await Promise.all([
        fetchCollectionData('inventory'),
        fetchCollectionData('transactions'),
        fetchCollectionData('recipes'),
        fetchCollectionData('suppliers'),
        fetchCollectionData('alerts'),
        fetchCollectionData('recommendations'),
        fetchCollectionData('activityLogs'),
        fetchCollectionData('supportTickets'),
        fetchCollectionData('saasNotifications'),
        fetchCollectionData('salesTransactions'),
        fetchCollectionData('stockAudits'),
        fetchCollectionData('purchaseHistory'),
        fetchCollectionData('categories'),
        fetchCollectionData('units'),
        fetchCollectionData('warehouses')
      ]);

      if (loadedInventory.length > 0) setInventory(loadedInventory as InventoryItem[]);
      if (loadedTransactions.length > 0) setTransactions(loadedTransactions as InventoryTransaction[]);
      if (loadedRecipes.length > 0) setRecipes(loadedRecipes as Recipe[]);
      if (loadedSuppliers.length > 0) setSuppliers(loadedSuppliers as Supplier[]);
      if (loadedAlerts.length > 0) setAlerts(loadedAlerts as Alert[]);
      if (loadedRecommendations.length > 0) setRecommendations(loadedRecommendations as Recommendation[]);
      if (loadedActivity.length > 0) setActivityLogs(loadedActivity as ActivityLog[]);
      if (loadedTickets.length > 0) setSupportTickets(loadedTickets as SupportTicket[]);
      if (loadedNotifs.length > 0) setSaasNotifications(loadedNotifs as SaaSNotification[]);
      if (loadedSalesTx.length > 0) setSalesTransactions(loadedSalesTx as SalesTransaction[]);
      if (loadedAudits.length > 0) setStockAudits(loadedAudits as StockAudit[]);
      if (loadedPurchases.length > 0) setPurchaseHistory(loadedPurchases as PurchaseRecord[]);

      // Ensure fallbacks are seeded if user already had account but missing master data collections
      const defaultCategories = ['Dairy', 'Baking Staples', 'Packaging', 'Coffee & Tea', 'Matcha & Tea', 'Syrups', 'Cold Items'].map((n, idx) => ({ id: `cat-${idx}`, name: n }));
      const defaultUnits = ['kg', 'g', 'litre', 'ml', 'pcs', 'box', 'pack', 'bottle', 'can'].map((n, idx) => ({ id: `unit-${idx}`, name: n }));
      const defaultWarehouses = ['Main Warehouse', 'Kitchen Pantry', 'Cold Storage'].map((n, idx) => ({ id: `wh-${idx}`, name: n }));

      if (loadedCategories.length > 0) {
        setCategories(loadedCategories);
      } else {
        setCategories(defaultCategories);
        for (const item of defaultCategories) {
          await setDoc(doc(db, `users/${uid}/categories/${item.id}`), item).catch(() => {});
        }
      }

      if (loadedUnits.length > 0) {
        setUnits(loadedUnits);
      } else {
        setUnits(defaultUnits);
        for (const item of defaultUnits) {
          await setDoc(doc(db, `users/${uid}/units/${item.id}`), item).catch(() => {});
        }
      }

      if (loadedWarehouses.length > 0) {
        setWarehouses(loadedWarehouses);
      } else {
        setWarehouses(defaultWarehouses);
        for (const item of defaultWarehouses) {
          await setDoc(doc(db, `users/${uid}/warehouses/${item.id}`), item).catch(() => {});
        }
      }

    } catch (e) {
      console.error("Failure reloading database maps from Firestore:", e);
    }
  };

  // Sync state loops following Firebase Auth context changes
  React.useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        loadUserData(user.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  // Auto-restore login sessions on refresh
  React.useEffect(() => {
    const token = localStorage.getItem('catch_it_session_token');
    if (token) {
      fetch('/api/auth/session', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => {
        const contentType = res.headers.get('content-type');
        if (res.ok && contentType && contentType.includes('application/json')) {
          return res.json();
        }
        throw new Error(`Session verification failed. Status: ${res.status}`);
      })
      .then(data => {
        if (data && data.success && data.user) {
          if (data.user.email === 'najwamohdamin4@gmail.com') {
            setProfile(initialBusinessProfile);
            setInventory(initialInventory);
            setRecipes(initialRecipes);
            setSuppliers(initialSuppliers);
            setAlerts(initialAlerts);
            setRecommendations(initialRecommendations);
            setActivityLogs(initialActivityLogs);
            setSupportTickets(initialSupportTickets);
            setTransactions(initialTransactions);
            setSalesTransactions(initialSalesTransactions);
            setSaasNotifications(initialSaaSNotifications);
            setStockAudits(initialStockAudits);
          } else {
            const stored = localStorage.getItem(`catch_it_business_profile_${data.user.email}`);
            if (stored) {
              try {
                setProfile(JSON.parse(stored));
              } catch (e) {
                setProfile({
                  name: data.user.businessName || 'My Cafe',
                  type: 'Café',
                  email: data.user.email || '',
                  managerName: 'Cafe Manager',
                  currency: 'RM'
                });
              }
            } else {
              setProfile({
                name: data.user.businessName || 'My Cafe',
                type: 'Café',
                email: data.user.email || '',
                managerName: 'Cafe Manager',
                currency: 'RM'
              });
            }
          }
          setIsSessionVerified(true);
          logEvent('SECURITY', `Operator session auto-restored: "${data.user.businessName}". Workspace active.`);
        } else {
          localStorage.removeItem('catch_it_session_token');
          setIsSessionVerified(false);
        }
      })
      .catch((err) => {
        console.warn('Authentication restoration connection failed:', err);
        setIsSessionVerified(false);
      });
    } else {
      setIsSessionVerified(false);
    }
  }, []);

  React.useEffect(() => {
    if (appPhase === 'PLATFORM') {
      const hasCompleted = localStorage.getItem('has_completed_operator_tutorial');
      if (!hasCompleted) {
        const timer = setTimeout(() => {
          setTourActive(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [appPhase]);

  // Splash Screen manual continue handler
  const handleSplashContinue = () => {
    if (isSessionVerified) {
      setAppPhase('PLATFORM');
      _setActiveTab('dashboard');
      setTabHistory([]);
      logEvent('SECURITY', 'Session verified. Operator entered workspace.');
    } else {
      setAppPhase('AUTH');
    }
  };

  // Global logging constructor
  const logEvent = (category: string, description: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category,
      description,
      timestamp: new Date().toISOString(),
      operator: 'Chef Supervisor'
    };
    setActivityLogs(prev => [...prev, newLog]);
  };

  // --- ACTIONS LOGIC ---

  const handleAuthComplete = (data?: { businessName: string; email: string }) => {
    const emailToUse = data?.email || '';

    if (data && emailToUse === 'najwamohdamin4@gmail.com') {
      // Loads operational profile directly for Matcha-Kita
      setProfile(initialBusinessProfile); // Ensure profile matches preloaded Matcha-Kita
      setInventory(initialInventory);
      setRecipes(initialRecipes);
      setSuppliers(initialSuppliers);
      setAlerts(initialAlerts);
      setRecommendations(initialRecommendations);
      setActivityLogs(initialActivityLogs);
      setSupportTickets(initialSupportTickets);
      setTransactions(initialTransactions);
      setSalesTransactions(initialSalesTransactions);
      setSaasNotifications(initialSaaSNotifications);
      setStockAudits(initialStockAudits);

      setAppPhase('PLATFORM');
      _setActiveTab('dashboard');
      setTabHistory([]);
      logEvent('SECURITY', `User logged in: ${data.businessName}. System ready.`);
      return;
    }

    const stored = data ? localStorage.getItem(`catch_it_business_profile_${emailToUse}`) : null;
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setProfile(parsed);
        setAppPhase('PLATFORM');
        _setActiveTab('dashboard');
        setTabHistory([]);
        logEvent('SECURITY', `User logged in: ${data?.businessName}. System ready.`);
        return;
      } catch (e) {
        // fallback
      }
    }

    setProfile({
      name: data?.businessName || 'My Specialty Café',
      type: 'Café',
      email: emailToUse,
      currency: 'RM',
      managerName: 'Cafe Manager',
    });
    setAppPhase('SETUP_WIZARD');
    logEvent('SECURITY', 'User registered. Launched onboarding parameters guide.');
  };

  const handleSetupWizardComplete = (setupData: {
    profile: BusinessProfile;
    initialInventory: InventoryItem[];
    initialSuppliers: Supplier[];
    initialRecipes: Recipe[];
  }) => {
    const rawProfile = setupData.profile as any;
    const normalizedProfile: BusinessProfile = {
      name: rawProfile.name || rawProfile.businessName || 'The Daily Grind Café & Bakery',
      type: rawProfile.type || rawProfile.businessType || 'Café',
      email: rawProfile.email || rawProfile.businessEmail || 'contact@dailygrindcafe.com',
      currency: rawProfile.currency || 'RM',
      address: rawProfile.address || rawProfile.businessAddress || '42 Artisanal Alley, Food District, FD 90210',
      contactNumber: rawProfile.contactNumber || rawProfile.phone || '+1 (555) 321-4567',
      registrationNumber: rawProfile.registrationNumber || 'REG-2025-98745-A',
      branchesCount: rawProfile.branchesCount || 1,
      logo: rawProfile.logo || rawProfile.logoUrl || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=100&h=100&fit=crop&q=80',
      managerName: rawProfile.managerName || 'Cafe Manager',
      tagline: rawProfile.tagline || 'Catch Hidden Losses, Protect Your Profit',
    };

    setProfile(normalizedProfile);
    localStorage.setItem(`catch_it_business_profile_${normalizedProfile.email}`, JSON.stringify(normalizedProfile));
    setInventory(setupData.initialInventory);
    setSuppliers(setupData.initialSuppliers);
    setRecipes(setupData.initialRecipes);

    // If an authenticated user is currently active, persist their setup selections directly in their Firebase Firestore Database
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      setDoc(doc(db, `users/${uid}/businessProfile/default`), normalizedProfile).catch(err => {
        console.error("Firestore persistence error on custom profile onboarding:", err);
      });
      // Save initial collections
      setupData.initialInventory.forEach(item => {
        setDoc(doc(db, `users/${uid}/inventory/${item.id}`), item).catch(() => {});
      });
      setupData.initialSuppliers.forEach(supplier => {
        setDoc(doc(db, `users/${uid}/suppliers/${supplier.id}`), supplier).catch(() => {});
      });
      setupData.initialRecipes.forEach(recipe => {
        setDoc(doc(db, `users/${uid}/recipes/${recipe.id}`), recipe).catch(() => {});
      });
    }

    // Initial alert clearing
    setAlerts([
      {
        id: 'alt-wizard-setup',
        title: 'Diagnostic Safety Check Configured',
        severity: 'Information',
        description: 'Heuristic operational monitors activated successfully. No stock variations found.',
        date: new Date().toISOString(),
        type: 'Recipe Inconsistency',
        status: 'Resolved',
        rootCause: 'Wizard Initialization.',
        recommendation: 'Maintain standard preps.',
        notes: ['Automatic system self-test green.']
      }
    ]);

    // Go to Platform workspace
    logEvent('SYSTEM', `Onboarding complete. Business profile created: ${setupData.profile.name} (${setupData.profile.type}).`);
    setAppPhase('PLATFORM');
    _setActiveTab('dashboard');
    setTabHistory([]);
    setTourActive(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('catch_it_session_token');
    setIsSessionVerified(false);
    auth.signOut().catch(err => console.error("Firebase signout error:", err));
    setAppPhase('AUTH');
    setTabHistory([]);
    logEvent('SECURITY', 'Operator session securely terminated. Redirected to custom login workspace.');
  };

  // --- INVENTORY MUTATORS ---

  const handleAddInventoryItem = async (newItem: Omit<InventoryItem, 'id' | 'stockStatus' | 'lastUpdated'>): Promise<{ success: boolean; error?: string }> => {
    let stockStatus: StockStatus = 'In Stock';
    if (newItem.quantity <= 0) stockStatus = 'Out of Stock';
    else if (newItem.quantity <= newItem.minStockLevel) stockStatus = 'Low Stock';

    const item: InventoryItem = {
      ...newItem,
      id: `item-${Date.now()}`,
      stockStatus,
      lastUpdated: new Date().toISOString()
    };

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch("/api/inventory", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ item, uid })
        });

        if (!response.ok) {
          const data = await response.json();
          return { success: false, error: data.error || "An ingredient with that name already exists." };
        }
      } catch (err: any) {
        console.error("Backend validation/save error:", err);
        return { success: false, error: err.message || "An unexpected error occurred during backend validation." };
      }
    }

    setInventory(prev => [...prev, item]);
    logEvent('INVENTORY', `Added raw ingredient SKU: ${item.name} (${item.quantity} ${item.unit} standard balance).`);

    // Create the first Purchase History record if quantity > 0
    let purchaseRec: PurchaseRecord | null = null;
    if (item.quantity > 0) {
      const sup = suppliers.find(s => s.id === item.preferredSupplierId);
      purchaseRec = {
        id: `pur-${Date.now()}`,
        ingredientId: item.id,
        ingredientName: item.name,
        supplierId: item.preferredSupplierId || '',
        supplierName: sup ? sup.name : (item.preferredSupplierId ? 'Selected Supplier' : 'Direct Stock-In / Seeding'),
        quantityPurchased: item.quantity,
        purchasePrice: item.unitCost,
        purchaseDate: new Date().toISOString(),
        invoiceNumber: 'INV-INITIAL',
        remarks: 'Initial inventory load'
      };
      setPurchaseHistory(prev => [purchaseRec!, ...prev]);
    }

    let updatedSupplier: Supplier | null = null;
    if (item.preferredSupplierId) {
      setSuppliers(prev => prev.map(s => {
        if (s.id === item.preferredSupplierId) {
          const hasItem = s.suppliedItems.some(si => si.itemId === item.id);
          if (!hasItem) {
            const updatedItems = [
              ...s.suppliedItems,
              {
                itemId: item.id,
                currentPrice: item.unitCost,
                prevPrice: item.unitCost,
                leadTime: '3 days',
                availability: 'In Stock' as const,
                lastUpdated: new Date().toISOString()
              }
            ];
            updatedSupplier = { ...s, suppliedItems: updatedItems };
            return updatedSupplier;
          }
        }
        return s;
      }));
    }

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        if (updatedSupplier) {
          await setDoc(doc(db, `users/${uid}/suppliers/${(updatedSupplier as Supplier).id}`), updatedSupplier);
        }
        if (purchaseRec) {
          await setDoc(doc(db, `users/${uid}/purchaseHistory/${purchaseRec.id}`), purchaseRec);
        }
      } catch (err) {
        console.error("Failed to write secondary Firestore documents:", err);
      }
    }

    return { success: true };
  };

  const handleEditInventoryItem = async (updatedItem: InventoryItem): Promise<{ success: boolean; error?: string }> => {
    const nextItem = { ...updatedItem, lastUpdated: new Date().toISOString() };

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch(`/api/inventory/${updatedItem.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ item: nextItem, uid })
        });

        if (!response.ok) {
          const data = await response.json();
          return { success: false, error: data.error || "An ingredient with that name already exists." };
        }
      } catch (err: any) {
        console.error("Backend validation/update error:", err);
        return { success: false, error: err.message || "An unexpected error occurred during backend validation." };
      }
    }

    setInventory(prev => prev.map(item => item.id === updatedItem.id ? nextItem : item));
    logEvent('INVENTORY', `Modified inventory quantity limits on SKU: ${updatedItem.name} (${updatedItem.quantity} ${updatedItem.unit}).`);

    let updatedSupplier: Supplier | null = null;
    if (updatedItem.preferredSupplierId) {
      setSuppliers(prev => prev.map(s => {
        if (s.id === updatedItem.preferredSupplierId) {
          const hasItem = s.suppliedItems.some(si => si.itemId === updatedItem.id);
          if (!hasItem) {
            const updatedItems = [
              ...s.suppliedItems,
              {
                itemId: updatedItem.id,
                currentPrice: updatedItem.unitCost,
                prevPrice: updatedItem.unitCost,
                leadTime: '3 days',
                availability: 'In Stock' as const,
                lastUpdated: new Date().toISOString()
              }
            ];
            updatedSupplier = { ...s, suppliedItems: updatedItems };
            return updatedSupplier;
          }
        }
        return s;
      }));
    }

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        if (updatedSupplier) {
          await setDoc(doc(db, `users/${uid}/suppliers/${(updatedSupplier as Supplier).id}`), updatedSupplier);
        }
      } catch (err) {
        console.error("Failed to write secondary Firestore documents:", err);
      }
    }

    return { success: true };
  };

  const handleDeleteInventoryItem = async (itemId: string) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;
    setInventory(prev => prev.filter(i => i.id !== itemId));
    logEvent('INVENTORY', `Deleted raw ingredient item profile: ${item.name}.`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/inventory/${itemId}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  const handleRecordTransaction = async (tx: Omit<InventoryTransaction, 'id' | 'date'>) => {
    const newTx: InventoryTransaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      date: new Date().toISOString()
    };

    setTransactions(prev => [...prev, newTx]);

    let finalItemState: InventoryItem | null = null;
    let finalSupplierState: Supplier | null = null;

    // DYNAMIC BALANCE PROPAGATION ON INVENTORY TABLE
    setInventory(prevInventory => {
      return prevInventory.map(item => {
        if (item.id === tx.itemId) {
          let nextQty = item.quantity;
          let newUnitCost = item.unitCost;

          if (tx.type === 'STOCK_IN') {
            nextQty += tx.quantity;
            if (tx.purchasePrice !== undefined) {
              const currentTotalCost = item.quantity * item.unitCost;
              const addedTotalCost = tx.quantity * tx.purchasePrice;
              const totalQty = item.quantity + tx.quantity;
              newUnitCost = totalQty > 0 ? Number(((currentTotalCost + addedTotalCost) / totalQty).toFixed(2)) : tx.purchasePrice;
            }
          } else {
            // Stock Out or Wastage subtracts inventory balances
            nextQty = Math.max(0, nextQty - tx.quantity);
          }

          let stockStatus: StockStatus = 'In Stock';
          if (nextQty <= 0) stockStatus = 'Out of Stock';
          else if (nextQty <= item.minStockLevel) stockStatus = 'Low Stock';

          const res: InventoryItem = {
            ...item,
            quantity: nextQty,
            unitCost: newUnitCost,
            stockStatus,
            lastUpdated: new Date().toISOString()
          };
          finalItemState = res;
          return res;
        }
        return item;
      });
    });

    // If STOCK_IN and a supplierId & purchasePrice is entered, update that supplier's pricing records as well!
    if (tx.type === 'STOCK_IN' && tx.supplierId && tx.purchasePrice !== undefined) {
      setSuppliers(prevSuppliers => {
        return prevSuppliers.map(sup => {
          if (sup.id === tx.supplierId) {
            const hasItem = sup.suppliedItems.some(i => i.itemId === tx.itemId);
            let updatedItems = sup.suppliedItems.map(item => {
              if (item.itemId === tx.itemId) {
                return {
                  ...item,
                  prevPrice: item.currentPrice,
                  currentPrice: tx.purchasePrice!,
                  lastUpdated: new Date().toISOString()
                };
              }
              return item;
            });
            if (!hasItem) {
              updatedItems = [
                ...sup.suppliedItems,
                {
                  itemId: tx.itemId,
                  currentPrice: tx.purchasePrice!,
                  prevPrice: tx.purchasePrice!,
                  lastUpdated: new Date().toISOString()
                }
              ];
            }
            const res: Supplier = { ...sup, suppliedItems: updatedItems };
            finalSupplierState = res;
            return res;
          }
          return sup;
        });
      });
    }

    let hazardAlert: Alert | null = null;
    // Automatically append custom Alerts when raw stock items trigger "Out of Stock" or excessive "Wastage"
    if (tx.type === 'WASTE') {
      hazardAlert = {
        id: `alt-waste-${Date.now()}`,
        title: `Excessive waste entry logged: ${tx.itemName}`,
        severity: tx.quantity > 10 ? 'Critical' : 'Warning',
        description: `Operator recorded waste adjust write-off of ${tx.quantity} units due to ${tx.wasteReason || 'unassigned spoilage'}.`,
        date: new Date().toISOString(),
        type: 'Excessive Waste',
        status: 'Open',
        rootCause: tx.wasteReason || 'Unexplained spoil entry.',
        recommendation: 'Check refrigeration seals and verify daily FIFO stack rotations.',
        notes: []
      };
      setAlerts(prev => [hazardAlert!, ...prev]);
    }

    logEvent('TRANSACTION', `Posted stock ledger transaction for ${tx.itemName} (${tx.type} adjust of ${tx.quantity} units).`);

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        await setDoc(doc(db, `users/${uid}/transactions/${newTx.id}`), newTx);
        if (finalItemState) {
          await setDoc(doc(db, `users/${uid}/inventory/${(finalItemState as InventoryItem).id}`), finalItemState);
        }
        if (finalSupplierState) {
          await setDoc(doc(db, `users/${uid}/suppliers/${(finalSupplierState as Supplier).id}`), finalSupplierState);
        }
        if (hazardAlert) {
          await setDoc(doc(db, `users/${uid}/alerts/${hazardAlert.id}`), hazardAlert);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/transactions/${newTx.id}`);
      }
    }
  };

  const handleRecordPurchase = async (
    purchase: Omit<PurchaseRecord, 'id' | 'purchaseDate'>,
    updatePreferredSupplier = false
  ) => {
    const newRecord: PurchaseRecord = {
      ...purchase,
      id: `pur-${Date.now()}`,
      purchaseDate: new Date().toISOString()
    };

    setPurchaseHistory(prev => [newRecord, ...prev]);

    let finalItemState: InventoryItem | null = null;
    setInventory(prevInventory => {
      return prevInventory.map(item => {
        if (item.id === purchase.ingredientId) {
          const currentQty = item.quantity;
          const currentCost = item.unitCost;
          const purchaseQty = purchase.quantityPurchased;
          const purchasePrice = purchase.purchasePrice;

          const totalQty = currentQty + purchaseQty;
          const currentTotalCost = currentQty * currentCost;
          const addedTotalCost = purchaseQty * purchasePrice;
          const newUnitCost = totalQty > 0
            ? Number(((currentTotalCost + addedTotalCost) / totalQty).toFixed(2))
            : purchasePrice;

          let stockStatus: StockStatus = 'In Stock';
          if (totalQty <= 0) stockStatus = 'Out of Stock';
          else if (totalQty <= item.minStockLevel) stockStatus = 'Low Stock';

          const updated: InventoryItem = {
            ...item,
            quantity: totalQty,
            unitCost: newUnitCost,
            stockStatus,
            lastUpdated: new Date().toISOString()
          };

          if (updatePreferredSupplier) {
            updated.preferredSupplierId = purchase.supplierId;
          }

          finalItemState = updated;
          return updated;
        }
        return item;
      });
    });

    logEvent('INVENTORY', `Received ${purchase.quantityPurchased} units of ${purchase.ingredientName} via Purchase History.`);

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      const dbPath = `users/${uid}/purchaseHistory/${newRecord.id}`;
      try {
        await setDoc(doc(db, dbPath), newRecord);
        if (finalItemState) {
          await setDoc(doc(db, `users/${uid}/inventory/${(finalItemState as InventoryItem).id}`), finalItemState);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, dbPath);
      }
    }
  };

  // --- RECIPES GRAPHIC INTERACTIONS AND PORTIONS SCORING ---

  const handleAddRecipe = async (newRecipe: Omit<Recipe, 'id' | 'varianceStatus' | 'consistencyScore' | 'varianceTrend'>): Promise<{ success: boolean; error?: string }> => {
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch("/api/recipes/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newRecipe.name, uid })
        });
        if (!response.ok) {
          const data = await response.json();
          return { success: false, error: data.error || "A recipe with that name already exists." };
        }
      } catch (err: any) {
        return { success: false, error: err.message || "Validation failed." };
      }
    } else {
      const normalizedNew = newRecipe.name.trim().toLowerCase().replace(/\s+/g, ' ');
      const exists = recipes.some(r => r.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
      if (exists) {
        return { success: false, error: `A recipe named '${newRecipe.name}' already exists.` };
      }
    }

    const spec: Recipe = {
      ...newRecipe,
      id: `rec-${Date.now()}`,
      varianceStatus: 'Consistent',
      consistencyScore: 100,
      varianceTrend: [2, 3, 4, 1, 0]
    };
    setRecipes(prev => [...prev, spec]);
    logEvent('FORMULA', `Registered new baking standard formula spec: ${spec.name}.`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/recipes/${spec.id}`;
      try {
        await setDoc(doc(db, path), spec);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    return { success: true };
  };

  const handleAddCategory = async (name: string): Promise<{ success: boolean; error?: string }> => {
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: "Category name cannot be empty." };
    
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch("/api/categories/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed, uid })
        });
        if (!response.ok) {
          const data = await response.json();
          return { success: false, error: data.error || "A category with that name already exists." };
        }
      } catch (err: any) {
        return { success: false, error: err.message || "Validation failed." };
      }
    } else {
      const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, ' ');
      const exists = categories.some(c => c.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
      if (exists) {
        return { success: false, error: `A category named '${trimmed}' already exists.` };
      }
    }

    const item = { id: `cat-${Date.now()}`, name: trimmed };
    setCategories(prev => [...prev, item]);
    logEvent('SYSTEM', `Created custom category: ${trimmed}`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/categories/${item.id}`;
      try {
        await setDoc(doc(db, path), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    return { success: true };
  };

  const handleAddUnit = async (name: string): Promise<{ success: boolean; error?: string }> => {
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: "Unit name cannot be empty." };
    
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch("/api/units/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed, uid })
        });
        if (!response.ok) {
          const data = await response.json();
          return { success: false, error: data.error || "A unit of measurement with that name already exists." };
        }
      } catch (err: any) {
        return { success: false, error: err.message || "Validation failed." };
      }
    } else {
      const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, ' ');
      const exists = units.some(u => u.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
      if (exists) {
        return { success: false, error: `A unit of measurement named '${trimmed}' already exists.` };
      }
    }

    const item = { id: `unit-${Date.now()}`, name: trimmed };
    setUnits(prev => [...prev, item]);
    logEvent('SYSTEM', `Created custom unit of measurement: ${trimmed}`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/units/${item.id}`;
      try {
        await setDoc(doc(db, path), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    return { success: true };
  };

  const handleAddWarehouse = async (name: string): Promise<{ success: boolean; error?: string }> => {
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: "Warehouse name cannot be empty." };
    
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch("/api/warehouses/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed, uid })
        });
        if (!response.ok) {
          const data = await response.json();
          return { success: false, error: data.error || "A warehouse with that name already exists." };
        }
      } catch (err: any) {
        return { success: false, error: err.message || "Validation failed." };
      }
    } else {
      const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, ' ');
      const exists = warehouses.some(w => w.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
      if (exists) {
        return { success: false, error: `A warehouse named '${trimmed}' already exists.` };
      }
    }

    const item = { id: `wh-${Date.now()}`, name: trimmed };
    setWarehouses(prev => [...prev, item]);
    logEvent('SYSTEM', `Created custom warehouse: ${trimmed}`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/warehouses/${item.id}`;
      try {
        await setDoc(doc(db, path), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    return { success: true };
  };

  const handleDeleteRecipe = async (id: string) => {
    const item = recipes.find(r => r.id === id);
    if (!item) return;
    setRecipes(prev => prev.filter(r => r.id !== id));
    logEvent('FORMULA', `Deleted formula specification from records: ${item.name}.`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/recipes/${id}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  // Dynamic Portion weight deviation updater
  const handleUpdateRecipeIngredient = (recipeId: string, itemId: string, actualQuantity: number) => {
    setRecipes(prevRecipes => {
      return prevRecipes.map(recipe => {
        if (recipe.id === recipeId) {
          // Update the specific component row
          const updatedIngredients = recipe.ingredients.map(ing => {
            if (ing.itemId === itemId) {
              return { ...ing, actualQuantity: Math.max(0, actualQuantity) };
            }
            return ing;
          });

          // Heuristics Score recalculations: 
          // Compare weights, calculate average deviation percentage, then compute a weighted balance index
          let aggregateDeviationPct = 0;
          let count = 0;

          updatedIngredients.forEach(ing => {
            if (ing.expectedQuantity > 0) {
              const itemDev = Math.abs(ing.actualQuantity - ing.expectedQuantity) / ing.expectedQuantity;
              aggregateDeviationPct += itemDev;
              count++;
            }
          });

          const avgDevPct = count > 0 ? (aggregateDeviationPct / count) * 100 : 0;
          const consistencyScore = Math.max(0, Math.min(100, Math.round(100 - (avgDevPct * 2.5))));

          let varianceStatus: 'Consistent' | 'Warning' | 'Critical' = 'Consistent';
          if (avgDevPct > 12) {
            varianceStatus = 'Critical';
          } else if (avgDevPct > 4) {
            varianceStatus = 'Warning';
          }

          const updatedRecipe = {
            ...recipe,
            ingredients: updatedIngredients,
            consistencyScore,
            varianceStatus,
            varianceTrend: [...recipe.varianceTrend.slice(1), Math.round(avgDevPct)]
          };

          // TRIGGER REAL-TIME ALERTS FROM THE RECIPE MATRIX OVERPORTION LEAKS
          if (varianceStatus !== 'Consistent') {
            // Register an active leak alarm if not yet logging
            const alertExists = alerts.some(a => a.title.includes(recipe.name) && a.status === 'Open');
            if (!alertExists) {
              const overportionAlert: Alert = {
                id: `alt-portion-${recipe.id}-${Date.now()}`,
                title: `Portion override detected: ${recipe.name}`,
                severity: varianceStatus === 'Critical' ? 'Critical' : 'Warning',
                description: `Ingredients weights logged in-kitchen exceed planned standard servings by an average of ${avgDevPct.toFixed(1)}%. Triggering margin leakage hazard.`,
                date: new Date().toISOString(),
                type: 'Over-Portioning',
                status: 'Open',
                rootCause: 'Staff are eyeballing ingredients instead of using standard digital kitchen scales.',
                recommendation: 'Place standard digital scales near prep areas and use simple cutting templates for pastries.',
                notes: []
              };
              setAlerts(prev => [overportionAlert, ...prev]);
            }
          } else {
            // Auto resolve if operator corrects the kitchen counts! Amazing fidelity!
            setAlerts(prev => prev.map(alt => {
              if (alt.title.includes(recipe.name) && alt.status === 'Open') {
                return {
                  ...alt,
                  status: 'Resolved',
                  notes: [...alt.notes, 'Weight parameters back within safety bounds. Verified consistent.']
                };
              }
              return alt;
            }));
          }

          return updatedRecipe;
        }
        return recipe;
      });
    });

    logEvent('OPERATIONS', `Supervisor adjusted physical kitchen weigh weight logs for formula ID #${recipeId}. Re-tallied balance indices.`);
  };

  const handleUpdateRecipePrice = async (recipeId: string, sellingPrice: number) => {
    setRecipes(prevRecipes => {
      return prevRecipes.map(recipe => {
        if (recipe.id === recipeId) {
          const updated = { ...recipe, sellingPrice };
          const uid = auth.currentUser?.uid;
          if (uid) {
            const path = `users/${uid}/recipes/${recipeId}`;
            setDoc(doc(db, path), updated).catch((err: any) => {
              console.error("Failed to persist recipe price updates to Firestore:", err);
            });
          }
          return updated;
        }
        return recipe;
      });
    });
    logEvent('FORMULA', `Supervisor adjusted selling price of formula ID #${recipeId} to RM ${sellingPrice.toFixed(2)}.`);
  };

  const handleBatchDeductRecipeStock = async (recipeId: string, servingsCount: number) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    logEvent('TRANSACTION', `Automatic recipe deduction executed for ${servingsCount} servings of ${recipe.name}.`);

    const newTransactions: InventoryTransaction[] = [];
    const timestamp = new Date().toISOString();
    const uid = auth.currentUser?.uid;
    const updatedItemsToSync: InventoryItem[] = [];

    // Calculate next inventory synchronously using the current state values
    const nextInventory = inventory.map(item => {
      const componentIdx = recipe.ingredients.findIndex(ing => ing.itemId === item.id);
      if (componentIdx !== -1) {
        const ing = recipe.ingredients[componentIdx];
        const totalDeducted = ing.expectedQuantity * servingsCount;

        let nextQty = Math.max(0, item.quantity - totalDeducted);
        let stockStatus: StockStatus = 'In Stock';
        if (nextQty <= 0) stockStatus = 'Out of Stock';
        else if (nextQty <= item.minStockLevel) stockStatus = 'Low Stock';

        const updatedItem = {
          ...item,
          quantity: Number(nextQty.toFixed(3)),
          stockStatus,
          lastUpdated: timestamp
        };

        const txId = `tx-deduct-${Date.now()}-${componentIdx}-${Math.floor(Math.random() * 100)}`;
        const newTx: InventoryTransaction = {
          id: txId,
          itemId: item.id,
          itemName: item.name,
          quantity: Number(totalDeducted.toFixed(3)),
          type: 'STOCK_OUT',
          usageReason: `Batch Production: ${servingsCount} servings of ${recipe.name}`,
          date: timestamp
        };
        
        newTransactions.push(newTx);
        updatedItemsToSync.push(updatedItem);

        return updatedItem;
      }
      return item;
    });

    // Clean React state updates (no closures or side-effects inside setters)
    setInventory(nextInventory);

    if (newTransactions.length > 0) {
      setTransactions(prev => [...prev, ...newTransactions]);
    }

    // Persist to Firebase exactly once, outside of rendering context to avoid StrictMode double-execution
    if (uid) {
      updatedItemsToSync.forEach(updatedItem => {
        setDoc(doc(db, `users/${uid}/inventory/${updatedItem.id}`), updatedItem).catch(err => {
          console.error(`Failed syncing inventory item ${updatedItem.id} from recipe deduction:`, err);
        });
      });
      newTransactions.forEach(tx => {
        setDoc(doc(db, `users/${uid}/transactions/${tx.id}`), tx).catch(err => {
          console.error(`Failed syncing transaction ${tx.id} from recipe deduction:`, err);
        });
      });
    }
  };

  const handleCreateSalesTransaction = async (
    items: { recipeId: string; quantity: number }[],
    paymentMethod: 'CASH' | 'CARD' | 'E-WALLET' | 'POS_INTEGRATION'
  ) => {
    const timestamp = new Date().toISOString();
    const uid = auth.currentUser?.uid;
    const txId = `POS-${Math.floor(100000 + Math.random() * 900000)}`;

    let totalRevenue = 0;
    let totalCogs = 0;
    let totalQuantity = 0;

    const txItems = items.map(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      const price = recipe?.sellingPrice || (recipe ? recipe.costPerServing * 4.5 : 10);
      const cost = recipe?.costPerServing || 1.5;

      totalRevenue += price * item.quantity;
      totalCogs += cost * item.quantity;
      totalQuantity += item.quantity;

      return {
        recipeId: item.recipeId,
        recipeName: recipe?.name || 'Unknown Item',
        quantity: item.quantity,
        sellingPrice: price,
        costPerServing: cost
      };
    });

    const newTx: SalesTransaction = {
      id: txId,
      date: timestamp,
      items: txItems,
      totalQuantity,
      revenue: Number(totalRevenue.toFixed(2)),
      cost: Number(totalCogs.toFixed(2)),
      paymentMethod
    };

    const newInventoryTransactions: InventoryTransaction[] = [];
    const updatedItemsToSync: Record<string, InventoryItem> = {};

    let currentInv = [...inventory];
    
    // Compute ingredient deduction steps sequentially to handle multi-item baskets
    items.forEach(cartItem => {
      const recipe = recipes.find(r => r.id === cartItem.recipeId);
      if (!recipe) return;

      currentInv = currentInv.map(item => {
        const componentIdx = recipe.ingredients.findIndex(ing => ing.itemId === item.id);
        if (componentIdx !== -1) {
          const ing = recipe.ingredients[componentIdx];
          const totalDeducted = ing.expectedQuantity * cartItem.quantity;

          let nextQty = Math.max(0, item.quantity - totalDeducted);
          let stockStatus: StockStatus = 'In Stock';
          if (nextQty <= 0) stockStatus = 'Out of Stock';
          else if (nextQty <= item.minStockLevel) stockStatus = 'Low Stock';

          const updatedItem = {
            ...item,
            quantity: Number(nextQty.toFixed(3)),
            stockStatus,
            lastUpdated: timestamp
          };

          const invTxId = `tx-sales-deduct-${Date.now()}-${item.id}-${Math.floor(Math.random() * 100)}`;
          const newInvTx: InventoryTransaction = {
            id: invTxId,
            itemId: item.id,
            itemName: item.name,
            quantity: Number(totalDeducted.toFixed(3)),
            type: 'STOCK_OUT',
            usageReason: `POS Order ${txId}: ${cartItem.quantity}x ${recipe.name}`,
            date: timestamp
          };
          
          newInventoryTransactions.push(newInvTx);
          updatedItemsToSync[item.id] = updatedItem; // Deduplicated, stores only the absolute final inventory levels

          return updatedItem;
        }
        return item;
      });
    });

    // Update state cleanly and reactively
    setInventory(currentInv);

    if (newInventoryTransactions.length > 0) {
      setTransactions(prev => [...prev, ...newInventoryTransactions]);
    }

    setSalesTransactions(prev => [newTx, ...prev]);

    // Firestore sync outside of the rendering/calculation pipeline
    if (uid) {
      // Sync each uniquely affected inventory item exactly once to avoid race-condition data overwrites
      Object.values(updatedItemsToSync).forEach(updatedItem => {
        setDoc(doc(db, `users/${uid}/inventory/${updatedItem.id}`), updatedItem).catch(err => {
          console.error(`Failed syncing inventory item ${updatedItem.id} from sales transaction:`, err);
        });
      });

      // Sync the sales transaction itself
      setDoc(doc(db, `users/${uid}/salesTransactions/${txId}`), newTx).catch(err => {
        console.error(`Failed syncing sales transaction ${txId} to Firestore:`, err);
      });

      // Sync inventory transactions logs
      newInventoryTransactions.forEach(invTx => {
        setDoc(doc(db, `users/${uid}/transactions/${invTx.id}`), invTx).catch(err => {
          console.error(`Failed syncing transaction ${invTx.id} from sales transaction:`, err);
        });
      });
    }

    logEvent('TRANSACTION', `Sales checkout complete: Order #${txId}, Total: ${profile.currency} ${totalRevenue.toFixed(2)}, ingredients auto-deducted.`);
  };

  // --- INVENTORY RECONCILIATION STOCK AUDIT ---

  const handleSaveStockAudit = async (audit: StockAudit, reconcileInventory: boolean) => {
    setStockAudits(prev => [audit, ...prev]);

    const uid = auth?.currentUser?.uid;

    if (uid) {
      try {
        await setDoc(doc(db, `users/${uid}/stockAudits/${audit.id}`), audit);
        logEvent('SYSTEM', `Saved Stock Audit: "${audit.id}" containing ${audit.items.length} ingredients.`);
      } catch (err) {
        console.error("Error saving stock audit to firestore:", err);
      }
    } else {
      logEvent('SYSTEM', `Saved Stock Audit: "${audit.id}" locally (guest mode).`);
    }

    if (reconcileInventory) {
      let updatedInventory = [...inventory];
      let newTransactions: InventoryTransaction[] = [];

      for (const auditedItem of audit.items) {
        const invItemIndex = updatedInventory.findIndex(i => i.id === auditedItem.itemId);
        if (invItemIndex !== -1) {
          const originalItem = updatedInventory[invItemIndex];
          const actualQty = auditedItem.actualQuantity;
          const updatedItem = {
            ...originalItem,
            quantity: actualQty,
            stockStatus: (actualQty <= 0 
              ? 'Out of Stock' 
              : actualQty <= originalItem.minStockLevel 
                ? 'Low Stock' 
                : 'In Stock') as any,
            lastUpdated: new Date().toISOString()
          };

          updatedInventory[invItemIndex] = updatedItem;

          if (auditedItem.difference !== 0) {
            const tx: InventoryTransaction = {
              id: `TX-AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              itemId: auditedItem.itemId,
              itemName: auditedItem.itemName,
              quantity: Math.abs(auditedItem.difference),
              type: auditedItem.difference < 0 ? 'WASTE' : 'STOCK_IN',
              usageReason: `Audit Reconciliation Adjustment (${auditedItem.status} Variance)`,
              wasteReason: auditedItem.difference < 0 ? (auditedItem.notes || 'Unaccounted Stock Shortage') : undefined,
              date: new Date().toISOString()
            };
            newTransactions.push(tx);

            if (uid) {
              setDoc(doc(db, `users/${uid}/transactions/${tx.id}`), tx).catch(() => {});
              setDoc(doc(db, `users/${uid}/inventory/${updatedItem.id}`), updatedItem).catch(() => {});
            }
          } else {
            if (uid) {
              setDoc(doc(db, `users/${uid}/inventory/${updatedItem.id}`), updatedItem).catch(() => {});
            }
          }
        }
      }

      setInventory(updatedInventory);
      if (newTransactions.length > 0) {
        setTransactions(prev => [...newTransactions, ...prev]);
      }

      logEvent('SYSTEM', `Reconciled ledger expected stock to match physical count for ${audit.items.length} ingredients.`);
    }
  };

  // --- SUPPLIER COST PROPAGATION ---

  const handleAddSupplier = async (newSup: Omit<Supplier, 'id' | 'suppliedItems'>): Promise<Supplier> => {
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch("/api/suppliers/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newSup.name, uid })
        });
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "A supplier with that name already exists.");
        }
      } catch (err: any) {
        throw new Error(err.message || "Validation failed.");
      }
    } else {
      const normalizedNew = newSup.name.trim().toLowerCase().replace(/\s+/g, ' ');
      const exists = suppliers.some(s => s.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
      if (exists) {
        throw new Error(`A supplier named '${newSup.name}' already exists.`);
      }
    }

    const vendor: Supplier = {
      ...newSup,
      id: `sup-${Date.now()}`,
      suppliedItems: []
    };
    setSuppliers(prev => [...prev, vendor]);
    logEvent('SUPPLIER', `Created new wholesaler profile: ${vendor.name}.`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/suppliers/${vendor.id}`;
      try {
        await setDoc(doc(db, path), vendor);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    return vendor;
  };

  const handleDeleteSupplier = async (id: string) => {
    const item = suppliers.find(s => s.id === id);
    if (!item) return;
    setSuppliers(prev => prev.filter(s => s.id !== id));
    logEvent('SUPPLIER', `Deleted distributor contract details: ${item.name}.`);

    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/suppliers/${id}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  const handleUpdateSupplier = async (updatedSup: Supplier) => {
    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const response = await fetch(`/api/suppliers/${updatedSup.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ item: updatedSup, uid })
        });
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "A supplier with that name already exists.");
        }
      } catch (err: any) {
        throw new Error(err.message || "Validation failed.");
      }
    } else {
      const normalizedNew = updatedSup.name.trim().toLowerCase().replace(/\s+/g, ' ');
      const exists = suppliers.some(s => s.id !== updatedSup.id && s.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
      if (exists) {
        throw new Error(`A supplier named '${updatedSup.name}' already exists.`);
      }
    }

    setSuppliers(prev => prev.map(s => s.id === updatedSup.id ? updatedSup : s));
    logEvent('SUPPLIER', `Updated wholesaler profile parameters for: ${updatedSup.name}`);
    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}/suppliers/${updatedSup.id}`;
      try {
        await setDoc(doc(db, path), updatedSup);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  // Supplier pricing creep logger
  const handleUpdateSupplierPrice = (supplierId: string, itemId: string, newPrice: number) => {
    let priceIncreasePct = 0;
    let targetIngredientName = '';

    // Precalculate doc states for direct async Firestore sync
    let finalSupDoc: Supplier | null = null;
    let finalItemDoc: InventoryItem | null = null;

    const originalSup = suppliers.find(s => s.id === supplierId);
    if (originalSup) {
      const hasItem = originalSup.suppliedItems.some(i => i.itemId === itemId);
      let updatedItems = originalSup.suppliedItems.map(item => {
        if (item.itemId === itemId) {
          priceIncreasePct = item.currentPrice > 0 ? ((newPrice - item.currentPrice) / item.currentPrice) * 100 : 0;
          return {
            ...item,
            prevPrice: item.currentPrice,
            currentPrice: Math.max(0.01, newPrice)
          };
        }
        return item;
      });
      if (!hasItem) {
        updatedItems = [...originalSup.suppliedItems, { itemId, currentPrice: newPrice, prevPrice: newPrice }];
      }
      finalSupDoc = { ...originalSup, suppliedItems: updatedItems };
    }

    const originalItem = inventory.find(i => i.id === itemId);
    if (originalItem) {
      targetIngredientName = originalItem.name;
      finalItemDoc = {
        ...originalItem,
        unitCost: newPrice,
        lastUpdated: new Date().toISOString()
      };
    }

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      if (finalSupDoc) {
        setDoc(doc(db, `users/${uid}/suppliers/${supplierId}`), finalSupDoc).catch(err => {
          console.error("Failed to sync supplier price to Firestore:", err);
        });
      }
      if (finalItemDoc) {
        setDoc(doc(db, `users/${uid}/inventory/${itemId}`), finalItemDoc).catch(err => {
          console.error("Failed to sync inventory price to Firestore:", err);
        });
      }
    }

    // Update the supplier's price records in local state
    setSuppliers(prevSuppliers => {
      return prevSuppliers.map(sup => {
        if (sup.id === supplierId) {
          const updatedItems = sup.suppliedItems.map(item => {
            if (item.itemId === itemId) {
              return {
                ...item,
                prevPrice: item.currentPrice,
                currentPrice: Math.max(0.01, newPrice)
              };
            }
            return item;
          });

          // If item is completely new to supplier suppliedItems list, append
          const hasItem = sup.suppliedItems.some(i => i.itemId === itemId);
          if (!hasItem) {
            return {
              ...sup,
              suppliedItems: [...sup.suppliedItems, { itemId, currentPrice: newPrice, prevPrice: newPrice }]
            };
          }

          return { ...sup, suppliedItems: updatedItems };
        }
        return sup;
      });
    });

    // Propagate cost updates to standard Inventory item unitCost in local state
    setInventory(prevInventory => {
      return prevInventory.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            unitCost: newPrice,
            lastUpdated: new Date().toISOString()
          };
        }
        return item;
      });
    });

    // Check price creep trigger guidelines
    if (priceIncreasePct >= notifications.thresholdRate) {
      const supplierSpikeAlert: Alert = {
        id: `alt-price-${itemId}-${Date.now()}`,
        title: `Supplier price creep: ${targetIngredientName || 'Stock Item'}`,
        severity: priceIncreasePct >= 10 ? 'Critical' : 'Warning',
        description: `Wholesale pricing for ${targetIngredientName || 'Item'} adjusted upwards by ${priceIncreasePct.toFixed(1)}%. Action recommended to guard ingredient margin limits.`,
        date: new Date().toISOString(),
        type: 'Supplier Price Increase',
        status: 'Open',
        rootCause: 'Contract price lock expired. Spot pricing market index shifts.',
        recommendation: `Query other distributors or approach supplier manager to execute bulk commitments for ${targetIngredientName}.`,
        notes: []
      };
      setAlerts(prev => [supplierSpikeAlert, ...prev]);
    }

    // Dynamic cost per serving propagation in Recipes!
    setRecipes(prevRecipes => {
      return prevRecipes.map(recipe => {
        // Calculate new standard recipe cost dynamically if using this ingredient
        const usesIngredient = recipe.ingredients.some(ing => ing.itemId === itemId);
        if (usesIngredient) {
          let updatedCost = 0;
          recipe.ingredients.forEach(ing => {
            const currentItem = inventory.find(i => i.id === ing.itemId);
            const actualCostVal = ing.itemId === itemId ? newPrice : (currentItem ? currentItem.unitCost : 1.0);
            updatedCost += ing.expectedQuantity * actualCostVal;
          });

          return {
            ...recipe,
            costPerServing: Number(updatedCost.toFixed(2))
          };
        }
        return recipe;
      });
    });

    logEvent('SUPPLIER', `Updated invoice unit price log on ingredient ID #${itemId} to RM ${newPrice}. Tallied margin effects.`);
  };

  // --- BULK IMPORT HANDLERS ---

  const handleBulkImportInventory = async (
    data: any[],
    resolutionMode: 'update' | 'create'
  ) => {
    let importedCount = 0;
    
    // Create copies of current state to mutate safely
    let currentSuppliers = [...suppliers];
    let currentInventory = [...inventory];

    for (let index = 0; index < data.length; index++) {
      const item = data[index];
      
      // Match or create supplier
      let matchedSupplier = currentSuppliers.find(s => s.name.toLowerCase() === item.supplier.toLowerCase());
      let sId = '';
      if (matchedSupplier) {
        sId = matchedSupplier.id;
      } else {
        sId = `sup-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const newSup: Supplier = {
          id: sId,
          name: item.supplier,
          contactPerson: 'Imported Vendor',
          email: `sales@${item.supplier.toLowerCase().replace(/[^a-z0-9]/g, '') || 'supplier'}.com`,
          phone: '+60 12-345-0000',
          suppliedItems: []
        };
        currentSuppliers.push(newSup);
        
        if (auth.currentUser) {
          const path = `users/${auth.currentUser.uid}/suppliers/${sId}`;
          try {
            await setDoc(doc(db, path), newSup);
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, path);
          }
        }
      }

      // Check if item exists in inventory (case-insensitive)
      const existingItemIndex = currentInventory.findIndex(i => i.name.toLowerCase() === item.name.toLowerCase());
      const nowStr = new Date().toISOString();

      if (existingItemIndex > -1 && resolutionMode === 'update') {
        // Update existing item fields
        const existingItem = currentInventory[existingItemIndex];
        const updatedItem: InventoryItem = {
          ...existingItem,
          quantity: item.quantity,
          unit: item.unit,
          unitCost: item.cost,
          preferredSupplierId: sId,
          stockStatus: item.stockStatus,
          lastUpdated: nowStr
        };
        currentInventory[existingItemIndex] = updatedItem;

        if (auth.currentUser) {
          const path = `users/${auth.currentUser.uid}/inventory/${updatedItem.id}`;
          try {
            await setDoc(doc(db, path), updatedItem);
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, path);
          }
        }
        importedCount++;
      } else {
        // Create new item
        const suffix = (existingItemIndex > -1 && resolutionMode === 'create') ? ' (New)' : '';
        const itemId = `item-${Date.now()}-${index}-${Math.floor(Math.random() * 1000)}`;
        
        let matchedCategory = 'Baking Staples';
        if (item.name.toLowerCase().includes('matcha') || item.name.toLowerCase().includes('tea') || item.name.toLowerCase().includes('houjicha')) {
          matchedCategory = 'Matcha & Tea';
        } else if (item.name.toLowerCase().includes('milk') || item.name.toLowerCase().includes('cream') || item.name.toLowerCase().includes('dairy')) {
          matchedCategory = 'Dairy';
        } else if (item.name.toLowerCase().includes('flour') || item.name.toLowerCase().includes('butter') || item.name.toLowerCase().includes('staples')) {
          matchedCategory = 'Baking Staples';
        } else if (item.name.toLowerCase().includes('cup') || item.name.toLowerCase().includes('straw') || item.name.toLowerCase().includes('pack')) {
          matchedCategory = 'Packaging';
        } else if (item.name.toLowerCase().includes('syrup') || item.name.toLowerCase().includes('sugar') || item.name.toLowerCase().includes('strawberry')) {
          matchedCategory = 'Syrups';
        }

        const newItem: InventoryItem = {
          id: itemId,
          name: `${item.name}${suffix}`,
          category: matchedCategory,
          quantity: item.quantity,
          unit: item.unit,
          preferredSupplierId: sId,
          unitCost: item.cost,
          minStockLevel: Math.round(item.quantity * 0.2) || 5,
          stockStatus: item.stockStatus,
          lastUpdated: nowStr
        };
        currentInventory.push(newItem);

        if (auth.currentUser) {
          const path = `users/${auth.currentUser.uid}/inventory/${itemId}`;
          try {
            await setDoc(doc(db, path), newItem);
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, path);
          }
        }
        importedCount++;
      }
    }

    setSuppliers(currentSuppliers);
    setInventory(currentInventory);

    // SaaS Notification Success entry
    const notifId = `notif-import-${Date.now()}`;
    setSaasNotifications(prev => [
      {
        id: notifId,
        type: 'Inventory Mismatch',
        title: 'Inventory Bulk Import Completed',
        description: `${importedCount} records imported successfully. Business metrics and AI assistant context have been updated.`,
        timestamp: 'Just now',
        isRead: false,
        severity: 'Information'
      },
      ...prev
    ]);

    logEvent('INVENTORY', `Bulk imported ${importedCount} raw ingredients via CSV scheduler.`);
  };

  const handleBulkImportRecipes = async (
    data: any[],
    resolutionMode: 'update' | 'create'
  ) => {
    let importedRecipesCount = 0;
    
    // Group rows by recipeName
    const grouped: Record<string, any[]> = {};
    data.forEach(row => {
      const nameKey = row.recipeName.trim();
      if (!grouped[nameKey]) {
        grouped[nameKey] = [];
      }
      grouped[nameKey].push(row);
    });

    let currentRecipes = [...recipes];

    for (const [rName, rows] of Object.entries(grouped)) {
      const recipeIngredients = rows.map(row => {
        const matchedItem = inventory.find(i => i.name.toLowerCase() === row.ingredient.toLowerCase());
        return {
          itemId: matchedItem ? matchedItem.id : `item-holder-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          itemName: matchedItem ? matchedItem.name : row.ingredient,
          expectedQuantity: row.expectedQuantity,
          actualQuantity: row.actualQuantity,
          unit: matchedItem ? matchedItem.unit : 'g'
        };
      });

      // Calculate cost per serving
      let costPerServing = 0;
      recipeIngredients.forEach(ing => {
        const itemObj = inventory.find(i => i.id === ing.itemId);
        if (itemObj) {
          costPerServing += ing.expectedQuantity * itemObj.unitCost;
        }
      });

      const existingRecipeIndex = currentRecipes.findIndex(r => r.name.toLowerCase() === rName.toLowerCase());
      let finalRecipe: Recipe;

      // Variance calculation
      let aggregateDeviationPct = 0;
      let count = 0;
      recipeIngredients.forEach(ing => {
        if (ing.expectedQuantity > 0) {
          const itemDev = Math.abs(ing.actualQuantity - ing.expectedQuantity) / ing.expectedQuantity;
          aggregateDeviationPct += itemDev;
          count++;
        }
      });
      const avgDevPct = count > 0 ? (aggregateDeviationPct / count) * 100 : 0;
      const consistencyScore = Math.max(0, Math.min(100, Math.round(100 - (avgDevPct * 2.5))));
      
      let varianceStatus: 'Consistent' | 'Warning' | 'Critical' = 'Consistent';
      if (avgDevPct > 12) {
        varianceStatus = 'Critical';
      } else if (avgDevPct > 4) {
        varianceStatus = 'Warning';
      }

      if (existingRecipeIndex > -1 && resolutionMode === 'update') {
        const existingRecipe = currentRecipes[existingRecipeIndex];
        finalRecipe = {
          ...existingRecipe,
          ingredients: recipeIngredients,
          costPerServing: Number(costPerServing.toFixed(2)) || 1.15,
          consistencyScore,
          varianceStatus,
          varianceTrend: [...existingRecipe.varianceTrend.slice(1), Math.round(avgDevPct)]
        };
        currentRecipes[existingRecipeIndex] = finalRecipe;
      } else {
        const suffix = (existingRecipeIndex > -1 && resolutionMode === 'create') ? ' (Imported)' : '';
        const newRecipeId = `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        
        let matchedCategory = 'Beverage';
        if (rName.toLowerCase().includes('cake') || rName.toLowerCase().includes('cookie') || rName.toLowerCase().includes('brownie')) {
          matchedCategory = 'Dessert';
        } else if (rName.toLowerCase().includes('croissant') || rName.toLowerCase().includes('bread') || rName.toLowerCase().includes('pastry')) {
          matchedCategory = 'Bakery';
        }

        finalRecipe = {
          id: newRecipeId,
          name: `${rName}${suffix}`,
          category: matchedCategory,
          costPerServing: Number(costPerServing.toFixed(2)) || 1.25,
          varianceStatus,
          consistencyScore,
          ingredients: recipeIngredients,
          varianceTrend: [2, 3, Math.round(avgDevPct), Math.round(avgDevPct), Math.round(avgDevPct)]
        };
        currentRecipes.push(finalRecipe);
      }

      if (auth.currentUser) {
        const path = `users/${auth.currentUser.uid}/recipes/${finalRecipe.id}`;
        try {
          await setDoc(doc(db, path), finalRecipe);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
      importedRecipesCount++;
    }

    setRecipes(currentRecipes);

    // SaaS Notification Success entry
    const notifId = `notif-import-${Date.now()}`;
    setSaasNotifications(prev => [
      {
        id: notifId,
        type: 'Severe Recipe Variance',
        title: 'Recipes Bulk Import Completed',
        description: `${importedRecipesCount} formulas imported successfully. Consistency metrics and over-portion alerts recalculate dynamically.`,
        timestamp: 'Just now',
        isRead: false,
        severity: 'Information'
      },
      ...prev
    ]);

    logEvent('FORMULA', `Bulk imported ${importedRecipesCount} formula recipes via CSV scheduler.`);
  };

  const handleBulkImportSuppliers = async (
    data: any[],
    resolutionMode: 'update' | 'create'
  ) => {
    let importedSuppliersCount = 0;

    // Group rows by supplierName
    const grouped: Record<string, any[]> = {};
    data.forEach(row => {
      const nameKey = row.supplierName.trim();
      if (!grouped[nameKey]) {
        grouped[nameKey] = [];
      }
      grouped[nameKey].push(row);
    });

    let currentSuppliers = [...suppliers];

    for (const [sName, rows] of Object.entries(grouped)) {
      const suppliedItems = rows.map(row => {
        const matchedItem = inventory.find(i => i.name.toLowerCase() === row.ingredient.toLowerCase());
        return {
          itemId: matchedItem ? matchedItem.id : `item-holder-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          currentPrice: row.currentPrice,
          prevPrice: row.previousPrice
        };
      });

      const existingSupIndex = currentSuppliers.findIndex(s => s.name.toLowerCase() === sName.toLowerCase());
      let finalSup: Supplier;

      if (existingSupIndex > -1 && resolutionMode === 'update') {
        const existingSup = currentSuppliers[existingSupIndex];
        const mergedSuppliedItems = [...existingSup.suppliedItems];

        suppliedItems.forEach(newItem => {
          const idx = mergedSuppliedItems.findIndex(item => item.itemId === newItem.itemId);
          if (idx > -1) {
            mergedSuppliedItems[idx] = newItem;
          } else {
            mergedSuppliedItems.push(newItem);
          }
        });

        finalSup = {
          ...existingSup,
          suppliedItems: mergedSuppliedItems
        };
        currentSuppliers[existingSupIndex] = finalSup;
      } else {
        const suffix = (existingSupIndex > -1 && resolutionMode === 'create') ? ' (Imported)' : '';
        const newSupId = `sup-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        finalSup = {
          id: newSupId,
          name: `${sName}${suffix}`,
          contactPerson: 'Imported Vendor',
          email: `sales@${sName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'supplier'}.com`,
          phone: '+60 12-345-0000',
          suppliedItems
        };
        currentSuppliers.push(finalSup);
      }

      if (auth.currentUser) {
        const path = `users/${auth.currentUser.uid}/suppliers/${finalSup.id}`;
        try {
          await setDoc(doc(db, path), finalSup);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
      importedSuppliersCount++;
    }

    setSuppliers(currentSuppliers);

    // SaaS Notification Success entry
    const notifId = `notif-import-${Date.now()}`;
    setSaasNotifications(prev => [
      {
        id: notifId,
        type: 'Supplier Price Increase',
        title: 'Suppliers Bulk Import Completed',
        description: `${importedSuppliersCount} wholesalers imported successfully. Wholesaler price hikes and food cost calculations updated.`,
        timestamp: 'Just now',
        isRead: false,
        severity: 'Information'
      },
      ...prev
    ]);

    logEvent('SUPPLIER', `Bulk imported ${importedSuppliersCount} supplier wholesaler profiles via CSV scheduler.`);
  };

  // --- ALERTS DEVIATION RESOLUTION NOTES ---

  const handleResolveAlert = (id: string, notes?: string) => {
    setAlerts(prev => prev.map(alt => {
      if (alt.id === id) {
        return {
          ...alt,
          status: 'Resolved',
          notes: notes ? [...alt.notes, notes] : alt.notes
        };
      }
      return alt;
    }));
    logEvent('ALERTS', `Marked alert ID #${id} as resolved. Committed correction logs.`);
  };

  const handleAddAlertNote = (id: string, noteText: string) => {
    setAlerts(prev => prev.map(alt => {
      if (alt.id === id) {
        return {
          ...alt,
          notes: [...alt.notes, noteText]
        };
      }
      return alt;
    }));
    logEvent('ALERTS', `Pinned validation comment to incident log #${id}.`);
  };

  const handleResolveRecommendation = async (id: string) => {
    let recommendationToSave: Recommendation | null = null;
    
    setRecommendations(prev => prev.map(rec => {
      if (rec.id === id) {
        const updatedStatus = rec.status === 'Resolved' ? 'Open' : 'Resolved';
        recommendationToSave = {
          ...rec,
          status: updatedStatus
        };
        return recommendationToSave;
      }
      return rec;
    }));

    const statusMsg = recommendationToSave && (recommendationToSave as Recommendation).status === 'Resolved' ? 'resolved' : 'reopened';
    logEvent('OPERATIONS', `Recommendation ID #${id} is now ${statusMsg}.`);

    if (auth.currentUser && recommendationToSave) {
      const path = `users/${auth.currentUser.uid}/recommendations/${id}`;
      try {
        await setDoc(doc(db, path), recommendationToSave);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const handleExplainRecommendation = (prompt: string) => {
    handleToggleChat(true);
    setAiAssistantPrompt(prompt);
  };

  // --- GENERAL CONTROLLERS ---

  const handleUpdateProfile = async (p: BusinessProfile) => {
    setProfile(p);
    localStorage.setItem(`catch_it_business_profile_${p.email}`, JSON.stringify(p));
    logEvent('SETTINGS', 'Updated principal company profile parameters.');
    if (auth.currentUser) {
      try {
        await setDoc(doc(db, `users/${auth.currentUser.uid}/businessProfile/default`), p);
      } catch (err) {
        console.error("Failed to save profile to Firestore:", err);
      }
    }
  };

  const handleUpdateNotifications = async (n: NotificationSettings) => {
    setNotifications(n);
    logEvent('SETTINGS', 'Configured active threat criteria and notification variables.');
    if (auth.currentUser) {
      try {
        await setDoc(doc(db, `users/${auth.currentUser.uid}/notificationSettings/default`), n);
      } catch (err) {
        console.error("Failed to save notification settings:", err);
      }
    }
  };

  const handleSubmitTicket = (ticket: Omit<SupportTicket, 'id' | 'date' | 'status'>) => {
    const newTk: SupportTicket = {
      ...ticket,
      id: `tk-${Date.now()}`,
      date: new Date().toLocaleDateString(),
      status: 'Open'
    };
    setSupportTickets(prev => [...prev, newTk]);
    logEvent('SYSTEM', `Logged incident dispatcher ticket: "${ticket.subject}".`);
  };

  // --- SECURE SERVER SIDE GEMINI TRIGGER CORNER ---

  const handleTriggerGenerativeAI = async () => {
    setAiIsGenerating(true);
    setAiGeneratedAdvice(null);
    logEvent('AI_COPILOT', 'Requesting secure server-side model audit from Google Gemini.');

    try {
      const response = await fetch('/api/gemini-recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          inventory,
          recipes,
          suppliers,
          alerts,
          businessProfile: profile
        })
      });

      const contentType = response.headers.get('content-type');
      if (!response.ok || !contentType || !contentType.includes('application/json')) {
        throw new Error(`Failed to generate recommendations. Status: ${response.status}`);
      }

      const data = await response.json();
      setAiGeneratedAdvice(data.text);
      logEvent('AI_COPILOT', `Successfully retrieved Gemini advice via proxy: ${data.source}.`);
    } catch (err: any) {
      console.error('Gemini diagnostic call failed, executing offline heuristics:', err);
      // Beautiful local fallback
      const localAdvice = `🎯 Local Diagnostic Heuristics (Secure Failover mode)

[CRITICAL ISSUE] French Almond Scone Spoilage
- Trend: Staff currently portion 0.35kg butter per batch, exceeding recipe spec of 0.3kg (+16%).
- Correction: Require cooks to lock scales on zero tare weight prior to dumping fats into pastry bins.
- Month-on-Month saving target: RM 140.00 / month

[CREEP ALERT] Butter Supplier price hikes
- Trend: Apex Beans & Sunrise Wholesale increased butter scone s1 rates by RM 1.20/kg (+12%).
- Correction: Restructure monthly baking orders or audit other regional bulk creamery accounts to lock pricing contracts.
- Month-on-Month saving target: RM 95.00 / month

[OPERATIONS TASK] Standardize Scales
- Task: Check digital weighing scales weekly. Keep straightforward visual portion guides.`;
      setAiGeneratedAdvice(localAdvice);
      logEvent('AI_COPILOT', 'Heuristics fallback launched due to network connection blocks.');
    } finally {
      setAiIsGenerating(false);
    }
  };

  // --- RENDER ROUTING MATRIX ---

  if (appPhase === 'SPLASH') {
    return (
      <div 
        className="min-h-screen text-[#F8FAFC] font-sans flex flex-col justify-between items-center p-8 md:p-16 relative overflow-hidden select-none" 
        style={{ background: 'radial-gradient(circle at 50% 45%, #04152D 0%, #020817 100%)' }}
        id="splash-screen"
      >
        {/* 1. Vignette layer to draw focus to the center */}
        <div 
          className="absolute inset-0 pointer-events-none z-0" 
          style={{ background: 'radial-gradient(circle at 50% 45%, transparent 25%, #020817 95%)' }}
        ></div>

        {/* 2. Organic Film Grain / Noise Overlay (1.2% opacity) */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.012] pointer-events-none z-0 mix-blend-overlay" xmlns="http://www.w3.org/2000/svg">
          <filter id="premiumNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#premiumNoise)" />
        </svg>

        {/* 3. Infinite soft center spotlight effect behind the logo */}
        <div className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[450px] h-[450px] bg-[#5EEAD4]/[0.035] rounded-full blur-[85px] pointer-events-none"></div>

        {/* 4. Large atmospheric radial teal glow behind logo area */}
        <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-r from-[#14B8A6]/[0.05] to-transparent rounded-full blur-[120px] pointer-events-none animate-slow-glow"></div>
        
        {/* 5. Minimal luxurious curved wave levels (Vision Pro style) with edge-fade linear gradients */}
        <div className="absolute inset-x-0 bottom-0 h-[45vh] pointer-events-none overflow-hidden opacity-30 select-none z-0">
          <svg className="w-full h-full min-w-[1240px] absolute left-1/2 -translate-x-1/2 bottom-[-15%]" viewBox="0 0 1440 600" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Wave 1 */}
            <path 
              d="M-100 600 C350 480, 1090 480, 1540 600" 
              stroke="url(#ambientWaveGrad1)" 
              strokeWidth="1.2" 
              strokeOpacity="0.22" 
              fill="none" 
            />
            {/* Wave 2 */}
            <path 
              d="M-50 560 C400 390, 1040 390, 1490 560" 
              stroke="url(#ambientWaveGrad2)" 
              strokeWidth="1" 
              strokeOpacity="0.14" 
              fill="none" 
            />
            {/* Wave 3 */}
            <path 
              d="M-120 520 C320 310, 1120 310, 1560 520" 
              stroke="url(#ambientWaveGrad1)" 
              strokeWidth="0.8" 
              strokeOpacity="0.08" 
              fill="none" 
            />
            {/* Wave 4 */}
            <path 
              d="M-80 480 C360 220, 1080 220, 1520 480" 
              stroke="url(#ambientWaveGrad3)" 
              strokeWidth="0.8" 
              strokeOpacity="0.04" 
              fill="none" 
            />
            
            <defs>
              <linearGradient id="ambientWaveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#14B8A6" stopOpacity="0" />
                <stop offset="30%" stopColor="#14B8A6" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#5EEAD4" stopOpacity="0.8" />
                <stop offset="70%" stopColor="#14B8A6" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="ambientWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0D9488" stopOpacity="0" />
                <stop offset="40%" stopColor="#14B8A6" stopOpacity="0.6" />
                <stop offset="60%" stopColor="#0D9488" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="ambientWaveGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#14B8A6" stopOpacity="0" />
                <stop offset="50%" stopColor="#5EEAD4" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* 6. Tiny delicate floating particle nodes */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          {/* Particle 1 */}
          <div className="absolute left-[24%] top-[28%] w-1.5 h-1.5 rounded-full bg-[#5EEAD4]/20 blur-[0.5px] animate-particle-1"></div>
          {/* Particle 2 */}
          <div className="absolute right-[22%] top-[34%] w-1.5 h-1.5 rounded-full bg-[#14B8A6]/25 blur-[0.2px] animate-particle-2"></div>
          {/* Particle 3 */}
          <div className="absolute left-[18%] top-[68%] w-1.5 h-1.5 rounded-full bg-[#5EEAD4]/15 blur-[0.7px] animate-particle-2"></div>
          {/* Particle 4 */}
          <div className="absolute right-[15%] top-[60%] w-1.5 h-1.5 rounded-full bg-[#14B8A6]/30 blur-[0.4px] animate-particle-1"></div>
          {/* Particle 5 */}
          <div className="absolute left-[48%] top-[12%] w-1.5 h-1.5 rounded-full bg-[#5EEAD4]/20 blur-[0.3px] animate-particle-1"></div>
        </div>

        {/* Hero Section Container (Perfectly Centered Vertically) */}
        <div className="flex flex-col items-center max-w-xl text-center z-10 my-auto space-y-10">
          
          {/* Logo Section - High-fidelity Glass container with abstract operational growth trend */}
          <div className="relative animate-soft-float">
            {/* Soft, premium, non-neon indicator radial glow */}
            <div className="absolute inset-x-0 -top-4 bottom-0 bg-[#14B8A6]/15 rounded-full blur-2xl scale-150"></div>
            
            <div id="logo-badge" className="relative inline-flex items-center justify-center w-28 h-28 bg-gradient-to-b from-[#14B8A6]/20 via-[#04152D]/40 to-[#020817]/90 backdrop-blur-xl border border-[#14B8A6]/20 rounded-[32px] shadow-2xl shadow-black/80">
              {/* Top reflection highlight */}
              <div className="absolute inset-x-6 top-0.5 h-px bg-gradient-to-r from-transparent via-[#5EEAD4]/60 to-transparent"></div>
              
              <svg className="w-16 h-16 text-[#14B8A6]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Horizontal bottom rail */}
                <path d="M20 78H80" stroke="#14B8A6" strokeWidth="5.5" strokeLinecap="round" opacity="0.8" />
                {/* Underglow for the trend line */}
                <path d="M20 68L42 48L55 56L80 26" stroke="#14B8A6" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" className="opacity-15 blur-sm" />
                {/* The main trend line */}
                <path d="M20 68L42 48L55 56L80 26" stroke="url(#logoLineGradient)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                {/* Arrowhead at top-right */}
                <path d="M66 26H80V40" stroke="#5EEAD4" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                {/* Dot at start of trend line */}
                <circle cx="20" cy="68" r="5.5" fill="#5EEAD4" />
                
                <defs>
                  <linearGradient id="logoLineGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#14B8A6" />
                    <stop offset="100%" stopColor="#5EEAD4" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
 
          {/* Typography Block */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-[-0.03em] text-[#F8FAFC] font-sans" id="product-title">
              Catch-It <span className="text-[#14B8A6]">AI</span>
            </h1>
            <p className="text-base md:text-lg text-[#94A3B8] font-normal tracking-wide max-w-sm mx-auto leading-relaxed opacity-95" id="product-tagline">
              Catch It Before It Costs You.
            </p>
          </div>

          {/* Premium Capsule glass gradient Action Button */}
          <div className="pt-2">
            <button
              onClick={handleSplashContinue}
              className="px-12 py-4 bg-gradient-to-r from-[#0D9488]/85 to-[#14B8A6]/75 hover:from-[#0D9488] hover:to-[#14B8A6] text-[#F8FAFC] font-semibold text-base rounded-full select-none flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(20,184,166,0.15)] border border-[#14B8A6]/30 transition-all hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(20,184,166,0.3)] active:scale-[0.98] cursor-pointer group duration-300"
              id="btn-splash-continue"
            >
              <span>Enter Workspace</span>
              <span className="group-hover:translate-x-1.5 transition-transform duration-300 ml-1.5 font-sans text-xl leading-none">&rarr;</span>
            </button>
          </div>

        </div>

        {/* Quiet premium status footer matching Apple Design Checkmark & Text (Absolutely Positioned at Bottom) */}
        <div className="absolute bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 z-10 w-auto">
          <div id="trust-statement" className="flex items-center gap-2 text-xs text-[#94A3B8]/60 tracking-[0.12em] uppercase select-none font-semibold whitespace-nowrap">
            <svg className="w-4 h-4 text-[#14B8A6]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>Secure Business Operations</span>
          </div>
        </div>
      </div>
    );
  }

  if (appPhase === 'AUTH') {
    return (
      <AuthModule
        initialMode="LOGIN"
        onAuthSuccess={handleAuthComplete}
        onBackToLanding={() => {}}
      />
    );
  }

  if (appPhase === 'SETUP_WIZARD') {
    return <SetupWizard businessName={profile.name} onSetupComplete={handleSetupWizardComplete} />;
  }

  // PLATFORM LAYOUT SHELL
  return (
    <MainLayout
      currentTab={activeTab}
      onTabChange={setActiveTab}
      canGoBack={tabHistory.length > 0}
      onGoBack={handleGoBack}
      businessName={profile.name}
      alerts={alerts}
      onLogout={handleLogout}
      saasNotifications={saasNotifications}
      onMarkRead={handleMarkNotifRead}
      onMarkAllRead={handleMarkAllNotifsRead}
      subscriptionPlan={subscriptionPlan}
      isTourActive={tourActive}
      onUpgradeClick={() => {
        setGatingTargetPlan(subscriptionPlan === 'Starter' ? 'Pro' : 'Premium');
        setIsGatingModalOpen(true);
      }}
    >
      {/* Dynamic Tab view rendering */}
      {activeTab === 'dashboard' && (
        <DashboardView
          alerts={alerts}
          inventory={inventory}
          recipes={recipes}
          suppliers={suppliers}
          transactions={transactions}
          salesTransactions={salesTransactions}
          stockAudits={stockAudits}
          onExplainMetric={handleExplainMetric}
          onNavigate={setActiveTab}
          onQuickAddStock={() => setActiveTab('inventory')}
          onQuickAddRecipe={() => {
            if (subscriptionPlan === 'Starter') {
              setGatingTargetPlan('Pro');
              setIsGatingModalOpen(true);
            } else {
              setActiveTab('recipes');
            }
          }}
          onQuickAddSupplier={() => {
            if (subscriptionPlan === 'Starter') {
              setGatingTargetPlan('Pro');
              setIsGatingModalOpen(true);
            } else {
              setActiveTab('suppliers');
            }
          }}
          notifications={saasNotifications}
          subscriptionPlan={subscriptionPlan}
          profile={profile}
        />
      )}

      {activeTab === 'notifications' && (
        <NotificationsCenterView
          notifications={saasNotifications}
          onMarkRead={handleMarkNotifRead}
          onMarkAllRead={handleMarkAllNotifsRead}
          onClearRead={handleClearReadNotifs}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'health-score' && (
        <HealthScoreView
          inventory={inventory}
          recipes={recipes}
          suppliers={suppliers}
          alerts={alerts}
          transactions={transactions}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'business-profile' && (
        <BusinessProfileView
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
        />
      )}

      {activeTab === 'inventory' && (
        <InventoryView
          inventory={inventory}
          transactions={transactions}
          suppliers={suppliers}
          purchaseHistory={purchaseHistory}
          onAddInventoryItem={handleAddInventoryItem}
          onEditInventoryItem={handleEditInventoryItem}
          onDeleteInventoryItem={handleDeleteInventoryItem}
          onRecordTransaction={handleRecordTransaction}
          onBulkImportInventory={handleBulkImportInventory}
          onRecordPurchase={handleRecordPurchase}
          onAddSupplier={handleAddSupplier}
          categories={categories.map(c => c.name)}
          units={units.map(u => u.name)}
          warehouses={warehouses.map(w => w.name)}
        />
      )}

      {activeTab === 'reconciliation' && (
        <ReconciliationView
          inventory={inventory}
          stockAudits={stockAudits}
          profile={profile}
          currentUserEmail={auth?.currentUser?.email || 'staff@cafe.com'}
          onSaveStockAudit={handleSaveStockAudit}
        />
      )}

      {activeTab === 'recipes' && (
        <RecipesView
          recipes={recipes}
          inventory={inventory}
          onAddRecipe={handleAddRecipe}
          onDeleteRecipe={handleDeleteRecipe}
          onUpdateRecipeIngredient={handleUpdateRecipeIngredient}
          onBulkImportRecipes={handleBulkImportRecipes}
          onBatchDeductRecipeStock={handleBatchDeductRecipeStock}
        />
      )}

      {activeTab === 'menu-pos' && (
        <MenuPosView
          recipes={recipes}
          inventory={inventory}
          currency={profile.currency}
          salesTransactions={salesTransactions}
          onCreateSalesTransaction={handleCreateSalesTransaction}
          onLogEvent={logEvent}
        />
      )}

      {activeTab === 'suppliers' && (
        <SuppliersView
          suppliers={suppliers}
          inventory={inventory}
          onAddSupplier={handleAddSupplier}
          onDeleteSupplier={handleDeleteSupplier}
          onUpdateSupplierPrice={handleUpdateSupplierPrice}
          onBulkImportSuppliers={handleBulkImportSuppliers}
          onUpdateSupplier={handleUpdateSupplier}
          onAddInventoryItem={handleAddInventoryItem}
          onEditInventoryItem={handleEditInventoryItem}
        />
      )}

      {activeTab === 'alerts' && (
        <AlertsView
          alerts={alerts}
          onResolveAlert={handleResolveAlert}
          onAddAlertNote={handleAddAlertNote}
        />
      )}

      {activeTab === 'reports' && (
        <ReportsView
          inventory={inventory}
          recipes={recipes}
          suppliers={suppliers}
          transactions={transactions}
          profile={profile}
          stockAudits={stockAudits}
          purchaseHistory={purchaseHistory}
        />
      )}

      {activeTab === 'food-cost' && (
        <FoodCostView
          inventory={inventory}
          recipes={recipes}
          suppliers={suppliers}
          profile={profile}
        />
      )}

      {activeTab === 'recommendations' && (
        <AIRecommendationsView
          recommendations={recommendations}
          inventory={inventory}
          recipes={recipes}
          suppliers={suppliers}
          alerts={alerts}
          onTriggerGenerativeAI={handleTriggerGenerativeAI}
          aiGeneratedAdvice={aiGeneratedAdvice}
          aiIsGenerating={aiIsGenerating}
          onResolveRecommendation={handleResolveRecommendation}
          onExplainRecommendation={handleExplainRecommendation}
        />
      )}

      {activeTab === 'activity' && (
        <ActivityView logs={activityLogs} />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          profile={profile}
          notifications={notifications}
          onUpdateProfile={handleUpdateProfile}
          onUpdateNotifications={handleUpdateNotifications}
          subscriptionPlan={subscriptionPlan}
          onUpdatePlan={handleUpdatePlan}
          categories={categories.map(c => c.name)}
          units={units.map(u => u.name)}
          warehouses={warehouses.map(w => w.name)}
          onAddCategory={handleAddCategory}
          onAddUnit={handleAddUnit}
          onAddWarehouse={handleAddWarehouse}
        />
      )}

      {activeTab === 'help' && (
        <HelpView
          tickets={supportTickets}
          onSubmitTicket={handleSubmitTicket}
          onStartTour={() => {
            setActiveTab('dashboard');
            setTourActive(true);
          }}
        />
      )}

      <AIAssistantView
        profile={profile}
        inventory={inventory}
        recipes={recipes}
        suppliers={suppliers}
        alerts={alerts}
        transactions={transactions}
        salesTransactions={salesTransactions}
        subscriptionPlan={subscriptionPlan}
        onNavigate={setActiveTab}
        isOpen={isChatOpen}
        onToggle={handleToggleChat}
        triggerPrompt={aiAssistantPrompt}
        onPromptTriggered={() => setAiAssistantPrompt(null)}
      />

      {/* Global SaaS Feature Gating Interactive Modal Checkout */}
      <UpgradeModal
        isOpen={isGatingModalOpen}
        onClose={() => setIsGatingModalOpen(false)}
        currentPlan={subscriptionPlan}
        onUpgrade={handleUpdatePlan}
        targetPlan={gatingTargetPlan}
      />
      <DashboardTour
        active={tourActive}
        onClose={() => setTourActive(false)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </MainLayout>
  );
}
