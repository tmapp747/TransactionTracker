/**
 * Utility functions for data validation and type safety
 */

/**
 * Safely parse a numeric value from string or number
 * Returns 0 if the value is invalid
 */
export function safeParseNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) {
    return 0;
  }
  
  const parsed = typeof value === 'string' ? parseFloat(value) : Number(value);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Safely parse a numeric value with validation
 * Throws an error if the value is invalid and required
 */
export function parseRequiredNumber(value: string | number | null | undefined, fieldName: string): number {
  if (value === null || value === undefined) {
    throw new Error(`${fieldName} is required`);
  }
  
  const parsed = typeof value === 'string' ? parseFloat(value) : Number(value);
  
  if (isNaN(parsed)) {
    throw new Error(`${fieldName} must be a valid number`);
  }
  
  return parsed;
}

/**
 * Validate that a number is positive
 */
export function validatePositiveNumber(value: number, fieldName: string): void {
  if (value < 0) {
    throw new Error(`${fieldName} must be positive`);
  }
}

/**
 * Validate that a number is within a valid range
 */
export function validateNumberRange(value: number, min: number, max: number, fieldName: string): void {
  if (value < min || value > max) {
    throw new Error(`${fieldName} must be between ${min} and ${max}`);
  }
}

/**
 * Format currency for display (Philippine Peso)
 */
export function formatCurrency(amount: string | number): string {
  const numAmount = safeParseNumber(amount);
  return `₱${numAmount.toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format (basic)
 */
export function validatePhoneNumber(phone: string): boolean {
  // Basic validation for Philippine phone numbers
  const phoneRegex = /^(\+63|0)?[0-9]{10}$/;
  return phoneRegex.test(phone.replace(/\s|-/g, ''));
}

/**
 * Sanitize string input to prevent basic injection attacks
 */
export function sanitizeString(input: string): string {
  return input.trim().replace(/[<>\"']/g, '');
}

/**
 * Validate that a string is not empty after trimming
 */
export function validateRequiredString(value: string | null | undefined, fieldName: string): string {
  if (!value || value.trim().length === 0) {
    throw new Error(`${fieldName} is required`);
  }
  return value.trim();
}