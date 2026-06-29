import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { calculateBusinessMetrics } from "./src/utils/businessCalculations";
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);
interface UserProfile {
  businessName: string;
  email: string;
  contactNumber?: string;
  password?: string;
}

const registeredUsers: UserProfile[] = [
  {
    businessName: "Matcha-Kita",
    email: "najwamohdamin4@gmail.com",
    contactNumber: "+60123456789",
    password: "MatchaKita123!"
  }
];

const activeSessions: Record<string, UserProfile> = {};

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Real login API Endpoint
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, error: "Email and Password are required." });
    }

    const user = registeredUsers.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return res.json({ success: false, error: "Invalid Email or Password" });
    }

    // Create session token
    const token = `sess_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`;
    activeSessions[token] = {
      businessName: user.businessName,
      email: user.email,
      contactNumber: user.contactNumber
    };

    return res.json({
      success: true,
      token,
      user: {
        email: user.email,
        businessName: user.businessName,
        contactNumber: user.contactNumber
      }
    });
  });

  // Real registration API Endpoint
  app.post("/api/auth/register", (req, res) => {
    const { businessName, email, contactNumber, password } = req.body;
    if (!businessName || !email || !password) {
      return res.json({ success: false, error: "Business name, email, and password are required." });
    }

    const exists = registeredUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.json({ success: false, error: "A business is already registered with this email." });
    }

    const newUser: UserProfile = {
      businessName,
      email,
      contactNumber,
      password
    };
    registeredUsers.push(newUser);

    const token = `sess_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`;
    activeSessions[token] = {
      businessName: newUser.businessName,
      email: newUser.email,
      contactNumber: newUser.contactNumber
    };

    return res.json({
      success: true,
      token,
      user: {
        email: newUser.email,
        businessName: newUser.businessName,
        contactNumber: newUser.contactNumber
      }
    });
  });

  // Google Login API Endpoint
  app.post("/api/auth/google-login", (req, res) => {
    const { email, businessName, uid } = req.body;
    if (!email) {
      return res.json({ success: false, error: "Google authenticated email is required." });
    }

    let user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      user = {
        businessName: businessName || "My Matcha Business",
        email,
        contactNumber: ""
      };
      registeredUsers.push(user);
    }

    const token = `sess_google_${uid}_${Math.random().toString(36).substring(2)}`;
    activeSessions[token] = {
      businessName: user.businessName,
      email: user.email,
      contactNumber: user.contactNumber
    };

    return res.json({
      success: true,
      token,
      user: {
        email: user.email,
        businessName: user.businessName,
        contactNumber: user.contactNumber
      }
    });
  });

  // Verify dynamic active session API Endpoint
  app.get("/api/auth/session", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.json({ success: false, error: "Missing authorization token header." });
    }

    const token = authHeader.replace("Bearer ", "");
    const session = activeSessions[token];
    if (!session) {
      return res.json({ success: false, error: "Invalid or expired session token." });
    }

    return res.json({
      success: true,
      user: session
    });
  });

  // Validate ingredient duplicate check on backend/database before saving (to prevent race conditions)
  app.post("/api/inventory/validate", async (req, res) => {
    const { name, id, uid } = req.body;
    if (!name || !uid) {
      return res.status(400).json({ error: "Name and user identifier (uid) are required." });
    }

    try {
      const snap = await getDocs(collection(db, `users/${uid}/inventory`));
      const items = snap.docs.map(doc => doc.data());

      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(name);

      const duplicate = items.find(item => {
        if (id && item.id === id) return false;
        return normalizeName(item.name) === normalizedNewName;
      });

      if (duplicate) {
        return res.status(409).json({
          error: `An ingredient named '${duplicate.name}' already exists in Category '${duplicate.category}'.`
        });
      }

      return res.status(200).json({ valid: true });
    } catch (error) {
      console.error("Backend ingredient validation failed:", error);
      return res.status(500).json({ error: "Failed to perform database validation check." });
    }
  });

  // Backend endpoint to create ingredient with duplicate validation check
  app.post("/api/inventory", async (req, res) => {
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }

    try {
      const snap = await getDocs(collection(db, `users/${uid}/inventory`));
      const items = snap.docs.map(doc => doc.data());

      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(item.name);

      const duplicate = items.find(i => normalizeName(i.name) === normalizedNewName);
      if (duplicate) {
        return res.status(409).json({
          error: `An ingredient named '${duplicate.name}' already exists in Category '${duplicate.category}'.`
        });
      }

      const itemId = item.id || `item-${Date.now()}`;
      const newItem = {
        ...item,
        id: itemId,
        lastUpdated: new Date().toISOString()
      };
      await setDoc(doc(db, `users/${uid}/inventory/${itemId}`), newItem);

      return res.status(201).json({ success: true, item: newItem });
    } catch (error) {
      console.error("Backend ingredient save failed:", error);
      return res.status(500).json({ error: "Failed to save ingredient to database due to backend error." });
    }
  });

  // Backend endpoint to update ingredient with duplicate validation check
  app.put("/api/inventory/:id", async (req, res) => {
    const { id } = req.params;
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }

    try {
      const snap = await getDocs(collection(db, `users/${uid}/inventory`));
      const items = snap.docs.map(doc => doc.data());

      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(item.name);

      const duplicate = items.find(i => i.id !== id && normalizeName(i.name) === normalizedNewName);
      if (duplicate) {
        return res.status(409).json({
          error: `An ingredient named '${duplicate.name}' already exists in Category '${duplicate.category}'.`
        });
      }

      const updatedItem = {
        ...item,
        id,
        lastUpdated: new Date().toISOString()
      };
      await setDoc(doc(db, `users/${uid}/inventory/${id}`), updatedItem);

      return res.status(200).json({ success: true, item: updatedItem });
    } catch (error) {
      console.error("Backend ingredient update failed:", error);
      return res.status(500).json({ error: "Failed to update ingredient in database due to backend error." });
    }
  });

  // --- SUPPLIERS BACKEND VALIDATION & SAVING ENDPOINTS ---
  app.post("/api/suppliers/validate", async (req, res) => {
    const { name, id, uid } = req.body;
    if (!name || !uid) {
      return res.status(400).json({ error: "Name and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/suppliers`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(name);
      const duplicate = items.find(item => {
        if (id && item.id === id) return false;
        return normalizeName(item.name) === normalizedNewName;
      });
      if (duplicate) {
        return res.status(409).json({ error: `A supplier named '${duplicate.name}' already exists.` });
      }
      return res.status(200).json({ valid: true });
    } catch (error) {
      console.error("Backend supplier validation failed:", error);
      return res.status(500).json({ error: "Failed to perform database validation check." });
    }
  });

  app.post("/api/suppliers", async (req, res) => {
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/suppliers`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const duplicate = items.find(i => normalizeName(i.name) === normalizeName(item.name));
      if (duplicate) {
        return res.status(409).json({ error: `A supplier named '${duplicate.name}' already exists.` });
      }
      const supplierId = item.id || `sup-${Date.now()}`;
      const newItem = { ...item, id: supplierId };
      await setDoc(doc(db, `users/${uid}/suppliers/${supplierId}`), newItem);
      return res.status(201).json({ success: true, item: newItem });
    } catch (error) {
      console.error("Backend supplier save failed:", error);
      return res.status(500).json({ error: "Failed to save supplier." });
    }
  });

  app.put("/api/suppliers/:id", async (req, res) => {
    const { id } = req.params;
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/suppliers`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const duplicate = items.find(i => i.id !== id && normalizeName(i.name) === normalizeName(item.name));
      if (duplicate) {
        return res.status(409).json({ error: `A supplier named '${duplicate.name}' already exists.` });
      }
      const updatedItem = { ...item, id };
      await setDoc(doc(db, `users/${uid}/suppliers/${id}`), updatedItem);
      return res.status(200).json({ success: true, item: updatedItem });
    } catch (error) {
      console.error("Backend supplier update failed:", error);
      return res.status(500).json({ error: "Failed to update supplier." });
    }
  });

  // --- RECIPES / MENU ITEMS BACKEND VALIDATION & SAVING ENDPOINTS ---
  app.post("/api/recipes/validate", async (req, res) => {
    const { name, id, uid } = req.body;
    if (!name || !uid) {
      return res.status(400).json({ error: "Name and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/recipes`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(name);
      const duplicate = items.find(item => {
        if (id && item.id === id) return false;
        return normalizeName(item.name) === normalizedNewName;
      });
      if (duplicate) {
        return res.status(409).json({ error: `A recipe/menu item named '${duplicate.name}' already exists.` });
      }
      return res.status(200).json({ valid: true });
    } catch (error) {
      console.error("Backend recipe validation failed:", error);
      return res.status(500).json({ error: "Failed to perform database validation check." });
    }
  });

  app.post("/api/recipes", async (req, res) => {
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/recipes`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const duplicate = items.find(i => normalizeName(i.name) === normalizeName(item.name));
      if (duplicate) {
        return res.status(409).json({ error: `A recipe/menu item named '${duplicate.name}' already exists.` });
      }
      const recipeId = item.id || `recipe-${Date.now()}`;
      const newItem = {
        ...item,
        id: recipeId,
        varianceStatus: item.varianceStatus || 'Consistent',
        consistencyScore: item.consistencyScore || 100,
        varianceTrend: item.varianceTrend || [100, 100, 100]
      };
      await setDoc(doc(db, `users/${uid}/recipes/${recipeId}`), newItem);
      return res.status(201).json({ success: true, item: newItem });
    } catch (error) {
      console.error("Backend recipe save failed:", error);
      return res.status(500).json({ error: "Failed to save recipe." });
    }
  });

  // --- CATEGORIES BACKEND VALIDATION & SAVING ENDPOINTS ---
  app.post("/api/categories/validate", async (req, res) => {
    const { name, id, uid } = req.body;
    if (!name || !uid) {
      return res.status(400).json({ error: "Name and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/categories`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(name);
      const duplicate = items.find(item => {
        if (id && item.id === id) return false;
        return normalizeName(item.name) === normalizedNewName;
      });
      if (duplicate) {
        return res.status(409).json({ error: `A category named '${duplicate.name}' already exists.` });
      }
      return res.status(200).json({ valid: true });
    } catch (error) {
      console.error("Backend category validation failed:", error);
      return res.status(500).json({ error: "Failed to perform database validation check." });
    }
  });

  app.post("/api/categories", async (req, res) => {
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/categories`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const duplicate = items.find(i => normalizeName(i.name) === normalizeName(item.name));
      if (duplicate) {
        return res.status(409).json({ error: `A category named '${duplicate.name}' already exists.` });
      }
      const categoryId = item.id || `cat-${Date.now()}`;
      const newItem = { ...item, id: categoryId };
      await setDoc(doc(db, `users/${uid}/categories/${categoryId}`), newItem);
      return res.status(201).json({ success: true, item: newItem });
    } catch (error) {
      console.error("Backend category save failed:", error);
      return res.status(500).json({ error: "Failed to save category." });
    }
  });

  // --- UNITS OF MEASUREMENT BACKEND VALIDATION & SAVING ENDPOINTS ---
  app.post("/api/units/validate", async (req, res) => {
    const { name, id, uid } = req.body;
    if (!name || !uid) {
      return res.status(400).json({ error: "Name and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/units`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(name);
      const duplicate = items.find(item => {
        if (id && item.id === id) return false;
        return normalizeName(item.name) === normalizedNewName;
      });
      if (duplicate) {
        return res.status(409).json({ error: `A unit of measurement named '${duplicate.name}' already exists.` });
      }
      return res.status(200).json({ valid: true });
    } catch (error) {
      console.error("Backend unit validation failed:", error);
      return res.status(500).json({ error: "Failed to perform database validation check." });
    }
  });

  app.post("/api/units", async (req, res) => {
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/units`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const duplicate = items.find(i => normalizeName(i.name) === normalizeName(item.name));
      if (duplicate) {
        return res.status(409).json({ error: `A unit of measurement named '${duplicate.name}' already exists.` });
      }
      const unitId = item.id || `unit-${Date.now()}`;
      const newItem = { ...item, id: unitId };
      await setDoc(doc(db, `users/${uid}/units/${unitId}`), newItem);
      return res.status(201).json({ success: true, item: newItem });
    } catch (error) {
      console.error("Backend unit save failed:", error);
      return res.status(500).json({ error: "Failed to save unit." });
    }
  });

  // --- WAREHOUSES BACKEND VALIDATION & SAVING ENDPOINTS ---
  app.post("/api/warehouses/validate", async (req, res) => {
    const { name, id, uid } = req.body;
    if (!name || !uid) {
      return res.status(400).json({ error: "Name and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/warehouses`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedNewName = normalizeName(name);
      const duplicate = items.find(item => {
        if (id && item.id === id) return false;
        return normalizeName(item.name) === normalizedNewName;
      });
      if (duplicate) {
        return res.status(409).json({ error: `A warehouse named '${duplicate.name}' already exists.` });
      }
      return res.status(200).json({ valid: true });
    } catch (error) {
      console.error("Backend warehouse validation failed:", error);
      return res.status(500).json({ error: "Failed to perform database validation check." });
    }
  });

  app.post("/api/warehouses", async (req, res) => {
    const { item, uid } = req.body;
    if (!item || !uid) {
      return res.status(400).json({ error: "Item details and user identifier (uid) are required." });
    }
    try {
      const snap = await getDocs(collection(db, `users/${uid}/warehouses`));
      const items = snap.docs.map(doc => doc.data());
      const normalizeName = (n: string) => n.trim().toLowerCase().replace(/\s+/g, ' ');
      const duplicate = items.find(i => normalizeName(i.name) === normalizeName(item.name));
      if (duplicate) {
        return res.status(409).json({ error: `A warehouse named '${duplicate.name}' already exists.` });
      }
      const warehouseId = item.id || `wh-${Date.now()}`;
      const newItem = { ...item, id: warehouseId };
      await setDoc(doc(db, `users/${uid}/warehouses/${warehouseId}`), newItem);
      return res.status(201).json({ success: true, item: newItem });
    } catch (error) {
      console.error("Backend warehouse save failed:", error);
      return res.status(500).json({ error: "Failed to save warehouse." });
    }
  });

  function getDynamicOfflineAssistantResponse(
    question: string,
    inventory: any[],
    recipes: any[],
    suppliers: any[],
    alerts: any[],
    transactions: any[] = [],
    subscriptionPlan: string = 'Premium',
    businessProfile?: any
  ): string {
    const q = question.toLowerCase();
    const companyName = businessProfile?.name || "Matcha-Kita";

    // Aligned with the single source of truth calculations service
    const metrics = calculateBusinessMetrics(inventory, recipes, suppliers, alerts, transactions, subscriptionPlan);
    const {
      avgRecipeConsistency,
      lowStockCount,
      outOfStockCount,
      businessHealthScoreValue,
      estimatedMonthlyLeakageValue,
      potentialMonthlySavingsValue,
      monthlyPortionLeakage,
      monthlyWasteLeakage,
      currentPlanCost,
      roiValue,
      roiFormatted,
      predictiveAlertCount,
      topConcern,
      matchaOverpourPercent,
      matchaSupplierPriceHike,
      milkDaysToRunOut,
      currentFoodCostPercent
    } = metrics;

    const openAlerts = (alerts || []).filter((a: any) => a.status !== 'Resolved');
    const criticalCount = openAlerts.filter((a: any) => a.severity === 'Critical').length;

    // SPECIFIC METRIC HANDLERS INSIDE EXPLAIN CONTEXTS
    if (q.includes('business health score')) {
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

    if (q.includes('estimated monthly leakage')) {
      return `### 🚨 Estimated Monthly Leakage Breakdown

**Calculation Source:**
- Barista serving portion variances across recipes.
- Kitchen wastage and spill transactions logged in-store.

**Calculation Logic:**
- **Recipe Portion Leakage:** Sum of \`(actual quantity - expected quantity) * ingredient unit cost * estimated monthly serving volume\` for all recipe ingredients.
- **Culinary Wastage Leakage:** Sum of logged WASTE transaction values projected over a 4-week calendar month.
- **Total leakage:** Combined value of portions over-scoops and recorded kitchen waste.

**Contributing Factors:**
- **Portion Deviation Leakage:** **RM ${Math.round(monthlyPortionLeakage)}/month** (highly concentrated in Signature Matcha Latte due to heaped-scoop variance).
- **Physical Stock Waste Logs:** **RM ${Math.round(monthlyWasteLeakage)}/month** (representing raw material expiration or prep spills).
- Net estimated leakage: **RM ${estimatedMonthlyLeakageValue}/month**.

**Recommendations:**
• Place standard measuring scoops at prominent barista work boards.
• Review weekly food waste logs with kitchen crews to help staff maintain portions.
• Double-check digital weighing scales on counter surfaces before shift change.`;
    }

    if (q.includes('potential monthly savings')) {
      return `### 💰 Potential Monthly Savings Breakdown

**Calculation Source:**
- Unresolved recipe over-scoops and portion variances.
- Restoring operational kitchen wastage rates.

**Calculation Logic:**
- Calculated as: **95%** retrieval of portion deviations plus **75%** prevention of kitchen waste logs through proper staff scale coaching.
- Savings = \`(Recipe Portion Leakages * 0.95) + (Physical Wastages * 0.75)\`.

**Contributing Factors:**
- **Portion Standardizations:** Saves **RM ${Math.round(monthlyPortionLeakage * 0.95)}/month**.
- **Wastage Interception:** Saves **RM ${Math.round(monthlyWasteLeakage * 0.75)}/month**.
- Net potential savings: **RM ${potentialMonthlySavingsValue}/month**.

**Recommendations:**
• Execute standard scale tare-out coaching sessions with junior barista members.
• Establish rigid shelf limits and check active alarms before reordering raw dairy products.
• Lock in direct wholesale-supplier pricing contracts to lock out rate inflation adjustments.`;
    }

    if (q.includes('roi') || q.includes('return on investment')) {
      return `### 📈 Return on Investment (ROI) Breakdown

**Calculation Source:**
- Active Premium F&B SaaS Subscription pricing parameters.
- Dynamically calculated potential monthly margin savings.

**Calculation Logic:**
- ROI Multiplier: \`Potential Monthly Savings / Active Subscription Cost\` where:
  - Starter subscription costs **RM 39/month**
  - Pro subscription costs **RM 79/month**
  - Premium subscription costs **RM 129/month**

**Contributing Factors:**
- Current potential savings: **RM ${potentialMonthlySavingsValue}/month**
- Active **${subscriptionPlan}** subscription rate: **RM ${currentPlanCost}/month**
- Computed performance return multiplier: **${roiFormatted}**

**Recommendations:**
• Maintain close checking of AI operational alerts to discover and stop micro-leaks early.
• Leverage automated alert triggers to maximize your monthly margin protections.`;
    }

    if (q.includes('predictive alerts')) {
      return `### 🔮 Predictive Alerts Diagnosis

**Calculation Source:**
- Active predictive alerts and cost anomaly trackers.
- Raw material balances, portion sheets, and wholesale contract distributors lists.

**Calculation Logic:**
- Crawls ingredient consumption logs, recipe consistency logs, and supplier invoices to calculate active risk severity scores.
- Active alarms with statuses "Open" or "In Progress" are classified based on threshold breaches.

**Contributing Factors:**
- **Active Predictive Alarms:** **${predictiveAlertCount}** active alerts currently pending review.
- High-priority risks flagged: ${predictiveAlertCount > 0 ? "Matcha portion variance overages & milk threshold warnings." : "None. Operating buffer boundaries are completely secure."}

**Recommendations:**
• Consult the Alerts tab daily to audit flagged anomalies in real-time.
• Follow the step-by-step custom recommendations provided inside each alert details tile.
• Replenish low inventory levels before they impact your beverage availability.`;
    }

    if (q.includes('top concern') || q.includes('operational concern')) {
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

    if (q.includes("urgent") || q.includes("leakage") || q.includes("most urgent")) {
      const milkItem = inventory.find((i: any) => i.name.toLowerCase().includes('fresh whole milk') || i.id === 'i3');
      return `### 🚨 Urgent Operations Diagnosis

Issue:
Specialty beverage raw material costs are running above benchmark due to core ingredient waste and premium matcha recipe deviation.

Cause:
• Matcha powder portion usage is **${matchaOverpourPercent}%** above standard recipe requirements.
• Whole milk stocks are low at **${milkItem?.quantity || 15} Liters** (safety threshold is ${milkItem?.minStockLevel || 40} Liters).

Recommendation:
• Train staff on measuring matcha powder using level scoops to prevent over-portioning.
• Execute priority delivery requests for low inventory lines.

Potential Impact:
Setting standard recipe quantities and ordering wholesale saves you **RM ${potentialMonthlySavingsValue}** this month.`;
    }

    if (q.includes("low") || q.includes("stock") || q.includes("inventory")) {
      const lowStockItems = (inventory || []).filter((item: any) => 
        item.stockStatus === 'Low Stock' || item.quantity < (item.minStockLevel || 10)
      );

      if (lowStockItems.length > 0) {
        const listNames = lowStockItems.map((l: any) => `"${l.name}" (${l.quantity} ${l.unit})`).join(", ");
        return `### 📦 Raw Inventory Stock Alert

Issue:
Core ingredient stocks have fallen below safe thresholds (Status: Low Stock). Specifically: ${listNames}.

Cause:
• Standard reordering triggers were missed.
• Higher-than-average weekend sales volume for specialty matcha products.

Recommendation:
• Draft and send an immediate purchase order checklist to dry goods and dairy distributors.
• Manage or customize low stock alert thresholds in Settings.

Potential Impact:
Estimated Monthly Savings: Prevents out-of-stock menu blockages and secures café daily sales.`;
      } else {
        return `### 📦 Raw Inventory Stock Status

Issue:
No inventory items are currently displaying low stock levels; all tracked lines are well stocked.

Cause:
• Effective ordering cycles and timely delivery tracking.

Recommendation:
• Re-calculate safety stocks before the next weekend rush.

Potential Impact:
Estimated Monthly Savings: Smooth, uninterrupted café service with secure profit margins.`;
      }
    }

    if (q.includes("supplier") || q.includes("price") || q.includes("increased") || q.includes("hikes") || q.includes("highest")) {
      const hikes: any[] = [];
      (suppliers || []).forEach((s: any) => {
        (s.suppliedItems || []).forEach((item: any) => {
          if (item.currentPrice > item.prevPrice) {
            const dbItem = (inventory || []).find((i: any) => i.id === item.itemId);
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
        return `### 📈 Supplier Price Creep Diagnostics

Issue:
Specialty ingredient costs have spiked from our primary supplier. In particular, "${firstHike.supplierName}" increased the rate on "${firstHike.itemName}" by +${firstHike.percentageChange}% (from RM ${firstHike.prevPrice} to RM ${firstHike.currentPrice}).

Cause:
• Global transport surcharges combined with weakening local ringgit and import tariffs.
• No long-term contract locked pricing configuration in place.

Recommendation:
• Negotiate locked annual wholesale contracts for Ceremonial Matcha Powder.
• Explore secondary dairy vendors for competitive pricing validation.

Potential Impact:
Estimated Monthly Savings: RM ${Math.round(potentialMonthlySavingsValue * 0.8)}`;
      } else {
        return `### 📈 Supplier Cost Status

Issue:
All contract distributor list rates are stable. No active supplier inflation hikes spotted.

Cause:
• Active contract wholesale rates are locked in.

Recommendation:
• Audit supplier invoices monthly to verify contract rate compliance.

Potential Impact:
Estimated Monthly Savings: Secure gross profit margins.`;
      }
    }

    if (q.includes("recipe") || q.includes("variance") || q.includes("over-pour") || q.includes("consistency")) {
      const highVarianceRecipes = (recipes || []).filter((r: any) => r.consistencyScore < 95);

      if (highVarianceRecipes.length > 0) {
        const firstRecipe = highVarianceRecipes[0];
        const varPercent = firstRecipe.varianceTrend && firstRecipe.varianceTrend.length > 0 ? firstRecipe.varianceTrend[firstRecipe.varianceTrend.length - 1] : (100 - firstRecipe.consistencyScore);
        return `### 🍵 Recipe Portion Variance Diagnostics

Issue:
Measured average recipe portions exceed expected specs. Key menu item "${firstRecipe.name}" is displaying a +${varPercent}% variance (barista consistency average is low at ${firstRecipe.consistencyScore}%).

Cause:
• Baristas are using non-standardized heaped scoops during busy peak hours.
• Inadequate daily scale portion testing.

Recommendation:
• Direct staff to use level-spoon sweeps and pocket scales for premium powdered matcha.
• Retrain cafe crews on standard portion guides.

Potential Impact:
Estimated Monthly Savings: RM ${Math.round(potentialMonthlySavingsValue * 0.5)}`;
      } else {
        return `### 🍵 Recipe Portion Consistency

Issue:
All beverage lines are showing within acceptable portion bounds. Average barista pouring consistency is excellent.

Cause:
• Good adherence to digital scale checks and standardized level-sweeps.

Recommendation:
• Keep holding weekly spot checks.

Potential Impact:
Estimated Monthly Savings: Standard yields fully preserved.`;
      }
    }

    if (q.includes("unresolved") || q.includes("alert") || q.includes("active") || q.includes("alarm")) {
      const openAlerts = (alerts || []).filter((a: any) => a.status === 'Open');

      if (openAlerts.length > 0) {
        const firstAlt = openAlerts[0];
        return `### 🚨 Active Cost Leak Alerts

Issue:
There are currently ${openAlerts.length} active cost leaks and operational alerts requiring manager attention, particularly: "${firstAlt.title}" (${firstAlt.severity}).

Cause:
• Unresolved physical variances, waste events, or distributor price spikes.

Recommendation:
• Open the specific alert inside the Leak & Cost Alerts page.
• Coordinate standard portion controls and record worker resolution outcomes.

Potential Impact:
Estimated Monthly Savings: RM ${potentialMonthlySavingsValue}`;
      } else {
        return `### 🚨 Cost Leak Alerts Status

Issue:
Outstanding clear! There are zero open alerts registered in the active monitoring database.

Cause:
• Full staff compliance checks across recipes and inventory.

Recommendation:
• Continue logging daily kitchen checklists.

Potential Impact:
Estimated Monthly Savings: Full profit margin secured.`;
      }
    }

    if (q.includes("waste") || q.includes("wastage") || q.includes("discard")) {
      return `### 🗑️ Wastage Analysis & Cost Loss

Issue:
Substantial ingredient discard logs are causing cost loss, particularly Fresh Whole Milk from expiry and over-ordering.

Cause:
• Poor closing check-list enforcement on secondary milk cooler storage crates.
• Absence of first-in-first-out (FIFO) rotating kitchen procedures.

Recommendation:
• Implement a First-In-First-Out (FIFO) kitchen shelf system.
• Enforce closing checklists to secure secondary milk storage temperatures.

Potential Impact:
Estimated Monthly Savings: RM ${Math.round(potentialMonthlySavingsValue * 0.4)}`;
    }

    if (q.includes("cost") || q.includes("food cost") || q.includes("margin") || q.includes("increase")) {
      return `### 📊 Food Cost Target Health & Yield Margins

Issue:
Food cost has spiked slightly above targets (escalated to ${currentFoodCostPercent.toFixed(1)}% vs. target threshold of 30%).

Cause:
• Specialty matcha powder supplier price rise of +${matchaSupplierPriceHike}%.
• Signature Matcha Latte portions variance of +${matchaOverpourPercent}%.

Recommendation:
• Standardize recipe portions directly at the barista stations.
• Adjust retail prices on specialty lattes by +RM 1.00 next menu cycle.

Potential Impact:
Estimated Monthly Savings: RM ${Math.round(potentialMonthlySavingsValue * 0.6)}`;
    }

    if (q.includes("recommendation")) {
      return `### 🎯 Business Recommendations Overview
      
Issue:
Unresolved leakages and operational inefficiencies are causing profit margin slippage.

Cause:
• Standard portions are over-dispensed.
• Some supplier prices have risen without contract locking.
• Fresh whole milk is being discarded due to cooling storage neglect.

Recommendation:
• Routinely audit the Suggested Actions (Recommended Actions) list.
• Follow the step-by-step portion control guides.
• Cooperate with staff to lock in contract prices on premium matcha powder.

Potential Impact:
Estimated Monthly Savings: RM ${potentialMonthlySavingsValue}`;
    }

    if (q.includes("report")) {
      return `### 📋 Performance Reports Overview
      
Issue:
Café managers need transparent, audit-ready operational records to track cost leaks and savings.

Cause:
• Lack of unified physical wastage and portion variance histories.

Recommendation:
• Export standard profit optimization reports weekly from the Reports tab.
• Cross-reference recorded wastes with supplier volume invoices.

Potential Impact:
Estimated Monthly Savings: Saves 4 hrs of administrative workload and secures full margin transparency.`;
    }

    if (q.includes("notification")) {
      return `### 🔔 Advisory Notifications Overview
      
Issue:
Managers need immediate, real-time warning triggers when operations deviate from targets.

Cause:
• Manual stock-check delays cause unnoticed over-portioning or milk expiration.

Recommendation:
• Turn on in-app and email alert triggers under Settings.
• Track the notification center for stock shortage forecasts and price changes.

Potential Impact:
Estimated Monthly Savings: Immediate resolution of micro-leaks before they compound.`;
    }

    // Summary Fallback
    return `### 📋 General Operational Diagnosis for ${companyName}

Issue:
${companyName} is experiencing moderate margin slippage (ideal food cost target is 30% but active food cost index is ${currentFoodCostPercent.toFixed(1)}%).

Cause:
• High portion variance of +${matchaOverpourPercent}% detected in Signature Matcha Latte.
• Wholesale matcha powder prices increased by ${matchaSupplierPriceHike}%.
• Whole milk stock may run out in ${milkDaysToRunOut} days.

Recommendation:
• Standardize recipe portions directly at the barista stations.
• Lock in bulk contract price blocks with suppliers.
• Order whole milk stock immediately.

Potential Impact:
Estimated Monthly Savings: RM ${potentialMonthlySavingsValue}`;
  }

  function getDynamicOfflineRecommendations(inventory: any[], recipes: any[], suppliers: any[], alerts: any[], userDirective?: string, businessProfile?: any): string {
    const lowStockItems = (inventory || []).filter((it: any) => it.stockStatus === 'Low Stock');
    const highVariance = (recipes || []).filter((r: any) => r.consistencyScore < 95);
    
    // Aligned with the single source of truth calculations service
    const metrics = calculateBusinessMetrics(inventory, recipes, suppliers, alerts, [], 'Premium');
    const { potentialMonthlySavingsValue } = metrics;
    const companyName = businessProfile?.name || "Matcha-Kita";

    const supplyHikes: any[] = [];
    (suppliers || []).forEach((s: any) => {
      (s.suppliedItems || []).forEach((item: any) => {
        if (item.currentPrice > item.prevPrice) {
          const dbItem = (inventory || []).find((i: any) => i.id === item.itemId);
          supplyHikes.push({
            supplierName: s.name,
            itemName: dbItem ? dbItem.name : "Ingredients",
            percentageChange: Math.round(((item.currentPrice - item.prevPrice) / item.prevPrice) * 100),
            prevPrice: item.prevPrice,
            currentPrice: item.currentPrice
          });
        }
      });
    });

    let text = `🎯 **${companyName} Profit Margin & Savings Advisor Report**\n\n`;
    text += `Based on the latest raw materials inventory, recipe variances, and active supplier price changes recorded today, here is your operational report:\n\n`;

    if (userDirective) {
      text += `💡 *Owner Directives Applied:* Under your instruction: **"${userDirective}"**, we analyzed custom threat triggers around this specific focus area:\n\n`;
    }

    text += `1. 🍵 PORTION CONTROL & RECIPE CONSISTENCY\n`;
    if (highVariance.length > 0) {
      const firstRecipe = highVariance[0];
      const varPercent = firstRecipe.varianceTrend && firstRecipe.varianceTrend.length > 0 ? firstRecipe.varianceTrend[firstRecipe.varianceTrend.length - 1] : (100 - firstRecipe.consistencyScore);
      text += `   - Issue: Standard portioning has deviated from original recipes. Key beverage "${firstRecipe.name}" is displaying a +${varPercent}% portion variance.\n`;
      text += `   - Recommended Action: Implement mandatory level-swept scoop rules for powdered matcha and carry out weekly cup count spot audits.\n`;
      text += `   - Potential Impact: Saves up to RM ${Math.round(potentialMonthlySavingsValue * 0.5)} per month in raw material wastage.\n\n`;
    } else {
      text += `   - Issue: Portion consistency is stable. No recipe deviations spotted.\n`;
      text += `   - Recommended Action: Maintain standard weekly portion inspections to avoid future drift.\n`;
      text += `   - Potential Impact: Standard beverage yields fully preserved.\n\n`;
    }

    text += `2. 🥛 MILK STOCK & INVENTORY SECURITY\n`;
    if (lowStockItems.length > 0) {
      const listNames = lowStockItems.map((l: any) => `"${l.name}" (${l.quantity} ${l.unit})`).join(", ");
      text += `   - Issue: Raw ingredients have fallen below safety stock limits, specifically: ${listNames}.\n`;
      text += `   - Recommended Action: Submit immediate purchase orders to distributors to prevent out-of-stock menu blockages.\n`;
      text += `   - Potential Impact: Maintains active café sales and customer satisfaction.\n\n`;
    } else {
      text += `   - Issue: Stock levels are balanced for all tracked inventory lines.\n`;
      text += `   - Recommended Action: Continue updating delivery tallies inside the dashboard.\n`;
      text += `   - Potential Impact: Smoother daily café operations without supply gaps.\n\n`;
    }

    text += `3. 📦 SUPPLIER PRICING & INFLATION CONTROL\n`;
    if (supplyHikes.length > 0) {
      text += `   - Issue: Distributor wholesale rate on "${supplyHikes[0].itemName}" spiked by +${supplyHikes[0].percentageChange}% from supplier "${supplyHikes[0].supplierName}".\n`;
      text += `   - Recommended Action: Request annual bulk contract pricing with Uji Green Tea Import Co. to lock in lower wholesale rates.\n`;
      text += `   - Potential Impact: RM ${Math.round(potentialMonthlySavingsValue * 0.8)} saved from shipping surcharges.\n`;
    } else {
      text += `   - Issue: Supplier contract rates are stable and unchanged.\n`;
      text += `   - Recommended Action: Audit supplier invoices monthly to verify contract rate compliance.\n`;
      text += `   - Potential Impact: Gross profit margin target of 30% fully protected.\n`;
    }

    return text;
  }

  // API route for AI Business Assistant
  app.post("/api/ai-assistant", async (req, res) => {
    const { question, history, inventory, recipes, suppliers, alerts, transactions, subscriptionPlan, businessProfile } = req.body;
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      const companyName = businessProfile?.name || "Matcha-Kita";
      const managerName = businessProfile?.managerName || "Najwa Amin";
      const address = businessProfile?.address || "18 Jalan Dato Bandar Tunggal, Seremban, Negeri Sembilan, Malaysia";

      if (!apiKey) {
        return res.json({
          text: getDynamicOfflineAssistantResponse(question, inventory, recipes, suppliers, alerts, transactions, subscriptionPlan, businessProfile)
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are ${companyName}'s Commercial Operations Advisor, a highly experienced business and financial consultant assisting ${managerName} and the managers of the Matcha Café "${companyName}" in ${address}.

Your absolute highest-priority mandate:
- Behave as ${companyName}'s Operations Advisor. You are NOT a generic chatbot, and you are NOT a language model.
- You have built-in, absolute awareness of every Catch-It AI module, metric, and feature, including:
  * Business Health Score (calculated from inventory health, recipe consistency, supplier pricing stability, food cost performance, and active alerts)
  * Inventory Health / Stock Levels / Inventory
  * Recipe Consistency / Recipes / Recipe Consistency Check
  * Supplier Price Changes / Suppliers
  * Food Cost Analysis / Food Cost Status
  * Estimated Monthly Leakage
  * Potential Monthly Savings
  * ROI / Return on Investment
  * Predictive Risk Alerts
  * Recommendations / Business Recommendations
  * Reports
  * Notifications / SaaS Notifications
  * Active alerts / alerts status

Under no circumstances should you ever display generic disclaimers or appear disconnected from the system. NEVER say:
  - "I am calibrated only to analyze..."
  - "I do not contain information..."
  - "I do not have a definition..."
  - "Based on my configuration..."
  - "I cannot access this metric..."

Instead, explain the requested metric, dashboard KPI, report, suggested action, or business score like a friendly, professional commercial advisor who understands every detail of the café operations in Seremban, Negeri Sembilan.

The Matcha-Kita Café Demographics:
- Name: ${businessProfile?.name || "Matcha-Kita"}
- Type: ${businessProfile?.type || "Café"}
- Location: ${businessProfile?.address || "18 Jalan Dato Bandar Tunggal, Seremban, Negeri Sembilan, Malaysia"}
- Email Contacts: ${businessProfile?.email || "najwamohdamin4@gmail.com"}

Your Datasets:
1. RAW INVENTORY STATUS: ${JSON.stringify(inventory || [])}
2. REGISTERED RECIPES & PORTION VARIANCES: ${JSON.stringify(recipes || [])}
3. DISTRIBUTOR RATES & PRICING: ${JSON.stringify(suppliers || [])}
4. ACTIVE FINANCIAL ALERTS: ${JSON.stringify(alerts || [])}

Response Formatting Guidelines:
- Keep answers professional, concise, and highly action-oriented.
- Use clean Markdown headers and clear bullet points.
- ALWAYS structure your response with these exact headers:
  Issue:
  [Describe what happened in simple business terminology]

  Cause:
  • [Bullet point detailed operational causes]

  Recommendation:
  • [Bullet point simple, actionable recommendations for a café manager, avoiding corporate jargon]

  Potential Impact:
  [Specific estimated monthly savings in RM, e.g., 'Estimated Monthly Savings: RM428' or 'Estimated Monthly Savings: Full profit margin secured.']

- Strictly avoid over-technical jargon such as "Formula Precision Audit", "Spot Agreement Logs", "Regional Distribution Channels", "Operational Remediation", "Contract Lock-In Blocks", "Larder Intelligence", "Inventory Lockdowns", "Strategic Telemetry". Replace them with standard business advisor terms (e.g. portion control, supplier contract, stock alert, milk waste, savings).
- Speak in a friendly, respectful, and authoritative tone of a commercial co-pilot.`;

      const formattedContents = [];
      if (history && history.length > 0) {
        for (const msg of history) {
          formattedContents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text || msg.content }]
          });
        }
      }
      formattedContents.push({
        role: "user",
        parts: [{ text: question }]
      });

      let response;
      let retries = 3;
      while (retries > 0) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: formattedContents,
            config: {
              systemInstruction
            }
          });
          break; // success
        } catch (err: any) {
          retries--;
          if (retries === 0) {
            throw err;
          }
          console.log(`Gemini API high demand / 503 transient error. Retrying... (${retries} attempts left)`);
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }

      res.json({
        text: response.text || `${companyName} operates with optimized portion controls, robust supplier agreements, and standard ingredient safety thresholds to secure premium profit margins.`
      });
    } catch (error: any) {
      console.log("AI Assistant live service fallback triggered (graceful):", error.message || error);
      res.json({
        text: getDynamicOfflineAssistantResponse(question, inventory, recipes, suppliers, alerts, transactions, subscriptionPlan, businessProfile)
      });
    }
  });

  // API Route for server-side Gemini generation
  app.post("/api/gemini-recommendations", async (req, res) => {
    const { inventory, recipes, suppliers, alerts, userDirective, businessProfile } = req.body;
    try {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          source: "heuristic-fallback",
          text: getDynamicOfflineRecommendations(inventory, recipes, suppliers, alerts, userDirective, businessProfile)
        });
      }

      // Initialize official GoogleGenAI with named apiKey parameter and proper headers
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const directiveSection = userDirective ? `\n\n[USER DIRECTIVE / FOCUS INSTRUCTION]: Focus particularly on the following custom instruction or area of concern provided by the business owner:\n"${userDirective}"\nCustomize your audit and recommendations to prioritize addressing this directive.` : '';

      const prompt = `You are Catch-It AI, a specialized corporate F&B operations assessor helping cafes and bakeries secure profit margins.
Audit the following real-time business dataset and supply 3 highly actionable, numbered diagnostic recommendations.
Group recommendations into bold sections focusing on menu portion variance, flour/dairy/matcha cost creep mitigation, and waste controls. Use professional, clean bullet points.${directiveSection}

Current Datasets:
- Raw Inventory lists: ${JSON.stringify(inventory)}
- Recipe Portion Specifications: ${JSON.stringify(recipes)}
- Supplier price listings: ${JSON.stringify(suppliers)}
- Active leak alerts: ${JSON.stringify(alerts)}

Draft the diagnostics audit report:`;

      let response;
      let retries = 3;
      while (retries > 0) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt
          });
          break; // success
        } catch (err: any) {
          retries--;
          if (retries === 0) {
            throw err;
          }
          console.log(`Gemini Recommendations API high demand / 503 transient error. Retrying... (${retries} attempts left)`);
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }

      res.json({
        source: "gemini-api",
        text: response.text || "No recommendations generated by Gemini."
      });
    } catch (error: any) {
      console.log("Gemini operations audit live fallback triggered (graceful):", error.message || error);
      res.json({
        source: "heuristic-fallback",
        text: getDynamicOfflineRecommendations(inventory, recipes, suppliers, alerts, userDirective, businessProfile)
      });
    }
  });

  // API Route for stock audit Gemini recommendation
  app.post("/api/gemini-stock-audit", async (req, res) => {
    const { auditData } = req.body;
    try {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          source: "heuristic-fallback",
          text: getOfflineStockAuditRecommendation(auditData)
        });
      }

      // Initialize official GoogleGenAI with named apiKey parameter and proper headers
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are Catch-It AI, an expert F&B operations auditor.
We have just completed a Physical Stock Audit (Inventory Reconciliation) for Matcha-Kita Cafe.
Review the audit details below, identify likely operational causes for any shortages or variances, and suggest concrete remedial actions to prevent future losses.

Audit Details:
- Date: ${auditData.date}
- Audited By: ${auditData.user}
- General Audit Notes: "${auditData.notes || 'None'}"
- Total Variance Value: ${auditData.totalVarianceValue} RM

Items with Variance:
${auditData.items.map((item: any) => `* Item: ${item.itemName} (${item.unit})
  Expected: ${item.expectedQuantity}
  Actual: ${item.actualQuantity}
  Difference: ${item.difference}
  Variance %: ${item.variancePercent}%
  Status: ${item.status}
  Item Notes: "${item.notes || 'None'}"`).join('\n')}

Suggest likely operational causes (such as over-portioning, food wastage, theft, spoilage, or recording mistakes) and recommend practical operational actions to reduce future losses. Ensure your response is clean, formatted with clear markdown headings, bullet points, and high-quality professional advice. Keep it actionable and tailored.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      res.json({
        source: "gemini-api",
        text: response.text || "No recommendations generated."
      });
    } catch (error: any) {
      console.log("Gemini stock audit fallback triggered:", error.message || error);
      res.json({
        source: "heuristic-fallback",
        text: getOfflineStockAuditRecommendation(auditData)
      });
    }
  });

  function getOfflineStockAuditRecommendation(auditData: any): string {
    const criticalItems = auditData.items.filter((i: any) => i.status === 'Critical');
    const warningItems = auditData.items.filter((i: any) => i.status === 'Warning' || i.status === 'Minor');
    
    let advice = `### 📋 Offline AI Stock Audit Recommendations\n\n`;
    advice += `Our offline rule engine analyzed the audit of **${auditData.items.length} items** submitted on **${new Date(auditData.date).toLocaleDateString()}**.\n\n`;
    
    if (criticalItems.length > 0) {
      advice += `⚠️ **CRITICAL VARIANCES DETECTED**\n`;
      criticalItems.forEach((item: any) => {
        advice += `- **${item.itemName}**: Found a shortage of **${Math.abs(item.difference).toFixed(2)} ${item.unit}** (${item.variancePercent.toFixed(1)}% variance).\n`;
      });
      advice += `\n**Likely Operational Causes:**\n`;
      advice += `1. **Over-Portioning**: Staff may not be weighing expensive ingredients like matcha powder or milk during high-traffic rushes.\n`;
      advice += `2. **Unrecorded Wastage**: Spillage or expired portions might be thrown away without logging them in the system.\n`;
      advice += `3. **Delivery Shortfalls**: Wholesale supplies might not have been fully checked at the time of delivery.\n\n`;
      advice += `**Recommended Actions:**\n`;
      advice += `- ⚖️ **Mandate Portioning Precision**: Use standard gram scales for high-cost products (such as 4g per serving for Ceremonial Matcha).\n`;
      advice += `- 📈 **Shorten Audit Intervals**: Conduct daily micro-audits on critical raw materials instead of weekly checks.\n`;
      advice += `- 📝 **Enforce Wastage Logging**: Enforce a rigid wastage logging protocol.`;
    } else if (warningItems.length > 0) {
      advice += `⚠️ **MINOR TO MODERATE VARIANCES DETECTED**\n`;
      warningItems.forEach((item: any) => {
        advice += `- **${item.itemName}**: Varied by **${item.difference.toFixed(2)} ${item.unit}** (${item.variancePercent.toFixed(1)}%).\n`;
      });
      advice += `\n**Likely Operational Causes:**\n`;
      advice += `1. **Spillage or Spoilage**: Everyday operational loss at the beverage prep station.\n`;
      advice += `2. **Unit Conversion / Recording Mistakes**: Double-check packaging sizes (e.g. 1L barista carton vs. 200ml mini-carton).\n\n`;
      advice += `**Recommended Actions:**\n`;
      advice += `- 🧑‍🏫 **Staff Refresher Training**: Re-brief the barista crew on standard pouring lines on pitchers.\n`;
      advice += `- 🚚 **Receive Audit Protocol**: Ensure delivery clerks cross-reference physical package counts with invoice lines.`;
    } else {
      advice += `✅ **EXCELLENT STOCK ACCURACY**\n`;
      advice += `All audited items fall within normal parameters (0-2% variance).\n\n`;
      advice += `**Recommended Actions:**\n`;
      advice += `- Maintain the current standard of operations. Ensure staff are commended for precision portioning.`;
    }
    
    return advice;
  }


  // Serve static UI assets or mount Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
