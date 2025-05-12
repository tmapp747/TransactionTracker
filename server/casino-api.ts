import { User } from "@shared/schema";
import axios from "axios";
import crypto from "crypto";

// Base URL for 747 Casino API
const CASINO_API_BASE_URL = "https://bridge.747lc.com";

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
}

interface TransferResult {
  success: boolean;
  errorMessage?: string;
  responseCode?: number;
  transactionRef?: string;
}

/**
 * Executes a transfer to/from the casino platform
 * Returns 0 if successful
 */
export const executeTransfer = async (params: TransferParams): Promise<TransferResult> => {
  try {
    const { user, amount, toAgent, casinoUsername, clientId, comment, transactionId } = params;
    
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
    
    // Prepare the request payload
    const payload = {
      authToken,
      platform: 1, // Fixed value for 747 Casino
      amount,
      toAgent,
      currency: "php", // Fixed value for Philippine Peso
      nonce,
      clientId: clientId !== undefined ? Number(clientId) : 0,
      username: casinoUsername,
      comment: `${comment} (TMPay Transaction #${transactionId})`
    };
    
    // Make the API request
    const response = await axios.post(
      `${CASINO_API_BASE_URL}/Default/Transfer`, 
      payload, 
      {
        headers: {
          "Content-Type": "application/json",
          "Accept": "text/plain"
        }
      }
    );
    
    // Check response - a response code of 0 indicates success
    if (response.data === 0) {
      return {
        success: true,
        responseCode: response.data,
        transactionRef: nonce
      };
    } else {
      return {
        success: false,
        responseCode: response.data,
        errorMessage: `Transfer failed with code: ${response.data}`,
        transactionRef: nonce
      };
    }
  } catch (error) {
    console.error("Casino API transfer error:", error);
    
    // Format the error message
    const errorMessage = error instanceof Error 
      ? error.message 
      : "Unknown error occurred during casino transfer";
    
    return {
      success: false,
      errorMessage
    };
  }
};

/**
 * Check if the casino API is accessible and tokens are valid
 */
export const checkCasinoApiConnection = async (): Promise<boolean> => {
  try {
    // Use a minimal request to check if API is accessible
    // This is just a placeholder, replace with actual API health check if available
    const response = await axios.get(`${CASINO_API_BASE_URL}/health`, {
      headers: {
        "Accept": "text/plain"
      }
    });
    
    return response.status === 200;
  } catch (error) {
    console.error("Casino API connection check failed:", error);
    return false;
  }
};