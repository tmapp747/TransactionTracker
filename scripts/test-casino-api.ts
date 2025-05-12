import { executeTransfer } from "../server/casino-api";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Define a mock user with the role that matches your test token
const mockUser = {
  id: 1,
  username: "testuser",
  password: "password",
  fullname: "Test User",
  email: "test@example.com",
  contactNumber: "123-456-7890",
  teamName: "Test Team",
  role: "city_manager", // Change this to match your token role
  isApproved: true,
  approvedBy: 1,
  approvedAt: new Date(),
  createdAt: new Date()
};

// Test deposit operation
async function testDeposit() {
  console.log("Testing deposit to casino...");
  
  try {
    const result = await executeTransfer({
      user: mockUser,
      amount: 10, // Test with a small amount
      toAgent: true,
      casinoUsername: "testplayer@example.com", // Replace with a valid casino username
      clientId: 123, // Optional casino client ID
      comment: "Test deposit from TMPay",
      transactionId: 9999 // Test transaction ID
    });
    
    console.log("Deposit result:", result);
  } catch (error) {
    console.error("Error during deposit test:", error);
  }
}

// Test withdrawal operation
async function testWithdrawal() {
  console.log("Testing withdrawal from casino...");
  
  try {
    const result = await executeTransfer({
      user: mockUser,
      amount: -10, // Negative for withdrawals
      toAgent: false, // Withdrawal is always from account
      casinoUsername: "testplayer@example.com", // Replace with a valid casino username
      clientId: 123, // Optional casino client ID
      comment: "Test withdrawal from TMPay",
      transactionId: 9998 // Test transaction ID
    });
    
    console.log("Withdrawal result:", result);
  } catch (error) {
    console.error("Error during withdrawal test:", error);
  }
}

// Run tests sequentially
async function runTests() {
  console.log("Starting 747 Casino API tests...");
  console.log("Using environment variables:");
  console.log(`- CITY_MANAGER_TOKEN: ${process.env.CITY_MANAGER_TOKEN ? "Set" : "Not set"}`);
  console.log(`- REGIONAL_MANAGER_TOKEN: ${process.env.REGIONAL_MANAGER_TOKEN ? "Set" : "Not set"}`);
  console.log(`- COUNTRY_MANAGER_TOKEN: ${process.env.COUNTRY_MANAGER_TOKEN ? "Set" : "Not set"}`);
  
  await testDeposit();
  console.log("-----------------------");
  await testWithdrawal();
  
  console.log("Tests completed.");
}

// Execute the tests
runTests().catch(console.error);