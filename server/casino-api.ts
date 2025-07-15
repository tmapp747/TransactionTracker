import { User } from "@shared/schema";
import axios from "axios";
import crypto from "crypto";

// Base URL for 747 Casino API
// Check if this is the actual endpoint provided in documentation
const CASINO_API_BASE_URL = "https://bridge.747lc.com";

// API endpoints - only use the ones that actually exist
// Note: TransferStatus endpoint doesn't seem to exist (returns 404)
const API_ENDPOINTS = {
  TRANSFER: "/Default/Transfer"
};

// Different tokens for different management levels
// These will be retrieved from environment variables
const getTokenByRole = (role: string): string => {
  switch (role) {
    case "country_manager":
      return process.env.COUNTRY_MANAGER_TOKEN || "";
    case "regional_manager":
      return process.env.REGIONAL_MANAGER_TOKEN || "";
    case "city_manager":
      return process.env.CITY_MANAGER_TOKEN || "";
    default:
      // Default token for other roles (likely owner or super admin)
      return process.env.CASINO_API_TOKEN || "";
  }
};

// Generate a unique nonce for API requests
const generateNonce = (): string => {
  return crypto.randomBytes(16).toString("hex");
};

interface TransferParams {
  // User who initiates the transfer
  user: User;
  // The amount to transfer in PHP
  amount: number;
  // If true, transfer to agent, if false, transfer to player
  toAgent: boolean;
  // The username of the account in the casino system
  casinoUsername: string;
  // Optional client ID in the casino system (can be string or number)
  clientId?: number | string;
  // Additional information about the transfer
  comment: string;
  // The TMPay transaction ID for reference
  transactionId: number;
  // Rebate percentage for the agent (0-100)
  rebatePercentage?: number;
}

interface TransferResult {
  success: boolean;
  errorMessage?: string;
  responseCode?: number | string;
  responseMessage?: string;
  transactionRef?: string;
  // For reporting rebate calculations
  originalAmount?: number;
  adjustedAmount?: number;
  rebatePercentage?: number;
  rebateAmount?: number;
}

/**
 * Executes a transfer to/from the casino platform
 * Returns 0 if successful
 */
export const executeTransfer = async (params: TransferParams): Promise<TransferResult> => {
  try {
    const { 
      user, 
      amount, 
      toAgent, 
      casinoUsername, 
      clientId, 
      comment, 
      transactionId,
      rebatePercentage = 0 // Default to 0 if not provided
    } = params;
    
    // Get the appropriate token based on user role
    const authToken = getTokenByRole(user.role);
    
    if (!authToken) {
      return { 
        success: false, 
        errorMessage: "No API token available for this user role" 
      };
    }
    
    // Generate a unique nonce for this transaction
    const nonce = generateNonce();
    
    // Calculate the adjusted amount with rebate
    let adjustedAmount = amount;
    
    // Apply rebate if provided
    if (rebatePercentage > 0) {
      const rebateFactor = rebatePercentage / 100;
      
      if (amount > 0) {
        // Deposit: Add rebate on top of requested amount
        // e.g., 100 deposit with 5% rebate becomes 105
        adjustedAmount = amount * (1 + rebateFactor);
      } else if (amount < 0) {
        // Withdrawal: For withdrawals, the rebate is a deduction to the upline agent
        // The casino API amount remains the same (negative amount)
        // The rebate amount will be tracked separately for TMPay's internal accounting
        adjustedAmount = amount; // Keep the original amount for the API call
      }
      
      console.log(`Applied ${rebatePercentage}% rebate: Original amount: ${amount}, Adjusted for API: ${adjustedAmount}`);
      
      // Calculate rebate amount for tracking (absolute value)
      const rebateAmount = Math.abs(amount * rebateFactor);
      console.log(`Rebate amount: ${rebateAmount} PHP`);
    }
    
    // Prepare the request payload
    const payload = {
      authToken,
      platform: 1, // Fixed value for 747 Casino
      amount: adjustedAmount, // Use the rebate-adjusted amount
      toAgent,
      currency: "php", // Fixed value for Philippine Peso
      nonce,
      clientId: clientId !== undefined ? Number(clientId) : 0,
      username: casinoUsername,
      comment: `${comment} (TMPay Transaction #${transactionId}${rebatePercentage > 0 ? `, Rebate: ${rebatePercentage}%` : ''})`
    };
    
    // Make the API request
    const response = await axios.post(
      `${CASINO_API_BASE_URL}${API_ENDPOINTS.TRANSFER}`, 
      payload, 
      {
        headers: {
          "Content-Type": "application/json",
          "Accept": "text/plain"
        }
      }
    );
    
    // Log the full response data for debugging
    console.log("Transfer API response:", JSON.stringify(response.data, null, 2));
    
    // Check response - a response with status 0 indicates success
    // The response format appears to be { status: number, message: string }
    if (response.data && response.data.status === 0) {
      // Calculate rebate amount if applicable
      let rebateAmount = 0;
      if (rebatePercentage > 0) {
        rebateAmount = Math.abs(amount * (rebatePercentage / 100));
      }
      
      return {
        success: true,
        responseCode: response.data.status,
        responseMessage: response.data.message,
        transactionRef: nonce,
        // Include rebate information
        originalAmount: amount,
        adjustedAmount: adjustedAmount,
        rebatePercentage: rebatePercentage,
        rebateAmount: rebateAmount
      };
    } else {
      const errorCode = response.data && response.data.status !== undefined 
        ? response.data.status 
        : 'unknown';
      const errorMessage = response.data && response.data.message 
        ? response.data.message 
        : 'Unknown error';
      
      // Special handling for common error cases
      let friendlyMessage = `Transfer failed: ${errorMessage}`;
      
      // Handle platform mismatch errors for withdrawals
      if (errorMessage.includes("platform = 2") && amount < 0) {
        friendlyMessage = `Withdrawal failed: The username ${casinoUsername} may be on a different platform (platform = 2). Please verify this account is properly linked to an agent.`;
      }
      
      return {
        success: false,
        responseCode: errorCode,
        errorMessage: friendlyMessage,
        transactionRef: nonce,
        // Include rebate information even on error for tracking
        originalAmount: amount,
        adjustedAmount: adjustedAmount,
        rebatePercentage: rebatePercentage,
        rebateAmount: rebatePercentage > 0 ? Math.abs(amount * (rebatePercentage / 100)) : 0
      };
    }
  } catch (error) {
    console.error("Casino API transfer error:", error);
    
    // Format the error message with more specific handling
    let errorMessage = "Unknown error occurred during casino transfer";
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
        errorMessage = "Casino API server is unreachable. Please check your connection.";
      } else if (error.message.includes('timeout')) {
        errorMessage = "Casino API request timed out. Please try again.";
      } else if (error.message.includes('unauthorized') || error.message.includes('401')) {
        errorMessage = "Casino API authentication failed. Please check API credentials.";
      } else if (error.message.includes('forbidden') || error.message.includes('403')) {
        errorMessage = "Casino API access denied. Insufficient permissions.";
      } else if (error.message.includes('400')) {
        errorMessage = "Invalid casino API request. Please check transaction details.";
      } else {
        errorMessage = error.message;
      }
    }
    
    return {
      success: false,
      errorMessage
    };
  }
};

/**
 * Check transfer status using the transaction reference (nonce)
 * 
 * NOTE: The Casino API does not appear to have a transfer status endpoint.
 * We're keeping this function for compatibility but it will always return
 * that the status check is not supported.
 */
export const checkTransferStatus = async (
  transactionRef: string,
  role: string = "admin"
): Promise<{ 
  success: boolean;
  status?: string;
  errorMessage?: string;
}> => {
  console.log(`Transfer status check requested for transaction: ${transactionRef}`);
  console.log("NOTE: The 747 Casino API does not support transfer status checks.");
  
  // Since the status endpoint doesn't exist, we always return a predefined message
  return {
    success: false,
    errorMessage: "Transfer status check is not supported by the 747 Casino API",
    status: "UNKNOWN"
  };
  
  // Original implementation removed because API endpoint doesn't exist
};

/**
 * Check if the casino API is accessible and tokens are valid
 * Since there's no balance endpoint, we just check if tokens are available
 */
export const checkCasinoApiConnection = async (): Promise<boolean> => {
  try {
    // Check for available tokens
    const roles = ["country_manager", "regional_manager", "city_manager"];
    const results: Record<string, boolean> = {};
    
    for (const role of roles) {
      const token = getTokenByRole(role);
      
      if (!token) {
        console.log(`No token available for role: ${role}`);
        results[role] = false;
      } else {
        console.log(`Token available for role: ${role}`);
        results[role] = true;
      }
    }
    
    // Return true if at least one role has a token
    const hasConnection = Object.values(results).some(result => result);
    
    if (hasConnection) {
      console.log("Casino API tokens available for at least one role");
    } else {
      console.log("No Casino API tokens available for any role");
    }
    
    return hasConnection;
  } catch (error) {
    console.error("Casino API token check failed:", error);
    return false;
  }
};