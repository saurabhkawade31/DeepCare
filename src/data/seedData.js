export const PRODUCT_CATEGORIES = [
  'Drip Pipes',
  'Lateral Pipes',
  'Online Drippers',
  'Filters',
  'Valves',
  'Connectors',
  'Sprinklers',
  'Fertigation Equipment',
  'Irrigation Accessories',
];

export const PRODUCT_UNITS = ['Roll', 'Meter', 'Piece', 'Box', 'Set', 'Litre'];

export const SUBSIDY_STATUSES = [
  'New Registration',
  'Documents Pending',
  'Application Submitted',
  'Pre-Sanction',
  'Material Purchased',
  'Installation Completed',
  'Inspection Pending',
  'Approved',
  'Subsidy Received',
  'Rejected',
];

export const SUBSIDY_SCHEMES = [
  'PMKSY - Per Drop More Crop',
  'MahaDBT Micro Irrigation Scheme',
  'Horticulture Drip Subsidy (NHM)',
  'State SC/ST Special Drip Grant',
];

export const EXPENSE_CATEGORIES = [
  'Shop Rent',
  'Electricity',
  'Transportation',
  'Labour',
  'Maintenance',
  'Other Expenses',
];

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card'];

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const initialShopSettings = {
  shopName: 'DripCare Agro Irrigation Systems',
  ownerName: 'Rajesh Kulkarni',
  email: 'admin@dripcare.in',
  mobile: '9822045120',
  gstin: '27AABCD4512F1Z8',
  address: 'Plot 14, Krishi Bazaar Yard, Panchavati, Nashik, Maharashtra - 422003',
  state: 'Maharashtra',
  stateCode: '27',
  invoicePrefix: 'DC-INV',
  invoiceFooterNote:
    'Goods once sold will not be taken back. Warranty as per manufacturer terms.',
  currency: 'INR',
  lowStockDefaultThreshold: 25,
  compactTables: false,
  accentPreset: 'emerald',
  logoUrl: '',
};

export const initialFarmers = [];
export const initialProducts = [];
export const initialSuppliers = [];
export const initialInvoices = [];
export const initialPurchases = [];
export const initialStockTransactions = [];
export const initialSubsidies = [];
export const initialExpenses = [];
export const initialActivities = [];

export const initialMonthlyAnalytics = MONTHS_SHORT.map((month) => ({
  month,
  revenue: 0,
  purchases: 0,
  orders: 0,
}));
