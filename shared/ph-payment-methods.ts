// This file defines the payment methods available for the Philippines market

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'bank' | 'e-wallet' | 'remittance' | 'online';
  paymentMode: 'manual' | 'direct';
  logo?: string;
  transferTime?: string;
  processingFee?: string;
  minAmount?: number;
  maxAmount?: number;
  enabled?: boolean;
  apiEndpoint?: string;
}

export const PH_PAYMENT_METHODS_CONFIG: PaymentMethod[] = [
  // Direct Online Payment Gateway
  {
    id: 'direct_gateway',
    name: 'Secure Online Payment',
    type: 'online',
    paymentMode: 'direct',
    transferTime: 'Instant',
    processingFee: '2.5%',
    minAmount: 100,
    maxAmount: 1000000,
    apiEndpoint: 'https://api.payment-gateway.ph/v1/transactions',
  },
  
  // Banks (Manual P2P)
  {
    id: 'bdo',
    name: 'BDO (Banco de Oro)',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'bpi', 
    name: 'BPI (Bank of the Philippine Islands)',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'metrobank',
    name: 'Metrobank',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'rcbc',
    name: 'RCBC',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'union_bank',
    name: 'Union Bank',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'security_bank',
    name: 'Security Bank',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'landbank',
    name: 'Land Bank',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  {
    id: 'pnb',
    name: 'PNB (Philippine National Bank)',
    type: 'bank',
    paymentMode: 'manual',
    transferTime: 'Instant to 24 hours',
    processingFee: '₱0',
    minAmount: 100,
    maxAmount: 100000,
  },
  
  // E-Wallets
  {
    id: 'gcash',
    name: 'GCash',
    type: 'e-wallet',
    paymentMode: 'manual',
    transferTime: 'Instant to 1 hour',
    processingFee: '₱0 - ₱50',
    minAmount: 50,
    maxAmount: 50000,
  },
  {
    id: 'paymaya',
    name: 'PayMaya / Maya',
    type: 'e-wallet',
    paymentMode: 'manual',
    transferTime: 'Instant to 1 hour',
    processingFee: '₱0 - ₱50',
    minAmount: 50,
    maxAmount: 50000,
  },
  {
    id: 'coins_ph',
    name: 'Coins.ph',
    type: 'e-wallet',
    paymentMode: 'manual',
    transferTime: 'Instant to 1 hour',
    processingFee: '₱0 - ₱50',
    minAmount: 50,
    maxAmount: 50000,
  },
  {
    id: 'grabpay',
    name: 'GrabPay',
    type: 'e-wallet',
    paymentMode: 'manual',
    transferTime: 'Instant to 1 hour',
    processingFee: '₱0 - ₱50',
    minAmount: 50,
    maxAmount: 50000,
  },
  
  // Remittance
  {
    id: 'palawan_express',
    name: 'Palawan Express',
    type: 'remittance',
    paymentMode: 'manual',
    transferTime: '1-24 hours',
    processingFee: '₱50 - ₱200',
    minAmount: 500,
    maxAmount: 100000,
  },
  {
    id: 'cebuana_lhuillier',
    name: 'Cebuana Lhuillier',
    type: 'remittance',
    paymentMode: 'manual',
    transferTime: '1-24 hours',
    processingFee: '₱50 - ₱200',
    minAmount: 500,
    maxAmount: 100000,
  },
  {
    id: 'mlhuillier',
    name: 'M Lhuillier',
    type: 'remittance',
    paymentMode: 'manual',
    transferTime: '1-24 hours',
    processingFee: '₱50 - ₱200',
    minAmount: 500,
    maxAmount: 100000,
  },
  {
    id: 'lbc',
    name: 'LBC',
    type: 'remittance',
    paymentMode: 'manual',
    transferTime: '1-24 hours',
    processingFee: '₱50 - ₱200',
    minAmount: 500,
    maxAmount: 100000,
  },
  {
    id: 'western_union',
    name: 'Western Union',
    type: 'remittance',
    paymentMode: 'manual',
    transferTime: '1-24 hours',
    processingFee: '₱50 - ₱300',
    minAmount: 500,
    maxAmount: 100000,
  },
];