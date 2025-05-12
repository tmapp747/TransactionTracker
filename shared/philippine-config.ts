/**
 * Philippine Currency and Locale Configuration
 * This file contains constants and utility functions for 
 * Philippine-specific formatting and settings
 */

// Currency code for Philippine Peso
export const CURRENCY_CODE = 'PHP';

// Currency symbol for Philippine Peso
export const CURRENCY_SYMBOL = '₱';

// Default locale for the Philippines
export const PH_LOCALE = 'en-PH';

// Default timezone for the Philippines (Manila)
export const PH_TIMEZONE = 'Asia/Manila';

// Format a number as Philippine Peso
export function formatPhpCurrency(amount: number): string {
  return new Intl.NumberFormat(PH_LOCALE, {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

// Format a number as Philippine Peso without the currency symbol
export function formatPhpValue(amount: number): string {
  return new Intl.NumberFormat(PH_LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

// Format a date according to Philippine standard format
export function formatPhpDate(date: Date): string {
  return date.toLocaleDateString(PH_LOCALE, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: PH_TIMEZONE
  });
}

// Format time according to Philippine standard format
export function formatPhpTime(date: Date): string {
  return date.toLocaleTimeString(PH_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: PH_TIMEZONE
  });
}

// Format date and time according to Philippine standard format
export function formatPhpDateTime(date: Date): string {
  return date.toLocaleString(PH_LOCALE, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: PH_TIMEZONE
  });
}

// List of common Philippine mobile number prefixes
export const PH_MOBILE_PREFIXES = [
  '0813', '0817', '0904', '0905', '0906', '0907', '0908', '0909',
  '0910', '0911', '0912', '0913', '0914', '0915', '0916', '0917',
  '0918', '0919', '0920', '0921', '0922', '0923', '0924', '0925',
  '0926', '0927', '0928', '0929', '0930', '0931', '0932', '0933',
  '0934', '0935', '0936', '0937', '0938', '0939', '0940', '0941',
  '0942', '0943', '0944', '0945', '0946', '0947', '0948', '0949',
  '0950', '0951', '0953', '0954', '0955', '0956', '0961', '0963',
  '0965', '0966', '0967', '0968', '0970', '0973', '0974', '0975',
  '0976', '0977', '0978', '0979', '0981', '0989', '0994', '0995',
  '0996', '0997', '0998', '0999'
];

// Validate a Philippine mobile number format (09xx xxx xxxx)
export function isValidPhMobileNumber(number: string): boolean {
  const cleaned = number.replace(/\s+/g, '');
  if (cleaned.length !== 11) return false;
  
  const prefix = cleaned.substring(0, 4);
  return PH_MOBILE_PREFIXES.includes(prefix);
}

// Common Philippine payment methods
export const PH_PAYMENT_METHODS = [
  { id: 'gcash', name: 'GCash', type: 'e-wallet' },
  { id: 'paymaya', name: 'PayMaya', type: 'e-wallet' },
  { id: 'grabpay', name: 'GrabPay', type: 'e-wallet' },
  { id: 'coins.ph', name: 'Coins.ph', type: 'e-wallet' },
  { id: 'bpi', name: 'BPI', type: 'bank' },
  { id: 'bdo', name: 'BDO', type: 'bank' },
  { id: 'metrobank', name: 'Metrobank', type: 'bank' },
  { id: 'unionbank', name: 'UnionBank', type: 'bank' },
  { id: 'securitybank', name: 'Security Bank', type: 'bank' },
  { id: 'chinabank', name: 'China Bank', type: 'bank' },
  { id: 'landbank', name: 'LandBank', type: 'bank' },
  { id: 'rcbc', name: 'RCBC', type: 'bank' },
  { id: 'eastwest', name: 'EastWest Bank', type: 'bank' },
  { id: 'palawan', name: 'Palawan Pawnshop', type: 'remittance' },
  { id: 'mlhuillier', name: 'M Lhuillier', type: 'remittance' },
  { id: 'cebuana', name: 'Cebuana Lhuillier', type: 'remittance' }
];