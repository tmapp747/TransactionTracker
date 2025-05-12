import { User } from "@shared/schema";
import axios from "axios";
import crypto from "crypto";

// Base URL for 747 Casino API
// Check if this is the actual endpoint provided in documentation
const CASINO_API_BASE_URL = "https://bridge.747lc.com";

// API endpoints
const API_ENDPOINTS = {
  TRANSFER: "/Default/Transfer",
  TRANSFER_STATUS: "/Default/TransferStatus",
  BALANCE: "/Default/Balance"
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
      `${CASINO_API_BASE_URL}${API_ENDPOINTS.TRANSFER}`, 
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
 * Check transfer status using the transaction reference (nonce)
 */
export const checkTransferStatus = async (
  transactionRef: string,
  role: string = "admin"
): Promise<{ 
  success: boolean;
  status?: string;
  errorMessage?: string;
}> => {
  try {
    // Get the appropriate token based on user role
    const authToken = getTokenByRole(role);
    
    if (!authToken) {
      return { 
        success: false, 
        errorMessage: "No API token available for this role" 
      };
    }
    
    // Make the API request to check status
    const response = await axios.get(
      `${CASINO_API_BASE_URL}${API_ENDPOINTS.TRANSFER_STATUS}`, 
      {
        params: {
          authToken,
          platform: 1,
          nonce: transactionRef
        },
        headers: {
          "Accept": "text/plain"
        }
      }
    );
    
    // Return the status
    return {
      success: true,
      status: response.data
    };
  } catch (error) {
    console.error("Error checking transfer status:", error);
    
    // Format the error message
    const errorMessage = error instanceof Error 
      ? error.message 
      : "Unknown error occurred while checking transfer status";
    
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
    // Check connection for each role
    const roles = ["country_manager", "regional_manager", "city_manager"];
    const results: Record<string, boolean> = {};
    
    for (const role of roles) {
      const token = getTokenByRole(role);
      
      if (!token) {
        console.log(`No token available for role: ${role}`);
        results[role] = false;
        continue;
      }
      
      try {
        // Try to call the balance API which should be a lightweight call
        const response = await axios.get(
          `${CASINO_API_BASE_URL}${API_ENDPOINTS.BALANCE}`, 
          {
            params: {
              authToken: token,
              platform: 1
            },
            headers: {
              "Accept": "text/plain"
            },
            timeout: 5000 // 5 second timeout
          }
        );
        
        // If we get any response, consider it a success
        results[role] = response.status === 200;
        console.log(`Connection test for ${role}: ${results[role] ? 'SUCCESS' : 'FAILED'}`);
      } catch (roleError) {
        console.error(`Connection test for ${role} failed:`, roleError);
        results[role] = false;
      }
    }
    
    // Return true if at least one role has a working connection
    const hasConnection = Object.values(results).some(result => result);
    
    if (hasConnection) {
      console.log("Casino API connection successful for at least one role");
    } else {
      console.log("Casino API connection failed for all roles");
    }
    
    return hasConnection;
  } catch (error) {
    console.error("Casino API connection check failed:", error);
    return false;
  }
};