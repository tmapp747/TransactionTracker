/**
 * Configuration for Philippine payment methods
 * This includes:
 * - Banks (BPI, BDO, Metrobank, etc.)
 * - E-wallets (GCash, PayMaya, GrabPay, etc.)
 * - Remittance services (Palawan, Cebuana, M Lhuillier, etc.)
 */

export type PaymentMethodType = 'bank' | 'e-wallet' | 'remittance';

export interface PaymentMethod {
  id: string;
  name: string;
  type: PaymentMethodType;
  description?: string;
  icon?: string;
  active: boolean;
}

// List of all available Philippine payment methods
export const PH_PAYMENT_METHODS_CONFIG: PaymentMethod[] = [
  // Banks
  {
    id: 'bpi',
    name: 'Bank of the Philippine Islands (BPI)',
    type: 'bank',
    active: true
  },
  {
    id: 'bdo',
    name: 'Banco de Oro (BDO)',
    type: 'bank',
    active: true
  },
  {
    id: 'metrobank',
    name: 'Metrobank',
    type: 'bank',
    active: true
  },
  {
    id: 'unionbank',
    name: 'UnionBank',
    type: 'bank',
    active: true
  },
  {
    id: 'securitybank',
    name: 'Security Bank',
    type: 'bank',
    active: true
  },
  {
    id: 'landbank',
    name: 'Land Bank of the Philippines',
    type: 'bank',
    active: true
  },
  {
    id: 'rcbc',
    name: 'RCBC',
    type: 'bank',
    active: true
  },
  {
    id: 'chinabank',
    name: 'China Bank',
    type: 'bank',
    active: true
  },
  {
    id: 'eastwest',
    name: 'EastWest Bank',
    type: 'bank',
    active: true
  },
  {
    id: 'pnb',
    name: 'Philippine National Bank (PNB)',
    type: 'bank',
    active: true
  },
  
  // E-wallets
  {
    id: 'gcash',
    name: 'GCash',
    type: 'e-wallet',
    active: true
  },
  {
    id: 'paymaya',
    name: 'PayMaya / Maya',
    type: 'e-wallet',
    active: true
  },
  {
    id: 'grabpay',
    name: 'GrabPay',
    type: 'e-wallet',
    active: true
  },
  {
    id: 'coins.ph',
    name: 'Coins.ph',
    type: 'e-wallet',
    active: true
  },
  {
    id: 'shopeepay',
    name: 'ShopeePay',
    type: 'e-wallet',
    active: true
  },
  
  // Remittance services
  {
    id: 'palawan',
    name: 'Palawan Pawnshop',
    type: 'remittance',
    active: true
  },
  {
    id: 'mlhuillier',
    name: 'M Lhuillier',
    type: 'remittance',
    active: true
  },
  {
    id: 'cebuana',
    name: 'Cebuana Lhuillier',
    type: 'remittance',
    active: true
  },
  {
    id: 'western_union',
    name: 'Western Union',
    type: 'remittance',
    active: true
  },
  {
    id: 'lbc',
    name: 'LBC',
    type: 'remittance',
    active: true
  }
];

// Function to get all payment methods of a specific type
export const getPaymentMethodsByType = (type: PaymentMethodType): PaymentMethod[] => {
  return PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === type && method.active);
};

// Function to get all payment options
export const getAllPaymentOptions = (): PaymentMethod[] => {
  return PH_PAYMENT_METHODS_CONFIG.filter(method => method.active);
};

// Function to get a payment method by ID
export const getPaymentMethodById = (id: string): PaymentMethod | undefined => {
  return PH_PAYMENT_METHODS_CONFIG.find(method => method.id === id);
};