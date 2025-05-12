import { executeTransfer, checkTransferStatus, checkCasinoApiConnection } from "../server/casino-api";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Configuration for API testing
// Note: This requires real 747 casino usernames for testing
const testConfig = {
  // Target casino username - this should be a real username in the 747 casino system
  casinoUsername: "platalyn@gmail.com", // Replace with actual username
  
  // Transaction amount to test with (positive values)
  depositAmount: 10,
  withdrawalAmount: 10, // Will be converted to negative in the test
  
  // Rebate percentage to apply in the test (0-100)
  rebatePercentage: 5.5, // 5.5% rebate for testing
  
  // Use real tokens with correct roles
  authRoles: {
    city_manager: { role: "city_manager" },
    regional_manager: { role: "regional_manager" },
    country_manager: { role: "country_manager" }
  }
};

// Test deposit operation with a specific role
async function testDeposit(role = 'city_manager') {
  console.log(`Testing deposit to casino with ${role} role...`);
  
  try {
    // Get the real casino username from config
    const { casinoUsername } = testConfig;
    
    // Create a minimal user object with just the role - that's all we need for the token
    const user = { role };
    
    const result = await executeTransfer({
      user,
      amount: testConfig.depositAmount,
      toAgent: true, // For deposit, we're sending to the account
      casinoUsername, 
      clientId: undefined, // Let the API use the user's client ID
      comment: "Test deposit from TMPay API",
      transactionId: Math.floor(Math.random() * 10000), // Random transaction ID for testing
      rebatePercentage: testConfig.rebatePercentage // Apply rebate percentage from config
    });
    
    console.log(`Deposit result for ${role}:`, result);
    
    // If successful, test the status check
    if (result.success && result.transactionRef) {
      console.log(`Testing status check for transfer reference: ${result.transactionRef}`);
      const statusResult = await checkTransferStatus(result.transactionRef, role);
      console.log(`Status check result:`, statusResult);
    }
    
    return result;
  } catch (error) {
    console.error(`Error during deposit test for ${role}:`, error);
    return { success: false, errorMessage: error instanceof Error ? error.message : String(error) };
  }
}

// Test withdrawal operation with a specific role
async function testWithdrawal(role = 'city_manager') {
  console.log(`Testing withdrawal from casino with ${role} role...`);
  
  try {
    // Get the real casino username from config
    const { casinoUsername } = testConfig;
    
    // Create a minimal user object with just the role - that's all we need for the token
    const user = { role };
    
    const result = await executeTransfer({
      user,
      amount: -testConfig.withdrawalAmount, // Negative for withdrawals
      toAgent: false, // Withdrawal is always from account
      casinoUsername,
      clientId: undefined, // Let the API use the user's client ID
      comment: "Test withdrawal from TMPay API",
      transactionId: Math.floor(Math.random() * 10000), // Random transaction ID for testing
      rebatePercentage: testConfig.rebatePercentage // Apply rebate percentage from config
    });
    
    console.log(`Withdrawal result for ${role}:`, result);
    
    // If successful, test the status check
    if (result.success && result.transactionRef) {
      console.log(`Testing status check for transfer reference: ${result.transactionRef}`);
      const statusResult = await checkTransferStatus(result.transactionRef, role);
      console.log(`Status check result:`, statusResult);
    }
    
    return result;
  } catch (error) {
    console.error(`Error during withdrawal test for ${role}:`, error);
    return { success: false, errorMessage: error instanceof Error ? error.message : String(error) };
  }
}

// Define the result type for our testing
interface TestResult {
  success: boolean;
  errorMessage?: string;
  transactionRef?: string;
}

// Test each role sequentially
async function testAllRoles() {
  const roles = ['city_manager', 'regional_manager', 'country_manager'];
  const results: Record<string, { deposit: TestResult; withdrawal: TestResult }> = {};
  
  for (const role of roles) {
    console.log(`\n===== Testing ${role} role =====`);
    results[role] = {
      deposit: await testDeposit(role) as TestResult,
      withdrawal: await testWithdrawal(role) as TestResult
    };
    console.log("------------------------");
  }
  
  return results;
}

// Check if the casino API is accessible
async function testConnection() {
  console.log("Testing casino API connection...");
  
  try {
    const isConnected = await checkCasinoApiConnection();
    console.log(`Casino API connection: ${isConnected ? 'SUCCESS' : 'FAILED'}`);
    return isConnected;
  } catch (error) {
    console.error("Error testing casino API connection:", error);
    return false;
  }
}

// Run tests sequentially
async function runTests() {
  console.log("Starting 747 Casino API tests...");
  console.log("Using environment variables:");
  console.log(`- CITY_MANAGER_TOKEN: ${process.env.CITY_MANAGER_TOKEN ? "Set" : "Not set"}`);
  console.log(`- REGIONAL_MANAGER_TOKEN: ${process.env.REGIONAL_MANAGER_TOKEN ? "Set" : "Not set"}`);
  console.log(`- COUNTRY_MANAGER_TOKEN: ${process.env.COUNTRY_MANAGER_TOKEN ? "Set" : "Not set"}`);
  
  console.log(`- Using casino username for tests: ${testConfig.casinoUsername}`);
  
  // Try connection check but don't block tests on it
  await testConnection();
  
  console.log("\nProceeding with transfer tests anyway...");
  
  // Option 1: Test just one role - safer approach for initial testing
  console.log("\nTesting deposit with city_manager role...");
  const depositResult = await testDeposit('city_manager');
  console.log("-----------------------");
  
  let withdrawalResult: TestResult | undefined;
  
  if (depositResult.success) {
    console.log("\nDeposit was successful, now testing withdrawal...");
    withdrawalResult = await testWithdrawal('city_manager');
    console.log("-----------------------");
    
    // Store the results for the summary, but don't return yet
    const results = {
      city_manager: {
        deposit: depositResult,
        withdrawal: withdrawalResult
      }
    };
  }
  
  // Option 2: Test all roles - only if explicitly enabled
  // const allResults = await testAllRoles();
  
  // Summary of results for the single role test
  console.log("\n===== TEST SUMMARY =====");
  if (depositResult) {
    console.log("City Manager:");
    console.log(`  Deposit: ${depositResult.success ? 'Success' : 'Failed - ' + depositResult.errorMessage}`);
    
    // Show rebate details for deposit if provided
    if (depositResult.rebatePercentage && depositResult.rebatePercentage > 0) {
      console.log(`    Original Amount: ${depositResult.originalAmount}`);
      console.log(`    Rebate Percentage: ${depositResult.rebatePercentage}%`);
      console.log(`    Rebate Amount: ${depositResult.rebateAmount}`);
      console.log(`    Adjusted Amount: ${depositResult.adjustedAmount}`);
    }
    
    // Only show withdrawal result if we actually ran the withdrawal test
    if (depositResult.success && typeof withdrawalResult !== 'undefined') {
      console.log(`  Withdrawal: ${withdrawalResult.success ? 'Success' : 'Failed - ' + withdrawalResult.errorMessage}`);
      
      // Show rebate details for withdrawal if provided
      if (withdrawalResult.rebatePercentage && withdrawalResult.rebatePercentage > 0) {
        console.log(`    Original Amount: ${withdrawalResult.originalAmount}`);
        console.log(`    Rebate Percentage: ${withdrawalResult.rebatePercentage}%`);
        console.log(`    Rebate Amount: ${withdrawalResult.rebateAmount}`);
        console.log(`    Adjusted Amount: ${withdrawalResult.adjustedAmount}`);
      }
    }
  }
  
  console.log("\nTests completed.");
}

// Execute the tests
runTests().catch(console.error);