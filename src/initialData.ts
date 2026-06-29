import {
  InventoryItem,
  InventoryTransaction,
  Recipe,
  Supplier,
  Alert,
  Recommendation,
  ActivityLog,
  SupportTicket,
  BusinessProfile,
  NotificationSettings,
  SaaSNotification,
  SalesTransaction,
  StockAudit,
  AuditedIngredient,
  PurchaseRecord
} from './types';

export const initialBusinessProfile: BusinessProfile = {
  name: 'Matcha-Kita',
  type: 'Café',
  registrationNumber: 'SS-2026-98745-M',
  address: '18 Jalan Dato Bandar Tunggal, 70000 Seremban, Negeri Sembilan, Malaysia',
  contactNumber: '+60 6-765-4321',
  email: 'najwamohdamin4@gmail.com',
  branchesCount: 1,
  currency: 'RM',
  logo: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=120&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
};

export const initialNotificationSettings: NotificationSettings = {
  emailAlerts: true,
  criticalOnly: false,
  thresholdRate: 5,
  digestMode: 'Real-time'
};

export const initialSuppliers: Supplier[] = [
  {
    id: 'sup1',
    name: 'Uji Green Tea Import Co.',
    contactPerson: 'Kenji Suzuki',
    email: 'kenji@ujigreentea.com',
    phone: '+60 12-345-6789',
    suppliedItems: [
      { itemId: 'i1', currentPrice: 180.00, prevPrice: 160.00, leadTime: '5 days', availability: 'In Stock', lastUpdated: '2026-06-11T03:00:00Z' },
      { itemId: 'i2', currentPrice: 120.00, prevPrice: 120.00, leadTime: '3 days', availability: 'In Stock', lastUpdated: '2026-06-10T14:30:00Z' },
      { itemId: 'i21', currentPrice: 85.00, prevPrice: 85.00, leadTime: '4 days', availability: 'In Stock', lastUpdated: '2026-06-11T08:00:00Z' }
    ]
  },
  {
    id: 'sup2',
    name: 'Seremban Local Dairy Farm',
    contactPerson: 'Ridzuan Nair',
    email: 'ridzuan@serembandairy.com',
    phone: '+60 6-761-2345',
    suppliedItems: [
      { itemId: 'i3', currentPrice: 2.20, prevPrice: 2.20, leadTime: '1 day', availability: 'Low Stock', lastUpdated: '2026-06-11T07:15:00Z' },
      { itemId: 'i4', currentPrice: 3.50, prevPrice: 3.10, leadTime: '1 day', availability: 'In Stock', lastUpdated: '2026-06-11T06:30:00Z' },
      { itemId: 'i8', currentPrice: 12.00, prevPrice: 12.00, leadTime: '1 day', availability: 'In Stock', lastUpdated: '2026-06-08T09:20:00Z' },
      { itemId: 'i9', currentPrice: 24.00, prevPrice: 24.00, leadTime: '2 days', availability: 'In Stock', lastUpdated: '2026-06-11T08:00:00Z' }
    ]
  },
  {
    id: 'sup3',
    name: 'Sweet & Simple Syrups',
    contactPerson: 'Sally Yong',
    email: 'sally@sweetsyrups.com.my',
    phone: '+60 17-654-3210',
    suppliedItems: [
      { itemId: 'i5', currentPrice: 6.00, prevPrice: 6.00, leadTime: '2 days', availability: 'In Stock', lastUpdated: '2026-06-09T11:45:00Z' },
      { itemId: 'i6', currentPrice: 18.00, prevPrice: 15.00, leadTime: '2 days', availability: 'In Stock', lastUpdated: '2026-06-11T08:10:00Z' },
      { itemId: 'i7', currentPrice: 15.00, prevPrice: 15.00, leadTime: '3 days', availability: 'In Stock', lastUpdated: '2026-06-10T15:00:00Z' },
      { itemId: 'i19', currentPrice: 12.00, prevPrice: 12.00, leadTime: '2 days', availability: 'In Stock', lastUpdated: '2026-06-10T15:00:00Z' }
    ]
  },
  {
    id: 'sup4',
    name: 'EcoPack Malaysia',
    contactPerson: 'Tan Sri Lim',
    email: 'sales@ecopack.com.my',
    phone: '+60 3-8000-1234',
    suppliedItems: [
      { itemId: 'i16', currentPrice: 0.12, prevPrice: 0.12, leadTime: '7 days', availability: 'In Stock', lastUpdated: '2026-06-10T15:00:00Z' },
      { itemId: 'i17', currentPrice: 0.05, prevPrice: 0.05, leadTime: '7 days', availability: 'In Stock', lastUpdated: '2026-06-10T15:00:00Z' },
      { itemId: 'i18', currentPrice: 0.03, prevPrice: 0.03, leadTime: '7 days', availability: 'In Stock', lastUpdated: '2026-06-10T15:00:00Z' }
    ]
  },
  {
    id: 'sup5',
    name: 'Golden Grain Bakery Supplies',
    contactPerson: 'Ahmad Fauzi',
    email: 'fauzi@goldengrain.com',
    phone: '+60 19-333-4455',
    suppliedItems: [
      { itemId: 'i11', currentPrice: 8.50, prevPrice: 8.50, leadTime: '2 days', availability: 'In Stock', lastUpdated: '2026-06-10T11:00:00Z' },
      { itemId: 'i12', currentPrice: 6.50, prevPrice: 6.50, leadTime: '2 days', availability: 'In Stock', lastUpdated: '2026-06-11T06:00:00Z' },
      { itemId: 'i13', currentPrice: 1.50, prevPrice: 1.50, leadTime: '3 days', availability: 'In Stock', lastUpdated: '2026-06-11T06:00:00Z' },
      { itemId: 'i14', currentPrice: 14.00, prevPrice: 14.00, leadTime: '5 days', availability: 'Low Stock', lastUpdated: '2026-06-07T09:00:00Z' },
      { itemId: 'i15', currentPrice: 0.15, prevPrice: 0.15, leadTime: '1 day', availability: 'In Stock', lastUpdated: '2026-06-11T06:00:00Z' }
    ]
  }
];

export const initialInventory: InventoryItem[] = [
  {
    id: 'i1',
    name: 'Uji Ceremonial Matcha Powder',
    category: 'Matcha & Tea',
    quantity: 8.0,
    unit: 'kg',
    unitCost: 180.00,
    minStockLevel: 3.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T08:00:00Z'
  },
  {
    id: 'i2',
    name: 'Uji Houjicha Powder',
    category: 'Matcha & Tea',
    quantity: 5.0,
    unit: 'kg',
    unitCost: 120.00,
    minStockLevel: 2.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T14:30:00Z'
  },
  {
    id: 'i3',
    name: 'Fresh Whole Milk',
    category: 'Dairy',
    quantity: 15.0,
    unit: 'Litre',
    unitCost: 2.20,
    minStockLevel: 40.0,
    stockStatus: 'Low Stock',
    lastUpdated: '2026-06-11T07:15:00Z'
  },
  {
    id: 'i4',
    name: 'Barista Oat Milk',
    category: 'Dairy',
    quantity: 85.0,
    unit: 'Litre',
    unitCost: 3.50,
    minStockLevel: 30.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T06:30:00Z'
  },
  {
    id: 'i5',
    name: 'Fructose Sugar Syrup',
    category: 'Syrups',
    quantity: 12.0,
    unit: 'Litre',
    unitCost: 6.00,
    minStockLevel: 10.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-09T11:45:00Z'
  },
  {
    id: 'i6',
    name: 'Madagascar Vanilla Syrup',
    category: 'Syrups',
    quantity: 4.0,
    unit: 'Litre',
    unitCost: 18.00,
    minStockLevel: 5.0,
    stockStatus: 'Low Stock',
    lastUpdated: '2026-06-11T08:10:00Z'
  },
  {
    id: 'i7',
    name: 'Strawberry Puree',
    category: 'Syrups',
    quantity: 20.0,
    unit: 'kg',
    unitCost: 15.00,
    minStockLevel: 8.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T15:00:00Z'
  },
  {
    id: 'i8',
    name: 'Organic Whipped Cream',
    category: 'Dairy',
    quantity: 10.0,
    unit: 'Litre',
    unitCost: 12.00,
    minStockLevel: 8.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-08T09:20:00Z'
  },
  {
    id: 'i9',
    name: 'Gourmet Cream Cheese',
    category: 'Baking Staples',
    quantity: 45.0,
    unit: 'kg',
    unitCost: 24.00,
    minStockLevel: 15.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T08:00:00Z'
  },
  {
    id: 'i10',
    name: 'Pure Gelatin Powder',
    category: 'Baking Staples',
    quantity: 1.5,
    unit: 'kg',
    unitCost: 40.00,
    minStockLevel: 2.0,
    stockStatus: 'Low Stock',
    lastUpdated: '2026-06-09T10:00:00Z'
  },
  {
    id: 'i11',
    name: 'Organic Graham Crackers',
    category: 'Baking Staples',
    quantity: 10.0,
    unit: 'kg',
    unitCost: 8.50,
    minStockLevel: 5.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T11:00:00Z'
  },
  {
    id: 'i12',
    name: 'French Unsalted Butter',
    category: 'Baking Staples',
    quantity: 50.0,
    unit: 'kg',
    unitCost: 6.50,
    minStockLevel: 15.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T06:00:00Z'
  },
  {
    id: 'i13',
    name: 'Premium Pastry Flour',
    category: 'Baking Staples',
    quantity: 120.0,
    unit: 'kg',
    unitCost: 1.50,
    minStockLevel: 40.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T06:00:00Z'
  },
  {
    id: 'i14',
    name: 'Dry Active Yeast',
    category: 'Baking Staples',
    quantity: 0.8,
    unit: 'kg',
    unitCost: 14.00,
    minStockLevel: 1.0,
    stockStatus: 'Low Stock',
    lastUpdated: '2026-06-07T09:00:00Z'
  },
  {
    id: 'i15',
    name: 'Fresh Grade A Eggs',
    category: 'Baking Staples',
    quantity: 180.0,
    unit: 'pcs',
    unitCost: 0.15,
    minStockLevel: 100.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T06:00:00Z'
  },
  {
    id: 'i16',
    name: 'Eco Cold Cups (12oz)',
    category: 'Packaging',
    quantity: 1500,
    unit: 'pcs',
    unitCost: 0.12,
    minStockLevel: 500,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T15:00:00Z'
  },
  {
    id: 'i17',
    name: 'Eco Cold Cups Lids',
    category: 'Packaging',
    quantity: 1400,
    unit: 'pcs',
    unitCost: 0.05,
    minStockLevel: 500,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T15:00:00Z'
  },
  {
    id: 'i18',
    name: 'Biodegradable Straws',
    category: 'Packaging',
    quantity: 2000,
    unit: 'pcs',
    unitCost: 0.03,
    minStockLevel: 500,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T15:00:00Z'
  },
  {
    id: 'i19',
    name: 'Matcha Sauce Drizzle',
    category: 'Syrups',
    quantity: 5.0,
    unit: 'kg',
    unitCost: 12.00,
    minStockLevel: 3.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-10T15:00:00Z'
  },
  {
    id: 'i20',
    name: 'Solid Ice Cubes',
    category: 'Cold Items',
    quantity: 250.0,
    unit: 'kg',
    unitCost: 0.50,
    minStockLevel: 50.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T08:00:00Z'
  },
  {
    id: 'i21',
    name: 'Premium Culinary Matcha',
    category: 'Matcha & Tea',
    quantity: 12.0,
    unit: 'kg',
    unitCost: 85.00,
    minStockLevel: 5.0,
    stockStatus: 'In Stock',
    lastUpdated: '2026-06-11T08:00:00Z'
  }
];

export const initialTransactions: InventoryTransaction[] = [
  {
    id: 'tx1',
    itemId: 'i1',
    itemName: 'Uji Ceremonial Matcha Powder',
    quantity: 2.0,
    type: 'STOCK_IN',
    supplierName: 'Uji Green Tea Import Co.',
    date: '2026-06-10T09:00:00Z'
  },
  {
    id: 'tx2',
    itemId: 'i3',
    itemName: 'Fresh Whole Milk',
    quantity: 10,
    type: 'STOCK_OUT',
    usageReason: 'Recipe Production - Matcha Latte Batches',
    date: '2026-06-10T17:30:00Z'
  },
  {
    id: 'tx3',
    itemId: 'i3',
    itemName: 'Fresh Whole Milk',
    type: 'WASTE',
    quantity: 5,
    wasteReason: 'Milk carton expired after being left open on workspace tab',
    date: '2026-06-11T06:00:00Z'
  },
  {
    id: 'tx4',
    itemId: 'i4',
    itemName: 'Barista Oat Milk',
    quantity: 12.0,
    type: 'STOCK_IN',
    supplierName: 'Seremban Local Dairy Farm',
    date: '2026-06-08T11:00:00Z'
  },
  {
    id: 'tx5',
    itemId: 'i19',
    itemName: 'Matcha Sauce Drizzle',
    quantity: 0.5,
    type: 'WASTE',
    wasteReason: 'Accidental spill on prep table during afternoon rush hours',
    date: '2026-06-09T14:15:00Z'
  }
];

export const initialRecipes: Recipe[] = [
  {
    id: 'r1',
    name: 'Signature Matcha Latte',
    category: 'Beverage',
    costPerServing: 1.15,
    sellingPrice: 12.00,
    varianceStatus: 'Critical',
    consistencyScore: 74,
    ingredients: [
      { itemId: 'i1', itemName: 'Uji Ceremonial Matcha Powder', expectedQuantity: 0.005, actualQuantity: 0.007, unit: 'kg' }, // Overportioning matcha! Critical loss!
      { itemId: 'i3', itemName: 'Fresh Whole Milk', expectedQuantity: 0.18, actualQuantity: 0.19, unit: 'Litre' },
      { itemId: 'i16', itemName: 'Eco Cold Cups (12oz)', expectedQuantity: 1, actualQuantity: 1, unit: 'pcs' }
    ],
    varianceTrend: [3, 8, 14, 21, 28] // Climbing variance over the last 5 batches
  },
  {
    id: 'r2',
    name: 'Iced Matcha Latte',
    category: 'Beverage',
    costPerServing: 1.25,
    sellingPrice: 13.00,
    varianceStatus: 'Consistent',
    consistencyScore: 94,
    ingredients: [
      { itemId: 'i1', itemName: 'Uji Ceremonial Matcha Powder', expectedQuantity: 0.005, actualQuantity: 0.0052, unit: 'kg' },
      { itemId: 'i3', itemName: 'Fresh Whole Milk', expectedQuantity: 0.15, actualQuantity: 0.155, unit: 'Litre' },
      { itemId: 'i20', itemName: 'Solid Ice Cubes', expectedQuantity: 0.10, actualQuantity: 0.10, unit: 'kg' },
      { itemId: 'i16', itemName: 'Eco Cold Cups (12oz)', expectedQuantity: 1, actualQuantity: 1, unit: 'pcs' }
    ],
    varianceTrend: [1.5, 2.0, 1.2, 1.8, 1.6]
  },
  {
    id: 'r3',
    name: 'Strawberry Matcha Latte',
    category: 'Beverage',
    costPerServing: 1.55,
    sellingPrice: 15.00,
    varianceStatus: 'Warning',
    consistencyScore: 84,
    ingredients: [
      { itemId: 'i1', itemName: 'Uji Ceremonial Matcha Powder', expectedQuantity: 0.004, actualQuantity: 0.0045, unit: 'kg' },
      { itemId: 'i4', itemName: 'Barista Oat Milk', expectedQuantity: 0.15, actualQuantity: 0.165, unit: 'Litre' }, // Oat milk leakage
      { itemId: 'i7', itemName: 'Strawberry Puree', expectedQuantity: 0.03, actualQuantity: 0.038, unit: 'kg' }, // Strawberry over-pour
      { itemId: 'i16', itemName: 'Eco Cold Cups (12oz)', expectedQuantity: 1, actualQuantity: 1, unit: 'pcs' }
    ],
    varianceTrend: [2, 5, 8, 12, 16]
  },
  {
    id: 'r4',
    name: 'Matcha Frappé',
    category: 'Beverage',
    costPerServing: 1.95,
    sellingPrice: 16.00,
    varianceStatus: 'Consistent',
    consistencyScore: 92,
    ingredients: [
      { itemId: 'i21', itemName: 'Premium Culinary Matcha', expectedQuantity: 0.006, actualQuantity: 0.0061, unit: 'kg' },
      { itemId: 'i3', itemName: 'Fresh Whole Milk', expectedQuantity: 0.15, actualQuantity: 0.152, unit: 'Litre' },
      { itemId: 'i8', itemName: 'Organic Whipped Cream', expectedQuantity: 0.02, actualQuantity: 0.022, unit: 'Litre' },
      { itemId: 'i16', itemName: 'Eco Cold Cups (12oz)', expectedQuantity: 1, actualQuantity: 1, unit: 'pcs' }
    ],
    varianceTrend: [2, 4, 1, 3, 2]
  },
  {
    id: 'r5',
    name: 'Matcha Cheesecake',
    category: 'Dessert',
    costPerServing: 2.80,
    sellingPrice: 18.00,
    varianceStatus: 'Consistent',
    consistencyScore: 95,
    ingredients: [
      { itemId: 'i21', itemName: 'Premium Culinary Matcha', expectedQuantity: 0.010, actualQuantity: 0.010, unit: 'kg' },
      { itemId: 'i9', itemName: 'Gourmet Cream Cheese', expectedQuantity: 0.15, actualQuantity: 0.152, unit: 'kg' },
      { itemId: 'i11', itemName: 'Organic Graham Crackers', expectedQuantity: 0.05, actualQuantity: 0.05, unit: 'kg' },
      { itemId: 'i12', itemName: 'French Unsalted Butter', expectedQuantity: 0.02, actualQuantity: 0.02, unit: 'kg' }
    ],
    varianceTrend: [0.5, 1.2, 0.8, 1.0, 0.9]
  },
  {
    id: 'r6',
    name: 'Matcha Croissant',
    category: 'Bakery',
    costPerServing: 1.45,
    sellingPrice: 10.00,
    varianceStatus: 'Critical',
    consistencyScore: 78,
    ingredients: [
      { itemId: 'i13', itemName: 'Premium Pastry Flour', expectedQuantity: 0.06, actualQuantity: 0.062, unit: 'kg' },
      { itemId: 'i12', itemName: 'French Unsalted Butter', expectedQuantity: 0.035, actualQuantity: 0.046, unit: 'kg' }, // Butter over-laminated
      { itemId: 'i21', itemName: 'Premium Culinary Matcha', expectedQuantity: 0.003, actualQuantity: 0.0038, unit: 'kg' }
    ],
    varianceTrend: [5, 10, 14, 18, 23]
  },
  {
    id: 'r7',
    name: 'Rose Matcha Latte',
    category: 'Beverage',
    costPerServing: 1.30,
    sellingPrice: 14.00,
    varianceStatus: 'Consistent',
    consistencyScore: 90,
    ingredients: [
      { itemId: 'i1', itemName: 'Uji Ceremonial Matcha Powder', expectedQuantity: 0.005, actualQuantity: 0.0053, unit: 'kg' },
      { itemId: 'i3', itemName: 'Fresh Whole Milk', expectedQuantity: 0.18, actualQuantity: 0.185, unit: 'Litre' },
      { itemId: 'i5', itemName: 'Fructose Sugar Syrup', expectedQuantity: 0.01, actualQuantity: 0.011, unit: 'Litre' }
    ],
    varianceTrend: [1.0, 1.5, 2.0, 1.2, 1.4]
  },
  {
    id: 'r8',
    name: 'Hojicha Latte',
    category: 'Beverage',
    costPerServing: 1.10,
    sellingPrice: 11.00,
    varianceStatus: 'Consistent',
    consistencyScore: 93,
    ingredients: [
      { itemId: 'i2', itemName: 'Uji Houjicha Powder', expectedQuantity: 0.006, actualQuantity: 0.0062, unit: 'kg' },
      { itemId: 'i3', itemName: 'Fresh Whole Milk', expectedQuantity: 0.18, actualQuantity: 0.182, unit: 'Litre' }
    ],
    varianceTrend: [2, 1, 3, 2, 1]
  },
  {
    id: 'r9',
    name: 'Cold Brew Matcha',
    category: 'Beverage',
    costPerServing: 0.95,
    sellingPrice: 9.00,
    varianceStatus: 'Consistent',
    consistencyScore: 97,
    ingredients: [
      { itemId: 'i1', itemName: 'Uji Ceremonial Matcha Powder', expectedQuantity: 0.005, actualQuantity: 0.005, unit: 'kg' },
      { itemId: 'i16', itemName: 'Eco Cold Cups (12oz)', expectedQuantity: 1, actualQuantity: 1, unit: 'pcs' }
    ],
    varianceTrend: [0.5, 0.4, 0.6, 0.3, 0.2]
  },
  {
    id: 'r10',
    name: 'Matcha Soft Serve',
    category: 'Dessert',
    costPerServing: 1.20,
    sellingPrice: 8.00,
    varianceStatus: 'Warning',
    consistencyScore: 82,
    ingredients: [
      { itemId: 'i21', itemName: 'Premium Culinary Matcha', expectedQuantity: 0.008, actualQuantity: 0.0095, unit: 'kg' }, // Heavy overpour of matcha
      { itemId: 'i3', itemName: 'Fresh Whole Milk', expectedQuantity: 0.10, actualQuantity: 0.115, unit: 'Litre' }
    ],
    varianceTrend: [4, 6, 9, 13, 17]
  }
];

export const initialAlerts: Alert[] = [
  {
    id: 'a1',
    title: 'Matcha powder usage is 24% above recipe standards',
    type: 'Over-Portioning',
    severity: 'Critical',
    description: 'Problem: Matcha powder usage exceeded standard recipe levels.\n\nCause: Staff may be using larger portions than the standard recipe requires without leveling or weighing.\n\nSuggested Action: Ask baristas to use leveled measuring spoons or weigh matcha shots during warm-up.',
    date: '2026-06-11T05:45:00Z',
    status: 'Open',
    rootCause: 'Barmembers are using generous heaped scoops instead of leveling.',
    recommendation: 'Review portioning steps with staff and use leveled measuring spoonfuls.',
    notes: [
      'Spotted during shift check.',
      'Instructed team members on standard leveled-spoon rules.'
    ]
  },
  {
    id: 'a2',
    title: 'Supplier increased matcha pricing by 11%',
    type: 'Supplier Price Increase',
    severity: 'Critical',
    description: 'Problem: Wholesaler pricing rose for premium imports.\n\nCause: Global supply chains and transport rates increased.\n\nSuggested Action: Ask supplier about volume lock agreements or fixed monthly pricing plans.',
    date: '2026-06-11T03:00:00Z',
    status: 'Open',
    rootCause: 'Supplier increased prices due to shipping cost increases.',
    recommendation: 'Talk to Uji Green Tea Import Co. about volume pricing options.',
    notes: []
  },
  {
    id: 'a3',
    title: 'Pastry butter usage exceeds recipe target',
    type: 'Recipe Inconsistency',
    severity: 'Warning',
    description: 'Problem: Butter ingredient wastage detected during morning production.\n\nCause: Croissant bakers are not trimming butter sheets exactly to template boundaries.\n\nSuggested Action: Use acrylic templates in the pastry folding area to ensure exact cuts and minimize waste.',
    date: '2026-06-10T10:00:00Z',
    status: 'In Progress',
    rootCause: 'Croissant bakers did not trim butter sheets to template edges on the workbench folding.',
    recommendation: 'Keep template lines visible on the dough table to ensure exact cuts.',
    notes: [
      'Ahmad Fauzi supplied a standard acrylic template for team review.'
    ]
  },
  {
    id: 'a4',
    title: 'Fresh Whole Milk spoiled',
    type: 'Excessive Waste',
    severity: 'Warning',
    description: 'Problem: Milk wastage increased this week.\n\nCause: 5 liters of milk had to be discarded because it was left outside the fridge during the busy afternoon shift.\n\nSuggested Action: Reinforce closing checklists to make sure milk is returned to the cooler immediately after use.',
    date: '2026-06-11T06:15:00Z',
    status: 'Open',
    rootCause: 'Milk container was left out of refrigeration past safety limits.',
    recommendation: 'Make sure milk bottles are returned to physical cooler shelves immediately.',
    notes: []
  }
];

export const initialRecommendations: Recommendation[] = [
  {
    id: 'rec1',
    issue: 'Matcha powder usage is 24% above recipe standards.',
    cause: 'More matcha powder is being used than the standard recipe requires.',
    recommendation: 'Standardize matcha portions using level scoops to reduce ingredient waste.',
    benefit: 'Saves up to RM 240.00 weekly in premium matcha ingredient costs, directly improving earnings.',
    priority: 'High',
    status: 'Open'
  },
  {
    id: 'rec2',
    issue: 'Supplier increased oat milk wholesale rates.',
    cause: 'Supplier raised the price per box of oat milk.',
    recommendation: 'Review supplier pricing and request better rates for larger orders.',
    benefit: 'Brings ingredient cost back down to protect your profit margin.',
    priority: 'Medium',
    status: 'Open'
  },
  {
    id: 'rec3',
    issue: 'Baking butter waste is higher than standard targets.',
    cause: 'Trimmed butter dough is discarded during prep.',
    recommendation: 'Repurpose the butter pastry trim dough straight into butter buns to recover costs.',
    benefit: 'Gives you 100% recovery on baking waste to increase total bakery output.',
    priority: 'Low',
    status: 'Open'
  }
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: 'log1',
    category: 'Inventory',
    description: 'Logged spoilage of 5.0 Litres Fresh Whole Milk',
    timestamp: '2026-06-11T06:05:00Z',
    operator: 'Chef Najwa Amin'
  },
  {
    id: 'log2',
    category: 'Suppliers',
    description: 'Adjusted "Uji Ceremonial Matcha Powder" supplier price to RM 180.00/kg',
    timestamp: '2026-06-11T03:02:00Z',
    operator: 'Admin (System)'
  },
  {
    id: 'log3',
    category: 'Inventory',
    description: 'Added transaction: Stock In 2kg Uji Ceremonial Matcha Powder',
    timestamp: '2026-06-10T09:10:00Z',
    operator: 'Store Manager Ridzuan'
  },
  {
    id: 'log4',
    category: 'Recipes',
    description: 'Modified expected lamination quantities in Matcha Croissant recipe',
    timestamp: '2026-06-09T16:22:00Z',
    operator: 'Head Chef Arthur'
  }
];

export const initialSupportTickets: SupportTicket[] = [
  {
    id: 'tkt1',
    subject: 'Request for custom HubSpot sales sync integration',
    message: 'We want our daily waste recording values to write back straight into HubSpot cost accounts under COGS.',
    status: 'In Progress',
    date: '2026-06-09T08:00:00Z'
  },
  {
    id: 'tkt2',
    subject: 'Cannot upload Seremban store logo in png format',
    message: 'Excellent application layout! Our Seremban branch logo had issue uploading due to standard browser CORS limits.',
    status: 'Closed',
    date: '2026-06-08T10:30:00Z'
  }
];

export const FAQS = [
  {
    q: 'How does Catch-It AI identify if staff deviate from recipe ingredient standards?',
    a: 'We compare physical shelf counts in your inventory with expected amounts from your register sales. Any mismatch indicates over-pouring, unrecorded spills, or hidden losses.'
  },
  {
    q: 'Can we get automatically notified when stock runs low?',
    a: 'Yes! Under settings, you can turn on automatic alerts so you and your team know before you run out of key ingredients.'
  },
  {
    q: 'What does the cafe Business Health Score mean?',
    a: 'It is a simple grade out of 100 based on your recipe consistency, supplier price increases, and remaining open alerts. Scoring 90% or higher means your café operations are highly efficient and profitable.'
  }
];

export const initialSaaSNotifications: SaaSNotification[] = [
  {
    id: 'snotif-1',
    type: 'Inventory Mismatch',
    title: 'Stock levels do not match recorded usage',
    description: 'We found 25 Litres less milk on shelves than expected based on sales. This is about RM 55.00 in hidden loss.',
    timestamp: 'Just now',
    isRead: false,
    severity: 'Critical'
  },
  {
    id: 'snotif-2',
    type: 'Severe Recipe Variance',
    title: 'More ingredients were used than expected',
    description: 'Staff used an average of 7.0g of Matcha powder instead of the recipe target of 5.0g, costing RM 240.50 more this week.',
    timestamp: '45m ago',
    isRead: false,
    severity: 'Critical'
  },
  {
    id: 'snotif-3',
    type: 'Excessive Waste',
    title: 'Milk wastage increased this week',
    description: '12 Litres of Fresh Whole Milk was discarded due to storage or cooler issues.',
    timestamp: '1h ago',
    isRead: false,
    severity: 'Critical'
  },
  {
    id: 'snotif-4',
    type: 'Low Stock',
    title: 'Matcha Powder stock is running low',
    description: 'Your Fresh Whole Milk stock is down to 15.0 L, which is below your safety limit.',
    timestamp: '3h ago',
    isRead: false,
    severity: 'Warning'
  },
  {
    id: 'snotif-5',
    type: 'Supplier Price Increase',
    title: 'Supplier increased matcha pricing by 11%',
    description: 'Uji Green Tea Import Co. raised Matcha powder to RM 180.00/kg, which raises your cup cost.',
    timestamp: '5h ago',
    isRead: false,
    severity: 'Warning'
  },
  {
    id: 'snotif-6',
    type: 'Food Cost Increase',
    title: 'Food cost exceeded monthly target',
    description: 'Your overall food cost rose to 35.8% this week, exceeding your goal of 30.0%.',
    timestamp: '1d ago',
    isRead: false,
    severity: 'Warning'
  },
  {
    id: 'snotif-7',
    type: 'Weekly Operational Summary',
    title: 'Weekly business summary is ready',
    description: 'Your weekly summary shows 81% recipe consistency and RM 428 in hidden loss this month.',
    timestamp: '3d ago',
    isRead: true,
    severity: 'Information'
  },
  {
    id: 'snotif-8',
    type: 'Report Generated',
    title: 'Monthly food cost summary ready',
    description: 'This month\'s report highlights oat milk price changes as a key area to watch.',
    timestamp: '5d ago',
    isRead: true,
    severity: 'Information'
  },
  {
    id: 'snotif-9',
    type: 'Recommendation Generated',
    title: 'New suggestions to reduce costs',
    description: 'Check out new ways to improve portion consistency and reduce wholesale costs.',
    timestamp: '1w ago',
    isRead: true,
    severity: 'Information'
  }
];

export const initialSalesTransactions: SalesTransaction[] = [
  {
    id: 'TX-1001',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2).toISOString(), // 2 days ago
    items: [
      { recipeId: 'r1', recipeName: 'Signature Matcha Latte', quantity: 12, sellingPrice: 12.00, costPerServing: 1.15 },
      { recipeId: 'r2', recipeName: 'Iced Matcha Latte', quantity: 6, sellingPrice: 13.00, costPerServing: 1.25 },
      { recipeId: 'r5', recipeName: 'Matcha Cheesecake', quantity: 4, sellingPrice: 18.00, costPerServing: 2.80 }
    ],
    totalQuantity: 22,
    revenue: 294.00,
    cost: 32.50,
    paymentMethod: 'CARD'
  },
  {
    id: 'TX-1002',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    items: [
      { recipeId: 'r9', recipeName: 'Cold Brew Matcha', quantity: 8, sellingPrice: 9.00, costPerServing: 0.95 },
      { recipeId: 'r3', recipeName: 'Strawberry Matcha Latte', quantity: 5, sellingPrice: 15.00, costPerServing: 1.55 }
    ],
    totalQuantity: 13,
    revenue: 147.00,
    cost: 15.35,
    paymentMethod: 'E-WALLET'
  },
  {
    id: 'TX-1003',
    date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    items: [
      { recipeId: 'r1', recipeName: 'Signature Matcha Latte', quantity: 5, sellingPrice: 12.00, costPerServing: 1.15 },
      { recipeId: 'r6', recipeName: 'Matcha Croissant', quantity: 3, sellingPrice: 10.00, costPerServing: 1.45 }
    ],
    totalQuantity: 8,
    revenue: 90.00,
    cost: 10.10,
    paymentMethod: 'CASH'
  },
  {
    id: 'TX-1004',
    date: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(), // 1.5 hours ago
    items: [
      { recipeId: 'r4', recipeName: 'Matcha Frappé', quantity: 4, sellingPrice: 16.00, costPerServing: 1.95 },
      { recipeId: 'r7', recipeName: 'Rose Matcha Latte', quantity: 2, sellingPrice: 14.00, costPerServing: 1.30 }
    ],
    totalQuantity: 6,
    revenue: 92.00,
    cost: 10.40,
    paymentMethod: 'CARD'
  },
  {
    id: 'TX-1005',
    date: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 mins ago
    items: [
      { recipeId: 'r1', recipeName: 'Signature Matcha Latte', quantity: 2, sellingPrice: 12.00, costPerServing: 1.15 },
      { recipeId: 'r10', recipeName: 'Matcha Soft Serve', quantity: 1, sellingPrice: 8.00, costPerServing: 1.20 }
    ],
    totalQuantity: 3,
    revenue: 32.00,
    cost: 3.50,
    paymentMethod: 'E-WALLET'
  }
];

export const initialStockAudits: StockAudit[] = [
  {
    id: 'AUD-2026-001',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    user: 'najwamohdamin4@gmail.com',
    notes: 'Routine weekly stock check of high-cost items.',
    totalVarianceValue: -110.40, // monetary value of losses in RM
    items: [
      {
        itemId: 'i1',
        itemName: 'Premium Ceremonial Matcha',
        unit: 'kg',
        expectedQuantity: 5.20,
        actualQuantity: 4.60,
        difference: -0.60,
        variancePercent: -11.54, // ((4.6 - 5.2)/5.2) * 100
        status: 'Critical',
        notes: 'Slight over-portioning in Matcha Latte observed on busy Tuesday.'
      },
      {
        itemId: 'i3',
        itemName: 'Fresh Whole Milk',
        unit: 'Litre',
        expectedQuantity: 42.00,
        actualQuantity: 41.00,
        difference: -1.00,
        variancePercent: -2.38,
        status: 'Minor',
        notes: 'Slight spillage near station.'
      }
    ],
    aiRecommendation: 'Critical variance in Premium Ceremonial Matcha (11.5% shortage) identified. Action items:\n1. Standardize portioning using a precise gram scale.\n2. Re-train staff on standard 4g per serving latte formula.\n3. Conduct daily spot checks rather than weekly on ceremonial grade matcha to curb over-portioning early.'
  },
  {
    id: 'AUD-2026-002',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    user: 'najwamohdamin4@gmail.com',
    notes: 'Spot check on milk and syrupy bases.',
    totalVarianceValue: -21.00,
    items: [
      {
        itemId: 'i4',
        itemName: 'Barista Oat Milk',
        unit: 'Litre',
        expectedQuantity: 28.50,
        actualQuantity: 26.50,
        difference: -2.00,
        variancePercent: -7.02,
        status: 'Warning',
        notes: 'Cartons leaked during delivery check.'
      },
      {
        itemId: 'i5',
        itemName: 'Fructose Sugar Syrup',
        unit: 'Litre',
        expectedQuantity: 15.00,
        actualQuantity: 14.80,
        difference: -0.20,
        variancePercent: -1.33,
        status: 'Normal',
        notes: 'Inconsequential variation.'
      }
    ],
    aiRecommendation: 'Oat Milk variance at 7% falls in the Warning category. Leaked cartons should be logged in waste ledger and claimed with supplier (Seremban Local Dairy Farm). No systematic portioning issue detected for syrups.'
  }
];

export const initialPurchaseHistory: PurchaseRecord[] = [
  {
    id: 'PUR-2026-001',
    ingredientId: 'i4',
    ingredientName: 'Barista Oat Milk',
    supplierId: 'sup2',
    supplierName: 'Seremban Local Dairy Farm',
    quantityPurchased: 50,
    purchasePrice: 3.50,
    purchaseDate: '2026-06-11T06:30:00Z',
    invoiceNumber: 'INV-Dairy-9812',
    remarks: 'Regular weekly milk restocking.'
  },
  {
    id: 'PUR-2026-002',
    ingredientId: 'i1',
    ingredientName: 'Uji Ceremonial Matcha Powder',
    supplierId: 'sup1',
    supplierName: 'Uji Green Tea Import Co.',
    quantityPurchased: 5,
    purchasePrice: 180.00,
    purchaseDate: '2026-06-11T03:00:00Z',
    invoiceNumber: 'INV-UJI-5544',
    remarks: 'Premium ceremonial grade.'
  },
  {
    id: 'PUR-2026-003',
    ingredientId: 'i2',
    ingredientName: 'Uji Houjicha Powder',
    supplierId: 'sup1',
    supplierName: 'Uji Green Tea Import Co.',
    quantityPurchased: 3,
    purchasePrice: 120.00,
    purchaseDate: '2026-06-10T14:30:00Z',
    invoiceNumber: 'INV-UJI-5521',
    remarks: 'Restocking Houjicha.'
  }
];



