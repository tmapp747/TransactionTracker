import { db } from "../server/db";
import { users, transactions, userBalances, rebates, rebatesSummary, notifications, hierarchyInfo, hierarchyRelationships, rebateTransactions } from "../shared/schema";
import { eq, not, or, and, inArray } from "drizzle-orm";

/**
 * This script cleans up demo accounts from the database
 * and leaves only the owner and loader accounts 
 * for production readiness
 */
async function cleanupDemoAccounts() {
  console.log("Starting demo account cleanup...");
  
  try {
    // Find owner and loader accounts - we will keep these
    const adminUsers = await db.select().from(users).where(
      or(
        eq(users.role, "owner"),
        eq(users.role, "super_admin"),
        eq(users.role, "loader"),
        eq(users.role, "admin")
      )
    );
    
    const adminIds = adminUsers.map(user => user.id);
    console.log(`Found ${adminUsers.length} admin accounts to preserve: ${adminUsers.map(u => u.username).join(", ")}`);
    
    // Find all non-admin users - we will remove these
    const nonAdminUsers = await db.select().from(users).where(
      and(
        not(inArray(users.id, adminIds)),
        not(inArray(users.role, ["owner", "super_admin", "loader", "admin"]))
      )
    );
    
    const nonAdminIds = nonAdminUsers.map(user => user.id);
    console.log(`Found ${nonAdminUsers.length} demo accounts to remove`);
    
    if (nonAdminIds.length === 0) {
      console.log("No demo accounts to remove. Database is already clean.");
      return;
    }
    
    console.log("Removing associated data for demo accounts...");
    
    // Remove rebate transactions
    const deletedRebateTransactions = await db.delete(rebateTransactions).where(
      or(
        inArray(rebateTransactions.fromUserId, nonAdminIds),
        inArray(rebateTransactions.toUserId, nonAdminIds)
      )
    );
    console.log(`Deleted associated rebate transactions`);
    
    // Remove hierarchy relationships
    const deletedHierarchyRelationships = await db.delete(hierarchyRelationships).where(
      or(
        inArray(hierarchyRelationships.userId, nonAdminIds),
        inArray(hierarchyRelationships.uplineUserId, nonAdminIds)
      )
    );
    console.log(`Deleted associated hierarchy relationships`);
    
    // Remove hierarchy info
    const deletedHierarchyInfo = await db.delete(hierarchyInfo).where(
      inArray(hierarchyInfo.userId, nonAdminIds)
    );
    console.log(`Deleted associated hierarchy info`);
    
    // Remove notifications
    const deletedNotifications = await db.delete(notifications).where(
      inArray(notifications.userId, nonAdminIds)
    );
    console.log(`Deleted associated notifications`);
    
    // Remove rebates summary
    const deletedRebatesSummary = await db.delete(rebatesSummary).where(
      inArray(rebatesSummary.userId, nonAdminIds)
    );
    console.log(`Deleted associated rebates summary`);
    
    // Remove rebates
    const deletedRebates = await db.delete(rebates).where(
      inArray(rebates.userId, nonAdminIds)
    );
    console.log(`Deleted associated rebates`);
    
    // Remove user balances
    const deletedUserBalances = await db.delete(userBalances).where(
      inArray(userBalances.userId, nonAdminIds)
    );
    console.log(`Deleted associated user balances`);
    
    // Remove transactions
    const deletedTransactions = await db.delete(transactions).where(
      inArray(transactions.userId, nonAdminIds)
    );
    console.log(`Deleted associated transactions`);
    
    // Finally remove the non-admin users
    const deletedUsers = await db.delete(users).where(
      inArray(users.id, nonAdminIds)
    );
    console.log(`Successfully removed ${nonAdminIds.length} demo accounts`);
    
    console.log("Database cleanup complete. Only admin accounts remain.");
    
  } catch (error) {
    console.error("Error during demo account cleanup:", error);
  }
}

// Run the script
cleanupDemoAccounts().then(() => {
  console.log("Cleanup script complete.");
  process.exit(0);
}).catch(err => {
  console.error("Script failed:", err);
  process.exit(1);
});