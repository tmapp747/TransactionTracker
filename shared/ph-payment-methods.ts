/**
 * Philippine Payment Methods
 * 
 * This file provides Filipino payment method utilities and types
 * for use with bank accounts and transactions in the application.
 */

import { PH_PAYMENT_METHODS } from './philippine-config';

// Types of payment methods
export type PaymentMethodType = 'bank' | 'e-wallet' | 'remittance';

export interface PaymentMethod {
  id: string;
  name: string; 
  type: PaymentMethodType;
  logoUrl?: string;
  requiresAccountNumber: boolean;
  requiresAccountName: boolean;
  requiresPhoneNumber: boolean;
  requiresBranchInfo: boolean;
}

// Detailed configuration of Philippine payment methods
export const PH_PAYMENT_METHODS_CONFIG: PaymentMethod[] = [
  // E-Wallets
  {
    id: 'gcash',
    name: 'GCash',
    type: 'e-wallet',
    logoUrl: '/assets/payment-logos/gcash.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: false
  },
  {
    id: 'paymaya',
    name: 'PayMaya',
    type: 'e-wallet',
    logoUrl: '/assets/payment-logos/paymaya.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: false
  },
  {
    id: 'grabpay',
    name: 'GrabPay',
    type: 'e-wallet',
    logoUrl: '/assets/payment-logos/grabpay.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: false
  },
  {
    id: 'coins.ph',
    name: 'Coins.ph',
    type: 'e-wallet',
    logoUrl: '/assets/payment-logos/coinsph.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: false
  },
  
  // Banks
  {
    id: 'bpi',
    name: 'BPI',
    type: 'bank',
    logoUrl: '/assets/payment-logos/bpi.png',
    requiresAccountNumber: true,
    requiresAccountName: true,
    requiresPhoneNumber: false,
    requiresBranchInfo: false
  },
  {
    id: 'bdo',
    name: 'BDO',
    type: 'bank',
    logoUrl: '/assets/payment-logos/bdo.png',
    requiresAccountNumber: true,
    requiresAccountName: true,
    requiresPhoneNumber: false,
    requiresBranchInfo: false
  },
  {
    id: 'metrobank',
    name: 'Metrobank',
    type: 'bank',
    logoUrl: '/assets/payment-logos/metrobank.png',
    requiresAccountNumber: true,
    requiresAccountName: true,
    requiresPhoneNumber: false,
    requiresBranchInfo: false
  },
  {
    id: 'unionbank',
    name: 'UnionBank',
    type: 'bank',
    logoUrl: '/assets/payment-logos/unionbank.png',
    requiresAccountNumber: true,
    requiresAccountName: true,
    requiresPhoneNumber: false,
    requiresBranchInfo: false
  },
  {
    id: 'securitybank',
    name: 'Security Bank',
    type: 'bank',
    logoUrl: '/assets/payment-logos/securitybank.png',
    requiresAccountNumber: true,
    requiresAccountName: true,
    requiresPhoneNumber: false,
    requiresBranchInfo: false
  },
  {
    id: 'landbank',
    name: 'LandBank',
    type: 'bank',
    logoUrl: '/assets/payment-logos/landbank.png',
    requiresAccountNumber: true,
    requiresAccountName: true,
    requiresPhoneNumber: false,
    requiresBranchInfo: false
  },
  
  // Remittance centers
  {
    id: 'palawan',
    name: 'Palawan Pawnshop',
    type: 'remittance',
    logoUrl: '/assets/payment-logos/palawan.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: true
  },
  {
    id: 'cebuana',
    name: 'Cebuana Lhuillier',
    type: 'remittance',
    logoUrl: '/assets/payment-logos/cebuana.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: true
  },
  {
    id: 'mlhuillier',
    name: 'M Lhuillier',
    type: 'remittance',
    logoUrl: '/assets/payment-logos/mlhuillier.png',
    requiresAccountNumber: false,
    requiresAccountName: true,
    requiresPhoneNumber: true,
    requiresBranchInfo: true
  }
];

/**
 * Get payment method details by ID
 * @param id The payment method ID
 * @returns The payment method or undefined if not found
 */
export function getPaymentMethodById(id: string): PaymentMethod | undefined {
  return PH_PAYMENT_METHODS_CONFIG.find(method => method.id === id);
}

/**
 * Get all payment methods of a specific type
 * @param type The payment method type
 * @returns Array of payment methods
 */
export function getPaymentMethodsByType(type: PaymentMethodType): PaymentMethod[] {
  return PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === type);
}

/**
 * Get list of all banks for use in select inputs
 * @returns Array of bank options
 */
export function getBankOptions(): {value: string, label: string}[] {
  return getPaymentMethodsByType('bank').map(bank => ({
    value: bank.id,
    label: bank.name
  }));
}

/**
 * Get list of all e-wallets for use in select inputs
 * @returns Array of e-wallet options
 */
export function getEWalletOptions(): {value: string, label: string}[] {
  return getPaymentMethodsByType('e-wallet').map(wallet => ({
    value: wallet.id,
    label: wallet.name
  }));
}

/**
 * Get list of all remittance services for use in select inputs
 * @returns Array of remittance options
 */
export function getRemittanceOptions(): {value: string, label: string}[] {
  return getPaymentMethodsByType('remittance').map(service => ({
    value: service.id,
    label: service.name
  }));
}

/**
 * Get all payment method options
 * @returns Array of all payment options
 */
export function getAllPaymentOptions(): {value: string, label: string, type: PaymentMethodType}[] {
  return PH_PAYMENT_METHODS_CONFIG.map(method => ({
    value: method.id,
    label: method.name,
    type: method.type
  }));
}