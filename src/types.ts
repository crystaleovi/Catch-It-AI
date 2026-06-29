/**
 * Core Types for Catch-It AI
 */

export interface User {
  id: string;
  email: string;
  businessName: string;
}

export interface BusinessProfile {
  name: string;
  type: 'Café' | 'Restaurant' | 'Bakery' | 'Cloud Kitchen' | 'Food Truck';
  email: string;
  currency: string;
  address?: string;
  branchesCount?: number;
  registrationNumber?: string;
  phone?: string;
  managerName?: string;
  tagline?: string;
  contactNumber?: string;
  logo?: string;
}

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitCost: number;
  minStockLevel: number;
  stockStatus: StockStatus;
  lastUpdated: string;
  preferredSupplierId?: string;
}

export type TransactionType = 'STOCK_IN' | 'STOCK_OUT' | 'WASTE';

export interface InventoryTransaction {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  type: TransactionType;
  supplierId?: string;
  supplierName?: string;
  purchasePrice?: number;
  usageReason?: string;
  wasteReason?: string;
  date: string;
}

export interface RecipeIngredient {
  itemId: string;
  itemName: string;
  expectedQuantity: number;
  actualQuantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  costPerServing: number;
  varianceStatus: 'Consistent' | 'Warning' | 'Critical';
  consistencyScore: number;
  ingredients: RecipeIngredient[];
  varianceTrend: number[]; // Percentage variances over last batches
  sellingPrice?: number; // Menu price of this item in local currency (e.g., RM)
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  suppliedItems: {
    itemId: string;
    currentPrice: number;
    prevPrice: number;
    leadTime?: string;
    availability?: string;
    lastUpdated?: string;
  }[];
}

export type AlertType =
  | 'Inventory Mismatch'
  | 'Over-Portioning'
  | 'Recipe Inconsistency'
  | 'Supplier Price Increase'
  | 'Food Cost Increase'
  | 'Excessive Waste';

export type AlertSeverity = 'Critical' | 'Warning' | 'Information';

export type AlertStatus = 'Open' | 'In Progress' | 'Resolved';

export interface Alert {
  id: string;
  title: string;
  type: AlertType;
  severity: AlertSeverity;
  description: string;
  date: string;
  status: AlertStatus;
  recommendation: string;
  rootCause: string;
  notes: string[];
}

export interface Recommendation {
  id: string;
  issue: string;
  cause: string;
  recommendation: string;
  benefit: string;
  priority: 'High' | 'Medium' | 'Low';
  status?: 'Open' | 'Resolved';
}

export interface ActivityLog {
  id: string;
  category: string;
  description: string;
  timestamp: string;
  operator: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  status: 'Open' | 'Pending' | 'Closed' | 'In Progress';
  date: string;
}

export interface NotificationSettings {
  emailAlerts: boolean;
  thresholdRate: number;
  digestMode: 'Real-time' | 'Daily' | 'Weekly';
  criticalOnly?: boolean;
}

export type SaaSNotificationType =
  | 'Inventory Mismatch'
  | 'Severe Recipe Variance'
  | 'Excessive Waste'
  | 'Low Stock'
  | 'Supplier Price Increase'
  | 'Food Cost Increase'
  | 'Weekly Operational Summary'
  | 'Report Generated'
  | 'Recommendation Generated';

export interface SaaSNotification {
  id: string;
  type: SaaSNotificationType;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  severity: 'Critical' | 'Warning' | 'Information';
}

export interface SalesTransaction {
  id: string;
  date: string;
  items: {
    recipeId: string;
    recipeName: string;
    quantity: number;
    sellingPrice: number;
    costPerServing: number;
  }[];
  totalQuantity: number;
  revenue: number;
  cost: number;
  paymentMethod: 'CASH' | 'CARD' | 'E-WALLET' | 'POS_INTEGRATION';
}

export interface AuditedIngredient {
  itemId: string;
  itemName: string;
  unit: string;
  expectedQuantity: number;
  actualQuantity: number;
  difference: number;
  variancePercent: number;
  status: 'Normal' | 'Minor' | 'Warning' | 'Critical';
  notes?: string;
}

export interface StockAudit {
  id: string;
  date: string;
  user: string;
  items: AuditedIngredient[];
  totalVarianceValue: number; // monetary value of variance in local currency (e.g. RM)
  notes?: string;
  aiRecommendation?: string;
}

export interface PurchaseRecord {
  id: string; // purchaseId
  ingredientId: string;
  ingredientName: string;
  supplierId: string;
  supplierName: string;
  quantityPurchased: number;
  purchasePrice: number;
  purchaseDate: string;
  invoiceNumber: string;
  remarks?: string;
}



