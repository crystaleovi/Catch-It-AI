export type SubscriptionTier = 'Starter' | 'Pro' | 'Premium';

export interface PlanConfig {
  name: SubscriptionTier;
  price: string;
  staffLimit: string;
  branchLimit: string;
  features: string[];
  lockedFeatures: string[];
}

export const PLANS: Record<SubscriptionTier, PlanConfig> = {
  Starter: {
    name: 'Starter',
    price: 'RM 39.00',
    staffLimit: '1 Staff Account',
    branchLimit: '1 Outlet',
    features: [
      'Dashboard Overview',
      'Business Health Score',
      'Inventory Monitoring & CRUD',
      'Low Stock Alerts',
      'In-App Notifications',
      'Business Profile Management',
      'Basic Performance Reporting'
    ],
    lockedFeatures: [
      'Recipe Variance Monitoring',
      'Supplier Pricing Monitoring',
      'Food Cost Analysis',
      'Operational Leakage Detection',
      'AI Recommendations',
      'Supplier Price Tracking',
      'Activity Logs',
      'Advanced Custom Reports',
      'Multi-Branch Support'
    ]
  },
  Pro: {
    name: 'Pro',
    price: 'RM 79.00',
    staffLimit: 'Up to 5 Staff Accounts',
    branchLimit: '1 Outlet',
    features: [
      'Dashboard Overview',
      'Business Health Score',
      'Inventory Monitoring & CRUD',
      'Low Stock Alerts',
      'In-App Notifications',
      'Business Profile Management',
      'Basic Performance Reporting',
      'Recipe Management & Variance Monitoring',
      'Supplier Tracking & Price Monitoring',
      'Food Cost Analysis Charts',
      'Operational Leakage Detection & Alarms',
      'AI Recommendations System',
      'Full Activity Logs',
      'Advanced Custom & Downloadable Reports',
      'Priority Alert Management',
      'Supplier Price Tracking & Logs'
    ],
    lockedFeatures: [
      'Multi-Branch Support',
      'Executive Insights Panel',
      'Predictive Risk Forecasting'
    ]
  },
  Premium: {
    name: 'Premium',
    price: 'RM 129.00',
    staffLimit: 'Unlimited Staff Accounts',
    branchLimit: 'Unlimited Outlets Coverage',
    features: [
      'Dashboard Overview',
      'Business Health Score',
      'Inventory Monitoring & CRUD',
      'Low Stock Alerts',
      'In-App Notifications',
      'Business Profile Management',
      'Basic Performance Reporting',
      'Recipe Management & Variance Monitoring',
      'Supplier Tracking & Price Monitoring',
      'Food Cost Analysis Charts',
      'Operational Leakage Detection & Alarms',
      'AI Recommendations System',
      'Full Activity Logs',
      'Advanced Custom & Downloadable Reports',
      'Priority Alert Management',
      'Unlimited AI Custom Saving Audits',
      'Multi-Branch Headquarters Management',
      'Predictive Risk Warnings & AI Projections',
      'Executive Business Insights & Reports',
      'Predictive Risk Forecasting',
      'Advanced Analytics Dashboards',
      'Advanced Business Health Scoring',
      '24/7 Priority VIP Support'
    ],
    lockedFeatures: []
  }
};

/**
 * Checks whether a specific feature tab is unlocked under a subscription tier.
 */
export const isFeatureUnlocked = (plan: SubscriptionTier, featureId: string): boolean => {
  if (plan === 'Premium') return true;

  const starterLocked = [
    'recipes',
    'suppliers',
    'food-cost', // Food Cost Analysis
    'recommendations', // AI recommendations
    'ai-assistant', // Co-pilot chat
    'activity', // Activity logs
    'advanced-reports', // Advanced reports
    'multi-branch',
    'predictive-risk',
    'executive-insights'
  ];

  const proLocked = [
    'multi-branch',
    'predictive-risk',
    'executive-insights'
  ];

  if (plan === 'Starter') {
    return !starterLocked.includes(featureId);
  }

  if (plan === 'Pro') {
    return !proLocked.includes(featureId);
  }

  return true;
};
