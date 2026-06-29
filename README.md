[README (2).md](https://github.com/user-attachments/files/29453490/README.2.md)
# Catch-It AI: Master Documentation
### AI-Assisted Operational Leakage & Recipe Monitoring System for Small F&B Businesses

Catch-It AI bridges the gap between digital inventory ledgers and actual physical shelf counts. It identifies hidden operational leakages (such as over-portioning, ingredient theft, and distributor price increases) and uses Gemini-powered intelligence to deliver actionable diagnostics that directly improve menu margins and restore profitability.

---

## 1. Executive Summary & Vision

F&B businesses typically operate on thin profit margins (8%–15%). A significant portion of potential profits is lost to "invisible leakages"—unaccounted food waste, kitchen over-portioning, undetected supplier price increases, and stock theft.

**Catch-It AI** addresses these problems through:
*   **Operational Health Grading (0-100)**: A singular KPI combining portion consistency, supplier price trends, and stock levels to score operational health.
*   **Physical Stock Auditing (Reconciliation)**: A streamlined interface to audit physical shelf stock, calculate financial variances, and automatically update ledger records.
*   **Simulated POS Integration**: An integrated billing terminal simulation that translates menu sales into recipe ingredient depletion in real-time.
*   **AI-Powered Diagnostics**: A server-side Gemini system that performs automated audits, flags anomalies, and acts as a 24/7 financial advisor.
*   **High-Fidelity PDF & CSV Compiler**: An export engine creating multi-page, executive-level reports, including the master physical stock audits ledger.

---

## 2. Platform Architecture & Data Flow

Catch-It AI is built on a full-stack architecture leveraging client-side reactivity and secure, cloud-hosted persistent storage with offline fallback capabilities.

```
                  +-------------------------------------------------+
                  |              CLIENT BROWSER (Vite + React)       |
                  |                                                 |
                  |  [POS Sales Terminal]    [Inventory Stock Audit]|
                  |  [Recipe Formulation]    [Real-time Charts UI]  |
                  +------------------------+------------------------+
                                           |
                                           | Firebase SDK (Auth/Firestore)
                                           | (Secure HTTPS & WebSocket)
                                           v
                  +-------------------------------------------------+
                  |         FIREBASE CLOUD SERVICE (Zero-Trust)     |
                  |                                                 |
                  |  [/users/{uid}/inventory]      [/stockAudits]   |
                  |  [/users/{uid}/transactions]   [/recipes]       |
                  |                                                 |
                  |  [Firestore Security Rules Validation Layer]    |
                  +------------------------+------------------------+
                                           |
                                           | Server API Calls (Proxy)
                                           v
                  +-------------------------------------------------+
                  |         EXPRESS BACKEND (Node.js + CJS Bundle)  |
                  |                                                 |
                  |  * Port 3000 (Cloud Run Container Ingress)      |
                  |  * Server-side Gemini AI Integration (SDK)      |
                  |  * Secure API Key Proxies (GEMINI_API_KEY)     |
                  +-------------------------------------------------+
```

### Key Technical Stack:
1.  **Frontend Framework**: React 18+ bootstrapped with Vite, written in strict **TypeScript** for compile-time type safety.
2.  **CSS Framework**: **Tailwind CSS** with cohesive theme variables (utilizing soft slate backgrounds, off-white panels, and distinctive brand accents).
3.  **Visual Analytics**: **Recharts** for rendering high-fidelity interactive graphs, such as *Audit Accuracy Trends* and *Ingredient Loss Hotspots*.
4.  **Database Layer**: **Firebase Firestore** for persistent collections, synchronized in real-time.
5.  **Offline Resiliency**: Client-side reactive memory with local state synchronization that allows seamless operations as a Guest / Offline operator.
6.  **Backend Server**: Node/Express server acting as the ingress controller on port `3000` inside Cloud Run containers. The server is bundled into a single self-contained `dist/server.cjs` file via `esbuild` for rapid container startup.
7.  **AI Engine**: Server-side integration with the **`@google/genai` TypeScript SDK** using `gemini-2.5-flash` for high-speed, cost-effective diagnostics, keeping sensitive keys hidden.

---

## 3. Mathematical Calculations & Metrics Engine

At the core of the Catch-It AI engine is `src/utils/businessCalculations.ts`, which acts as the single source of truth for financial and operational metrics.

### 3.1. Operational Excellence Health Score ($S_H$)
The overall health score combines operational efficiency ($S_O$, weight 70%) with recipe consistency ($S_C$, weight 30%):

$$S_H = \text{round}(S_O \times 0.7 + S_C \times 0.3)$$

Where:
*   **Recipe Consistency ($S_C$)** is the average consistency score across all recipes:
    $$S_C = \frac{1}{N} \sum_{i=1}^{N} \text{consistencyScore}_i$$
*   **Operational Score ($S_O$)** represents the stock health and open alerts, with deductions for low stock, out-of-stock, open alerts, and audit variances:
    $$S_O = 100 - D_{\text{stock}} - D_{\text{alerts}} - D_{\text{audit}}$$
*   **Deductions**:
    *   $D_{\text{stock}} = (2 \times \text{Low Stock Count}) + (5 \times \text{Out of Stock Count})$
    *   $D_{\text{alerts}} = (6 \times \text{Critical Alerts Count}) + (3 \times \text{Warning Alerts Count})$
    *   $D_{\text{audit}} = \sum \text{Deductions from latest stock audit} \quad (\text{Critical: } -8 \text{ pts, Warning: } -4 \text{ pts per item})$

The resulting health score is constrained between $40$ and $100$.

### 3.2. Financial Leakage Projection ($L_M$)
Estimated monthly financial leakage is calculated as the sum of over-portioning wastage and recorded kitchen write-offs:

$$L_M = \text{Leakage}_{\text{portion}} + \text{Leakage}_{\text{waste}}$$

Where:
*   **Over-portioning Leakage ($\text{Leakage}_{\text{portion}}$)** calculates the cost of ingredient over-use multiplied by assumed monthly recipe servings:
    $$\text{Leakage}_{\text{portion}} = \sum_{r \in \text{Recipes}} \left( \sum_{i \in \text{Ingredients}} \max(0, \text{Qty}_{\text{actual}} - \text{Qty}_{\text{expected}}) \times \text{Cost}_{\text{unit}} \right) \times \text{Servings}_{\text{monthly}}$$
    *(Note: monthly servings is mapped based on recipe variance status: `Critical` = 600 servings, `Warning` = 300 servings, `Consistent` = 100 servings).*
*   **Kitchen Waste Leakage ($\text{Leakage}_{\text{waste}}$)** projects the recorded weekly waste transactions to a monthly figure:
    $$\text{Leakage}_{\text{waste}} = 4 \times \left( \sum_{t \in \text{Waste Transactions}} \text{Qty}_{t} \times \text{Cost}_{\text{unit}} \right)$$

### 3.3. Potential Monthly Savings ($S_M$) & ROI
The savings calculator projects reclaimable margins assuming a $95\%$ correction of portioning errors and $75\%$ reduction in raw kitchen waste:

$$S_M = (\text{Leakage}_{\text{portion}} \times 0.95) + (\text{Leakage}_{\text{waste}} \times 0.75)$$

$$\text{ROI} = \frac{S_M}{\text{Subscription Plan Cost}} \quad \text{(e.g., } 7.8\text{x)}$$

*(Plan pricing is Starter: RM 39, Pro: RM 79, Premium: RM 129).*

### 3.4. Days to Run Out ($D_{RO}$)
Days to Run Out forecast maps daily consumption rates from transaction logs:

$$D_{RO} = \frac{\text{Current Quantity}}{\text{Daily Usage Rate}}$$

Where **Daily Usage Rate** is calculated from actual transactions over the last 7 days. If transaction data is insufficient, standard baseline defaults are applied based on item category (e.g., milk: 8.0L/day, matcha: 0.5kg/day).

---

## 4. Feature Modules Deep Dive

### 4.1. Dashboard View (`DashboardView.tsx`)
The operational cockpit presents real-time data in a clean layout:
*   **KPI Strip**: Instant visualization of Health Score, Total Stock Value, Estimated Monthly Leakage, Potential Monthly Savings, and SaaS Subscription ROI.
*   **Predictive Alert Panel**: Staggers alerts for stockouts (e.g., "Oat Milk running out in 2 days") or margin threats.
*   **Dynamic Concern Card**: A prominent card highlighting the single most urgent business concern (e.g., "Matcha powder usage is 24% above standards - This increases ingredient costs and reduces profit margins") based on priority rules.
*   **Dashboard Tour**: An integrated, guided tour (`DashboardTour.tsx`) that walks new owners through key metrics on their first login.

### 4.2. Physical Stock Audit & Reconciliation (`ReconciliationView.tsx`)
This module enables physical stock counts to be verified against the digital ledger:
*   **Audit Wizard**: Staff select a category (e.g., Tea Powder, Dairy, Pastry) and input actual physical quantities. The system displays expected quantities, unit costs, and calculates variances.
*   **Wastage & Surplus Auto-Adjustment**: Upon submission, if "Reconcile Ledger" is checked, the system:
    1.  Overwrites active inventory quantities to match the physical count.
    2.  Creates matching **WASTE** (shortages) or **STOCK_IN** (surpluses) ledger transactions.
    3.  Writes a permanent Audit record to the collection.
*   **Interactive Visual Analytics**:
    *   *Audit Accuracy Trend*: A line chart detailing the accuracy rate over historical audits. Target is set to $>95\%$.
    *   *Ingredient Loss Hotspots*: A high-contrast bar chart ranking ingredients by financial loss values due to physical discrepancies, identifying key areas of loss.

### 4.3. Inventory active Ledger (`InventoryView.tsx`)
A comprehensive view of active items:
*   Categorized filtering, active stock statuses (`In Stock`, `Low Stock`, `Out of Stock`).
*   Transaction recording terminal supporting manual adjustments with detailed usage and waste reasons.
*   Smart bulk importer (`BulkImportModal.tsx`) supporting CSV pasting for batch setups.

### 4.4. Recipe Formulation & Consistency (`RecipesView.tsx`)
This module manages active menu formulations:
*   Ingredient list containing expected quantities vs actual quantities recorded from physical weights.
*   Automatic calculating of cost-per-serving and menu price margin.
*   Portion deviation alerts (e.g., "Consistent", "Warning", "Critical") with consistency scores based on ingredient portion deviations.

### 4.5. Simulated Point of Sale (POS) (`MenuPosView.tsx`)
A fully-featured checkout simulator:
*   Interactive menu item grid linked directly to recipe formulations.
*   Sales cart with custom tax rates, service charges, payment method options (`CASH`, `CARD`, `E-WALLET`, `POS_INTEGRATION`).
*   **Portion Depletion Mapping**: Completing a checkout automatically deducts recipe ingredients from active inventory levels based on standard formulas. If ingredients run out, the checkout prevents overselling.
*   Real-time event logging to trace sales and active depletion.

### 4.6. Distributor Cost Tracker (`SuppliersView.tsx`)
Tracks distributor pricing and supplier catalogs:
*   Manage active supplier records and profiles.
*   Interactive supplied items catalogs tracking current prices, previous prices, and percentage changes.
*   Supplier cost propagation triggers that recalculate recipe costs and food cost percentages when supplier costs change.

### 4.7. AI-Powered Assistant & Diagnostics (`AIAssistantView.tsx` / `AIRecommendationsView.tsx`)
Server-side Gemini AI features:
*   **Operational Anomaly Auditor**: Reviews inventory levels, supplier inflation, transaction logs, and portion variances to generate proactive recommendations with priority levels (High, Medium, Low).
*   **Interactive AI Chat Assistant**: A 24/7 business advisor equipped with full context (active inventory, recipes, suppliers, transaction history, current health metrics) to answer operational questions.

### 4.8. High-Fidelity Reports & PDF Compiler (`ReportsView.tsx` / `utils/reportExporter.ts`)
A powerful, customizable export engine:
*   Exports specific sub-tables (Summary, Waste Ledger, Cost Adjustments) to Excel-compatible CSVs.
*   **Printable PDF Generator**: Compiles beautiful vector-designed, printable PDF reports with headers, page numbering, and structured tables.
*   **Page 6 Master Ledger Audit**: Incorporates a dedicated section in the PDF report for physical stock audits, including variance values, audit timestamps, and reconciliation accuracy.

---

## 5. Database Schema & Firestore Collections

All operational data is mapped under `/users/{uid}/` to ensure strict user privacy.

```
/users/{userId} (Document - Profile Settings & Currency)
  ├── /inventory (Collection)
  │     └── {itemId} (Document: quantity, unitCost, minStockLevel, stockStatus)
  ├── /recipes (Collection)
  │     └── {recipeId} (Document: ingredients, costPerServing, sellingPrice, consistencyScore)
  ├── /suppliers (Collection)
  │     └── {supplierId} (Document: contact, suppliedItems [itemId, currentPrice, prevPrice])
  ├── /transactions (Collection)
  │     └── {txId} (Document: quantity, type [STOCK_IN|STOCK_OUT|WASTE], wasteReason)
  ├── /salesTransactions (Collection)
  │     └── {salesTxId} (Document: items [recipeId, quantity, sellingPrice, cost], revenue, cost)
  ├── /stockAudits (Collection)
  │     └── {auditId} (Document: items [itemId, expected, actual, difference, status], totalVarianceValue)
  └── /alerts (Collection)
        └── {alertId} (Document: status [Open|In Progress|Resolved], severity, recommendation)
```

### Detailed Document Fields:

#### 1. Inventory Item Schema (`/users/{uid}/inventory/{itemId}`)
```typescript
interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  preferredSupplierId?: string;
  unitCost: number;
  minStockLevel: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastUpdated: string;
}
```

#### 2. Recipe Schema (`/users/{uid}/recipes/{recipeId}`)
```typescript
interface Recipe {
  id: string;
  name: string;
  category: string;
  costPerServing: number;
  varianceStatus: 'Consistent' | 'Warning' | 'Critical';
  consistencyScore: number;
  ingredients: {
    itemId: string;
    itemName: string;
    expectedQuantity: number;
    actualQuantity: number;
    unit: string;
  }[];
  varianceTrend: number[];
  sellingPrice: number;
}
```

#### 3. Stock Audit Schema (`/users/{uid}/stockAudits/{auditId}`)
```typescript
interface StockAudit {
  id: string;
  date: string;
  user: string;
  items: {
    itemId: string;
    itemName: string;
    unit: string;
    expectedQuantity: number;
    actualQuantity: number;
    difference: number;
    variancePercent: number;
    status: 'Normal' | 'Minor' | 'Warning' | 'Critical';
    notes?: string;
  }[];
  totalVarianceValue: number;
  notes?: string;
  aiRecommendation?: string;
  reconciled: boolean;
}
```

---

## 6. Zero-Trust Security Specification

The platform utilizes a zero-trust model defined in `firestore.rules`. Security rules are mathematically audited to guarantee isolation and data integrity:

1.  **User Isolation**: Writes and reads are gated by user authentication. Users cannot read `/users/{otherUid}/...`.
2.  **Schema and Bounds Validation**: 
    *   Inventory quantities must be positive (`quantity >= 0`).
    *   Stock levels must align with validation boundaries.
    *   Document IDs must match strict sanitization regexes to prevent injection attempts.
3.  **Temporal Consistency**: Modification timestamps must align with server-side transaction times (`request.time`) to prevent client-side history spoofing.
4.  **No Wildcard Collection Queries**: Blanket reads are restricted to specific, indexed paths within authenticated boundaries.

Refer to `security_spec.md` for a comprehensive breakdown of the "Dirty Dozen" security payload tests designed to verify these boundaries.

---

## 7. Development & Deployment Guide

### Local Setup & Dependencies
Install dependencies from `package.json`:
```bash
npm install
```

### Development Server
The development server is running in a Node/Express environment that mounts Vite middleware:
```bash
npm run dev
```
*Note: The dev server automatically binds to host `0.0.0.0` and port `3000` as required by container ingress rules.*

### Production Build & Bundling
To compile the client-side SPA assets and bundle the Express server into a standalone CommonJS backend file:
```bash
npm run build
```
This runs `vite build` followed by an `esbuild` compilation step:
```bash
esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs
```

### Production Execution
To start the production container server using Node.js:
```bash
npm run start
```
This launches the compiled server file (`dist/server.cjs`), bypassing runtime relative ES module path resolution issues.

---


