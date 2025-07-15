import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { handleReceiptUpload, serveUploads } from "./upload-handler";
import { z } from "zod";
import { 
  insertTransactionSchema,
  insertBankAccountSchema,
  insertRebateSchema,
  insertNotificationSchema,
  insertAdminShiftSchema,
  insertExpenseSchema,
  insertCommissionSchema,
  insertHierarchyInfoSchema
} from "@shared/schema";
import { safeParseNumber, parseRequiredNumber, validatePositiveNumber } from "@shared/validation-utils";

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication routes
  setupAuth(app);
  
  // Dashboard metrics API endpoint
  app.get("/api/dashboard-metrics", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.user.id;
      const role = req.user.role;
      
      // Base metrics for all dashboards
      const allTransactions = await storage.getAllTransactions();
      
      // Filter transactions for the current user based on role
      let userTransactions = allTransactions;
      
      if (role !== "admin" && role !== "super_admin" && role !== "loader") {
        if (role === "player") {
          // Players only see their own transactions
          userTransactions = await storage.getUserTransactions(userId);
        } else {
          // Agents and managers see transactions from their downlines
          const downlines = await storage.getUserDownlines(userId);
          const downlineIds = downlines.map(d => d.userId);
          userTransactions = allTransactions.filter(t => 
            t.userId === userId || downlineIds.includes(t.userId)
          );
        }
      }
      
      // Calculate basic metrics
      const deposits = userTransactions.filter(t => t.type === "deposit");
      const withdrawals = userTransactions.filter(t => t.type === "withdrawal");
      
      const totalDeposits = deposits.reduce(
        (sum, t) => {
          const amount = typeof t.amount === 'string' ? parseFloat(t.amount) : Number(t.amount);
          return sum + (isNaN(amount) ? 0 : amount);
        }, 
        0
      );
      
      const totalWithdrawals = withdrawals.reduce(
        (sum, t) => {
          const amount = typeof t.amount === 'string' ? parseFloat(t.amount) : Number(t.amount);
          return sum + (isNaN(amount) ? 0 : amount);
        }, 
        0
      );
      
      const pendingTransactions = userTransactions.filter(t => t.status === "pending").length;
      
      // Get all users for admin dashboards
      const allUsers = await storage.getAllUsers();
      const totalUsers = allUsers.length;
      
      // Get hierarchy data
      const downlines = await storage.getUserDownlines(userId);
      const uplines = await storage.getUserUplines(userId);
      
      // Get rebate data
      const rebateTransactions = await storage.getUserRebateTransactionsReceived(userId);
      const totalRebatesReceived = rebateTransactions.reduce(
        (sum, t) => {
          const amount = typeof t.amount === 'string' ? parseFloat(t.amount) : Number(t.amount);
          return sum + (isNaN(amount) ? 0 : amount);
        }, 
        0
      );
      
      // Basic metrics for all dashboards
      const metrics = {
        totalDeposits,
        totalWithdrawals,
        pendingTransactions,
        totalTransactions: userTransactions.length,
        totalUsers,
        totalAgents: allUsers.filter(u => u.role === "agent").length,
        totalPlayers: allUsers.filter(u => u.role === "player").length,
        totalRebatesReceived,
        downlinesCount: downlines.length,
        uplinesCount: uplines.length
      };
      
      // Role-specific metrics
      let roleMetrics = {};
      
      switch(role) {
        case "city_manager":
          // Get area managers under this city manager
          const areaManagers = allUsers.filter(u => 
            u.role === "area_manager" && 
            downlines.some(d => d.userId === u.id)
          );
          
          roleMetrics = {
            areaManagersCount: areaManagers.length,
            areasPerformance: await getAreasPerformance(userId, areaManagers, userTransactions),
          };
          break;
          
        case "area_manager":
          // Get agents under this area manager
          const agents = allUsers.filter(u => 
            u.role === "agent" && 
            downlines.some(d => d.userId === u.id)
          );
          
          roleMetrics = {
            agentsCount: agents.length,
            agentsPerformance: await getAgentsPerformance(userId, agents, userTransactions),
          };
          break;
          
        case "agent":
          // Get players under this agent
          const players = allUsers.filter(u => 
            u.role === "player" && 
            downlines.some(d => d.userId === u.id)
          );
          
          roleMetrics = {
            playersCount: players.length,
            playersPerformance: await getPlayersPerformance(userId, players, userTransactions),
          };
          break;
          
        // Add other roles as needed
      }
      
      res.json({
        ...metrics,
        ...roleMetrics
      });
    } catch (error) {
      console.error("Error fetching dashboard metrics:", error);
      
      if (error instanceof Error) {
        if (error.message.includes('connection')) {
          return res.status(503).json({ message: "Database connection error. Please try again." });
        }
        if (error.message.includes('timeout')) {
          return res.status(504).json({ message: "Database query timed out. Please try again." });
        }
      }
      
      res.status(500).json({ 
        message: "Failed to fetch dashboard metrics", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // Helper function to get area performance metrics
  async function getAreasPerformance(managerId: number, areaManagers: any[], transactions: any[]) {
    const areas: Record<string, any> = {};
    
    // Group area managers by their team/area name
    for (const manager of areaManagers) {
      const areaName = manager.teamName || "Unnamed Area";
      
      if (!areas[areaName]) {
        areas[areaName] = {
          name: areaName,
          transactions: 0,
          revenue: 0,
          agents: 0,
          growth: 0 // This would need historical data to calculate accurately
        };
      }
      
      // Get all agents under this area manager
      const downlines = await storage.getUserDownlines(manager.id);
      const agentIds = downlines
        .filter(d => d.relationshipLevel === 1) // Direct downlines only
        .map(d => d.userId);
      
      // Count agents
      const agents = await Promise.all(agentIds.map(id => storage.getUser(id)));
      const agentCount = agents.filter(a => a && a.role === "agent").length;
      
      // Get transactions for this area
      const areaTransactions = transactions.filter(t => 
        t.userId === manager.id || agentIds.includes(t.userId)
      );
      
      // Update area metrics
      areas[areaName].transactions += areaTransactions.length;
      areas[areaName].revenue += areaTransactions.reduce(
        (sum, t) => sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount), 
        0
      );
      areas[areaName].agents += agentCount;
    }
    
    return Object.values(areas);
  }
  
  // Helper function to get agent performance metrics
  async function getAgentsPerformance(managerId: number, agents: any[], transactions: any[]) {
    return Promise.all(agents.map(async (agent) => {
      // Get agent's transactions
      const agentTransactions = transactions.filter(t => t.userId === agent.id);
      
      // Get agent's players
      const downlines = await storage.getUserDownlines(agent.id);
      const playerIds = downlines
        .filter(d => d.relationshipLevel === 1) // Direct downlines only
        .map(d => d.userId);
      
      // Count players
      const players = await Promise.all(playerIds.map(id => storage.getUser(id)));
      const playerCount = players.filter(p => p && p.role === "player").length;
      
      // Calculate agent's performance
      const totalTransactionAmount = agentTransactions.reduce(
        (sum, t) => sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount), 
        0
      );
      
      return {
        id: agent.id,
        name: agent.fullname,
        username: agent.username,
        contactNumber: agent.contactNumber,
        email: agent.email,
        transactionVolume: totalTransactionAmount,
        transactionCount: agentTransactions.length,
        playerCount
      };
    }));
  }
  
  // Helper function to get player performance metrics
  async function getPlayersPerformance(agentId: number, players: any[], transactions: any[]) {
    return Promise.all(players.map(async (player) => {
      // Get player's transactions
      const playerTransactions = transactions.filter(t => t.userId === player.id);
      
      // Calculate player's metrics
      const totalDeposits = playerTransactions
        .filter(t => t.type === "deposit")
        .reduce(
          (sum, t) => sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount), 
          0
        );
        
      const totalWithdrawals = playerTransactions
        .filter(t => t.type === "withdrawal")
        .reduce(
          (sum, t) => sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount), 
          0
        );
      
      return {
        id: player.id,
        name: player.fullname,
        username: player.username,
        email: player.email,
        totalDeposits,
        totalWithdrawals,
        transactionCount: playerTransactions.length,
        lastTransactionDate: playerTransactions.length > 0 
          ? Math.max(...playerTransactions.map(t => new Date(t.requestedAt).getTime()))
          : null
      };
    }));
  }
  
  // Hierarchy verification route - used during registration
  // Temporarily commented out pending integration with casino API
  /*
  app.post("/api/verify-hierarchy", async (req, res) => {
    try {
      const { hierarchyData, username, isAgent } = req.body;
      
      // Calculate hierarchy level
      const hierarchyLevel = hierarchyData.hierarchy.hierarchy.length;
      
      // Determine hierarchy position based on level and manager
      let hierarchyPosition = "player";
      if (isAgent) {
        if (hierarchyData.manager.role === "country_manager") {
          hierarchyPosition = "regional_manager";
        } else if (hierarchyData.manager.role === "regional_manager") {
          hierarchyPosition = "city_manager";
        } else if (hierarchyData.manager.role === "city_manager") {
          const directChild = hierarchyData.hierarchy.hierarchy.find(
            (node: any) => node.username === hierarchyData.manager.username
          )?.clientId === hierarchyData.hierarchy.user.parentClientId;
          
          hierarchyPosition = directChild ? "area_manager" : "agent";
        }
      }
      
      // Return enriched hierarchy verification results
      res.json({
        verified: true,
        hierarchy: hierarchyData.hierarchy,
        manager: hierarchyData.manager,
        possibleRoles: hierarchyData.inferredRoles,
        hierarchyPath: "Path representation will be added",
        hierarchyLevel: hierarchyLevel,
        hierarchyPosition: hierarchyPosition,
        isDuplicate: hierarchyData.isDuplicate
      });
    } catch (error) {
      console.error("Error in hierarchy verification endpoint:", error);
      res.status(500).json({ 
        message: "Failed to verify hierarchy", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
  */

  // User routes
  app.get("/api/users", async (req, res) => {
    if (!req.isAuthenticated() || (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin")) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    // Allow filtering by approval status
    const approvalStatus = req.query.approved as string | undefined;
    let users = await storage.getAllUsers();
    
    if (approvalStatus === 'pending') {
      users = users.filter(user => !user.isApproved);
    } else if (approvalStatus === 'approved') {
      users = users.filter(user => user.isApproved);
    }
    
    res.json(users);
  });
  
  // User approval route
  app.patch("/api/users/:id/approve", async (req, res) => {
    // Only admin, loader, or super_admin can approve users
    if (!req.isAuthenticated() || (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin")) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Skip if user is already approved
      if (user.isApproved) {
        return res.status(400).json({ message: "User is already approved" });
      }
      
      // Update the user approval status
      const approvedUser = await storage.updateUser(userId, {
        isApproved: true,
        approvedBy: req.user.id,
        approvedAt: new Date()
      });
      
      // Notify the user that their account has been approved
      await storage.createNotification({
        userId: userId,
        message: `Your account has been approved by ${req.user.fullname}. You can now make transactions.`
      });
      
      res.json(approvedUser);
    } catch (error) {
      console.error("Error approving user:", error);
      
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: "User not found" });
        }
        if (error.message.includes('constraint')) {
          return res.status(400).json({ message: "Database constraint violation" });
        }
      }
      
      res.status(500).json({ 
        message: "Failed to approve user",
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // User rejection route (for denying approval)
  app.patch("/api/users/:id/reject", async (req, res) => {
    // Only admin, loader, or super_admin can reject users
    if (!req.isAuthenticated() || (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin")) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = parseInt(req.params.id);
      const reason = req.body.reason || "No reason provided";
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Notify the user that their account has been rejected
      await storage.createNotification({
        userId: userId,
        message: `Your account approval has been denied by ${req.user.fullname}. Reason: ${reason}`
      });
      
      res.json({ message: "User has been notified of rejection" });
    } catch (error) {
      console.error("Error rejecting user:", error);
      res.status(500).json({ message: "Failed to reject user" });
    }
  });

  // Transaction routes with file upload support
  app.post("/api/transactions", handleReceiptUpload, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // Handle both JSON and FormData submissions
      let transactionData;
      
      if (req.file || Object.keys(req.body).length > 0) {
        // FormData submission (with or without file)
        transactionData = {
          type: req.body.type,
          amount: req.body.amount,
          paymentMethod: req.body.paymentMethod,
          bankAccountId: req.body.bankAccountId ? parseInt(req.body.bankAccountId) : undefined,
          notes: req.body.notes || undefined,
        };
      } else {
        // JSON submission
        transactionData = req.body;
      }
      
      // Validate the transaction data
      transactionData = insertTransactionSchema.parse(transactionData);
      
      // Set user ID from authenticated user if not an admin
      if (req.user.role !== "admin" && req.user.role !== "loader") {
        transactionData.userId = req.user.id;
        
        // Check if user is approved before allowing transactions
        if (!req.user.isApproved) {
          return res.status(403).json({ 
            message: "Your account is pending approval. You can update your profile and banking information, but transactions are not allowed until your account is approved by an administrator."
          });
        }
        
        // For withdrawals, check if uplines have enough balance for rebate deductions
        if (transactionData.type === "withdrawal") {
          const amount = typeof transactionData.amount === 'string' 
            ? parseFloat(transactionData.amount) 
            : transactionData.amount;
          
          // Get rebate impact on uplines
          const rebateImpacts = await storage.getUplineRebateImpact(
            transactionData.userId, 
            amount, 
            "withdrawal"
          );
          
          // Check if any upline doesn't have enough balance
          const insufficientBalanceUplines = rebateImpacts.filter(impact => !impact.hasEnoughBalance);
          
          if (insufficientBalanceUplines.length > 0) {
            // Get usernames of uplines with insufficient balance
            const uplineUsernames = await Promise.all(
              insufficientBalanceUplines.map(async (impact) => {
                const upline = await storage.getUser(impact.uplineUserId);
                return upline?.username || `Unknown (ID: ${impact.uplineUserId})`;
              })
            );
            
            return res.status(400).json({
              message: "Transaction cannot be processed. One or more of your uplines doesn't have enough chips to cover the rebate. Please try a smaller amount or try again later.",
              error: "insufficient_upline_balance",
              affectedUplines: uplineUsernames
            });
          }
        }
      }
      
      // Add receipt image URL if file was uploaded
      if (req.file) {
        transactionData.receiptImageUrl = `/uploads/${req.file.filename}`;
      }
      
      const transaction = await storage.createTransaction(transactionData);
      
      // Update pending amounts in user balance when transaction is created
      const amount = typeof transactionData.amount === 'string' 
        ? parseFloat(transactionData.amount) 
        : transactionData.amount;
      
      let balance = await storage.getUserBalance(transactionData.userId);
      
      // Create balance record if it doesn't exist
      if (!balance) {
        balance = await storage.createUserBalance({
          userId: transactionData.userId,
          currentBalance: "0",
          pendingDeposits: "0",
          pendingWithdrawals: "0",
          totalDeposited: "0",
          totalWithdrawn: "0"
        });
      }
      
      // Update pending amounts based on transaction type
      if (transaction.type === "deposit") {
        const currentPending = parseFloat(balance.pendingDeposits.toString()) + amount;
        await storage.updateUserBalance(transactionData.userId, {
          pendingDeposits: currentPending.toString()
        });
      } else if (transaction.type === "withdrawal") {
        const currentPending = parseFloat(balance.pendingWithdrawals.toString()) + amount;
        await storage.updateUserBalance(transactionData.userId, {
          pendingWithdrawals: currentPending.toString()
        });
      }
      
      // Notify admin about new transaction
      if (req.user.role !== "admin") {
        const admins = (await storage.getAllUsers()).filter(user => user.role === "admin");
        
        for (const admin of admins) {
          await storage.createNotification({
            userId: admin.id,
            message: `New ${transaction.type} request from ${req.user.fullname}`
          });
        }
      }
      
      res.status(201).json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      
      // Check for specific error types
      if (error instanceof Error) {
        if (error.message.includes('foreign key constraint')) {
          return res.status(400).json({ 
            message: "Invalid user or bank account reference",
            error: "Referenced user or bank account does not exist"
          });
        }
        if (error.message.includes('validation')) {
          return res.status(400).json({ 
            message: "Transaction validation failed",
            error: error.message
          });
        }
      }
      
      res.status(500).json({ 
        message: "Failed to create transaction", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.get("/api/transactions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const status = req.query.status as string | undefined;
    const userId = req.query.userId as string | undefined;
    
    let transactions = [];
    
    if (req.user.role === "admin") {
      if (status) {
        transactions = await storage.getTransactionsByStatus(status);
      } else if (userId) {
        transactions = await storage.getUserTransactions(parseInt(userId));
      } else {
        transactions = await storage.getAllTransactions();
      }
    } else {
      // Non-admin users can only see their own transactions
      transactions = await storage.getUserTransactions(req.user.id);
      
      if (status) {
        transactions = transactions.filter(t => t.status === status);
      }
    }
    
    res.json(transactions);
  });

  app.get("/api/transactions/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const transaction = await storage.getTransaction(id);
    
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    
    // Non-admin users can only view their own transactions
    if (req.user.role !== "admin" && transaction.userId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    res.json(transaction);
  });

  app.patch("/api/transactions/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const transaction = await storage.getTransaction(id);
    
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    
    try {
      const updateSchema = z.object({
        status: z.string().optional(),
        adminNotes: z.string().optional(),
        processedAt: z.date().optional(),
        adminId: z.number().optional()
      });
      
      const updateData = updateSchema.parse(req.body);
      
      // Create variable for data with adminId
      let fullUpdateData: any = {
        ...updateData,
        adminId: req.user.id
      };
      
      // If status is changing, set processedAt timestamp
      if (updateData.status && updateData.status !== transaction.status) {
        updateData.processedAt = new Date();
        fullUpdateData.processedAt = new Date();
        
        // Notify user about transaction status change
        await storage.createNotification({
          userId: transaction.userId,
          message: `Your ${transaction.type} request has been ${updateData.status}`
        });
        
        // Process rebates when transactions are approved
        if (updateData.status === "approved") {
          const user = await storage.getUser(transaction.userId);
          if (!user) {
            console.warn(`User not found for transaction ${transaction.id}`);
          } else {
          
          const amount = typeof transaction.amount === "string" 
            ? parseFloat(transaction.amount) 
            : transaction.amount;
          
          // Get hierarchyInfo to retrieve casino username
          const userHierarchyInfo = await storage.getUserHierarchyInfo(user.id);
          // Get casino username from the managerUsername field
          const casinoUsername = userHierarchyInfo?.managerUsername;
          
          if (transaction.type === "deposit") {
            // ===== DEPOSIT PROCESSING =====
            
            // 1. Update the user's balance
            await storage.incrementUserBalance(user.id, amount);
            
            // 2. Process rebates to uplines
            const rebateImpacts = await storage.getUplineRebateImpact(
              user.id,
              amount,
              "deposit"
            );
            
            // 3. Create rebate transaction records and update upline balances
            for (const impact of rebateImpacts) {
              if (impact.rebateAmount <= 0) continue;
              
              // Get upline user for rebate transaction details
              const uplineUser = await storage.getUser(impact.uplineUserId);
              if (!uplineUser) continue;
              
              // Create rebate transaction record
              await storage.createRebateTransaction({
                fromUserId: user.id,
                toUserId: impact.uplineUserId,
                amount: impact.rebateAmount.toString(),
                percentage: (impact.rebateAmount / amount) * 100,
                calculatedFrom: amount.toString(),
                status: "completed",
                notes: `Deposit rebate from ${user.username} transaction #${transaction.id}`
              });
              
              // Update upline user's balance with the rebate amount
              await storage.incrementUserBalance(impact.uplineUserId, impact.rebateAmount);
              
              // Notify the upline about rebate
              await storage.createNotification({
                userId: impact.uplineUserId,
                message: `You received a ₱${impact.rebateAmount.toFixed(2)} rebate from ${user.username}'s deposit of ₱${amount.toFixed(2)}`
              });
            }
            
            // 4. If casino username is available, execute casino API transfer
            if (casinoUsername) {
              try {
                // Import the casino API dynamically to avoid circular dependencies
                const { executeTransfer } = await import("./casino-api");
                
                // Prepare the transfer parameters
                const transferParams = {
                  user,
                  amount,
                  toAgent: user.role !== "player", // true for agents, false for players
                  casinoUsername,
                  clientId: userHierarchyInfo?.casinoClientId,
                  comment: `TMPay deposit of ₱${amount}`,
                  transactionId: transaction.id
                };
                
                // Execute the transfer to casino
                const transferResult = await executeTransfer(transferParams);
                
                // Update transaction with casino API response
                if (transferResult.success) {
                  await storage.updateTransaction(transaction.id, {
                    adminNotes: `${fullUpdateData.adminNotes || ''}\nCasino API Transfer successful. Ref: ${transferResult.transactionRef}`
                  });
                  
                  // Notify user
                  await storage.createNotification({
                    userId: user.id,
                    message: `Your deposit of ₱${amount} has been transferred to your casino account.`
                  });
                } else {
                  await storage.updateTransaction(transaction.id, {
                    adminNotes: `${fullUpdateData.adminNotes || ''}\nCasino API Transfer failed: ${transferResult.errorMessage}`
                  });
                  
                  // Notify admin about failed casino transfer
                  const admins = (await storage.getAllUsers()).filter(u => u.role === "admin");
                  for (const admin of admins) {
                    await storage.createNotification({
                      userId: admin.id,
                      message: `Casino API transfer failed for transaction #${transaction.id}: ${transferResult.errorMessage}`
                    });
                  }
                }
              } catch (error) {
                console.error(`Error processing casino transfer for transaction #${transaction.id}:`, error);
                
                // Update transaction with error info
                await storage.updateTransaction(transaction.id, {
                  adminNotes: `${fullUpdateData.adminNotes || ''}\nError processing casino transfer: ${error instanceof Error ? error.message : String(error)}`
                });
              }
            }
          } 
          else if (transaction.type === "withdrawal") {
            // ===== WITHDRAWAL PROCESSING =====
            
            // 1. Check upline balances (redundant check, but for safety)
            const rebateImpacts = await storage.getUplineRebateImpact(
              user.id,
              amount,
              "withdrawal"
            );
            
            // 2. Verify all uplines have enough balance for the withdrawal
            const hasInsufficientBalance = rebateImpacts.some(impact => !impact.hasEnoughBalance);
            
            if (hasInsufficientBalance) {
              // Reject the transaction if any upline lacks sufficient balance
              updateData.status = "rejected";
              fullUpdateData.status = "rejected";
              fullUpdateData.adminNotes = "Rejected due to insufficient upline balance for rebate deductions";
              
              // Notify user
              await storage.createNotification({
                userId: user.id,
                message: "Your withdrawal was rejected because one or more of your uplines doesn't have enough chips to cover the rebate."
              });
            } else {
              // 3. If casino username is available, execute casino API transfer for withdrawal
              if (casinoUsername) {
                try {
                  // Import the casino API dynamically to avoid circular dependencies
                  const { executeTransfer } = await import("./casino-api");
                  
                  // For withdrawals, we use a negative amount in the casino API
                  // and set toAgent to false (withdrawing from account)
                  const transferParams = {
                    user,
                    amount: -amount, // Negative amount for withdrawals
                    toAgent: false, // Withdrawing from the account
                    casinoUsername,
                    clientId: userHierarchyInfo?.casinoClientId,
                    comment: `TMPay withdrawal of ₱${amount}`,
                    transactionId: transaction.id
                  };
                  
                  // Execute the transfer from casino
                  const transferResult = await executeTransfer(transferParams);
                  
                  // Update transaction with casino API response
                  if (transferResult.success) {
                    // 4. Deduct from user balance
                    await storage.decrementUserBalance(user.id, amount);
                    
                    // 5. Process rebate deductions from uplines
                    for (const impact of rebateImpacts) {
                      if (impact.rebateAmount <= 0) continue;
                      
                      // Create negative rebate transaction record
                      await storage.createRebateTransaction({
                        fromUserId: user.id,
                        toUserId: impact.uplineUserId,
                        amount: (-impact.rebateAmount).toString(), // Negative amount for withdrawals
                        percentage: (impact.rebateAmount / amount) * 100,
                        calculatedFrom: amount.toString(),
                        status: "completed",
                        notes: `Withdrawal rebate deduction from ${user.username} transaction #${transaction.id}`
                      });
                      
                      // Deduct from upline balance
                      await storage.decrementUserBalance(impact.uplineUserId, impact.rebateAmount);
                      
                      // Notify the upline
                      await storage.createNotification({
                        userId: impact.uplineUserId,
                        message: `₱${impact.rebateAmount.toFixed(2)} was deducted as rebate for ${user.username}'s withdrawal of ₱${amount.toFixed(2)}`
                      });
                    }
                    
                    await storage.updateTransaction(transaction.id, {
                      adminNotes: `${fullUpdateData.adminNotes || ''}\nCasino API Withdrawal successful. Ref: ${transferResult.transactionRef}`
                    });
                    
                    // Notify user
                    await storage.createNotification({
                      userId: user.id,
                      message: `Your withdrawal of ₱${amount} has been processed from your casino account.`
                    });
                  } else {
                    // If casino API fails, reject the transaction
                    updateData.status = "rejected";
                    fullUpdateData.status = "rejected";
                    fullUpdateData.adminNotes = `Casino API Withdrawal failed: ${transferResult.errorMessage}`;
                    
                    // Notify user about rejection
                    await storage.createNotification({
                      userId: user.id,
                      message: `Your withdrawal request was rejected due to a casino processing error: ${transferResult.errorMessage}`
                    });
                    
                    // Notify admin about failed casino transfer
                    const admins = (await storage.getAllUsers()).filter(u => u.role === "admin");
                    for (const admin of admins) {
                      await storage.createNotification({
                        userId: admin.id,
                        message: `Casino API withdrawal failed for transaction #${transaction.id}: ${transferResult.errorMessage}`
                      });
                    }
                  }
                } catch (error) {
                  console.error(`Error processing casino withdrawal for transaction #${transaction.id}:`, error);
                  
                  // Reject the transaction if there's an error
                  updateData.status = "rejected";
                  fullUpdateData.status = "rejected";
                  fullUpdateData.adminNotes = `Error processing casino withdrawal: ${error instanceof Error ? error.message : String(error)}`;
                  
                  // Notify user about rejection
                  await storage.createNotification({
                    userId: user.id,
                    message: "Your withdrawal request was rejected due to a technical error. Please contact support."
                  });
                }
              } else {
                // If no casino username, just process the rebates without casino API
                // 4. Deduct from user balance
                await storage.decrementUserBalance(user.id, amount);
                
                // 5. Process rebate deductions from uplines
                for (const impact of rebateImpacts) {
                  if (impact.rebateAmount <= 0) continue;
                  
                  // Create negative rebate transaction record
                  await storage.createRebateTransaction({
                    fromUserId: user.id,
                    toUserId: impact.uplineUserId,
                    amount: (-impact.rebateAmount).toString(), // Negative amount for withdrawals
                    percentage: (impact.rebateAmount / amount) * 100,
                    calculatedFrom: amount.toString(),
                    status: "completed",
                    notes: `Withdrawal rebate deduction from ${user.username} transaction #${transaction.id}`
                  });
                  
                  // Deduct from upline balance
                  await storage.decrementUserBalance(impact.uplineUserId, impact.rebateAmount);
                  
                  // Notify the upline
                  await storage.createNotification({
                    userId: impact.uplineUserId,
                    message: `₱${impact.rebateAmount.toFixed(2)} was deducted as rebate for ${user.username}'s withdrawal of ₱${amount.toFixed(2)}`
                  });
                }
                
                // Add admin note about missing casino username
                fullUpdateData.adminNotes = `${fullUpdateData.adminNotes || ''}\nNo casino username found for user. Rebate processed without casino API.`;
              }
            }
          }
        }
      }
      }
      
      // Handle pending amount updates when transaction status changes
      if (updateData.status && updateData.status !== transaction.status) {
        const amount = parseFloat(transaction.amount.toString());
        const balance = await storage.getUserBalance(transaction.userId);
        
        if (balance) {
          if (updateData.status === "rejected") {
            // Remove from pending amounts when rejected
            if (transaction.type === "deposit") {
              const currentPending = Math.max(0, parseFloat(balance.pendingDeposits.toString()) - amount);
              await storage.updateUserBalance(transaction.userId, {
                pendingDeposits: currentPending.toString()
              });
            } else if (transaction.type === "withdrawal") {
              const currentPending = Math.max(0, parseFloat(balance.pendingWithdrawals.toString()) - amount);
              await storage.updateUserBalance(transaction.userId, {
                pendingWithdrawals: currentPending.toString()
              });
            }
          } else if (updateData.status === "approved") {
            // Remove from pending amounts when approved (actual balance changes happen above)
            if (transaction.type === "deposit") {
              const currentPending = Math.max(0, parseFloat(balance.pendingDeposits.toString()) - amount);
              await storage.updateUserBalance(transaction.userId, {
                pendingDeposits: currentPending.toString()
              });
            } else if (transaction.type === "withdrawal") {
              const currentPending = Math.max(0, parseFloat(balance.pendingWithdrawals.toString()) - amount);
              await storage.updateUserBalance(transaction.userId, {
                pendingWithdrawals: currentPending.toString()
              });
            }
          }
        }
      }

      // Use our fullUpdateData variable that already has adminId
      const updatedTransaction = await storage.updateTransaction(id, fullUpdateData);
      
      res.json(updatedTransaction);
    } catch (error) {
      console.error("Error updating transaction:", error);
      
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: "Transaction not found" });
        }
        if (error.message.includes('insufficient')) {
          return res.status(400).json({ message: "Insufficient balance for this operation" });
        }
        if (error.message.includes('validation')) {
          return res.status(400).json({ message: "Invalid transaction data", error: error.message });
        }
      }
      
      res.status(500).json({ 
        message: "Failed to update transaction", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Casino transfer status check route
  app.get("/api/casino-transfer-status/:transactionRef", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const { transactionRef } = req.params;
      const { executeTransfer, checkTransferStatus } = await import("./casino-api");
      
      const status = await checkTransferStatus(transactionRef, req.user.role);
      
      res.json(status);
    } catch (error) {
      console.error("Error checking casino transfer status:", error);
      res.status(500).json({ 
        message: "Failed to check transfer status", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // Casino transfer status refresh endpoint
  app.post("/api/refresh-pending-transfers", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      // Get transactions with pending casino transfers
      const pendingTransactions = await storage.getAllTransactions();
      const transfersToCheck = pendingTransactions.filter(t => 
        (t.status === "approved") && 
        (t.adminNotes?.includes("Casino API Transfer")) &&
        (!t.adminNotes?.includes("Transfer complete"))
      );
      
      const { checkTransferStatus } = await import("./casino-api");
      
      // Process each pending transfer
      const results = await Promise.all(
        transfersToCheck.map(async (transaction) => {
          // Extract transaction reference from admin notes
          const match = transaction.adminNotes?.match(/Ref: ([a-zA-Z0-9]+)/);
          const transactionRef = match?.[1];
          
          if (!transactionRef) {
            return {
              transactionId: transaction.id,
              status: "error",
              message: "No transaction reference found"
            };
          }
          
          // Check status with casino API
          const status = await checkTransferStatus(transactionRef, req.user.role);
          
          if (status.success && status.status === "completed") {
            // Update transaction with completion status
            await storage.updateTransaction(transaction.id, {
              adminNotes: `${transaction.adminNotes}\nTransfer complete. Verified on ${new Date().toISOString()}`
            });
            
            return {
              transactionId: transaction.id,
              status: "completed",
              message: "Transfer confirmed as completed"
            };
          } else if (!status.success) {
            return {
              transactionId: transaction.id,
              status: "error",
              message: status.errorMessage
            };
          } else {
            return {
              transactionId: transaction.id,
              status: "pending",
              message: `Current status: ${status.status}`
            };
          }
        })
      );
      
      res.json({
        totalChecked: transfersToCheck.length,
        results
      });
    } catch (error) {
      console.error("Error refreshing pending transfers:", error);
      res.status(500).json({ 
        message: "Failed to refresh pending transfers", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // Bank account routes
  app.post("/api/bank-accounts", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const bankAccountData = insertBankAccountSchema.parse(req.body);
      
      // Non-admin users can only create accounts for themselves
      if (req.user.role !== "admin" && bankAccountData.userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      // Only admins can create admin bank accounts
      if (bankAccountData.isAdmin && req.user.role !== "admin") {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const bankAccount = await storage.createBankAccount(bankAccountData);
      res.status(201).json(bankAccount);
    } catch (error) {
      res.status(400).json({ message: "Invalid bank account data", error });
    }
  });

  app.get("/api/bank-accounts", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const isAdmin = req.query.isAdmin === "true";
    
    if (isAdmin) {
      // Anyone can view admin bank accounts for deposit reference
      const adminAccounts = await storage.getAdminBankAccounts();
      return res.json(adminAccounts);
    }
    
    // For user accounts, determine if admin/loader is requesting all accounts or user is requesting their own
    if ((req.user.role === "admin" || req.user.role === "loader" || req.user.role === "super_admin") && req.query.userId) {
      const userId = parseInt(req.query.userId as string);
      const accounts = await storage.getUserBankAccounts(userId);
      return res.json(accounts);
    }
    
    // User requesting their own accounts
    const accounts = await storage.getUserBankAccounts(req.user.id);
    res.json(accounts);
  });

  app.get("/api/bank-accounts/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const account = await storage.getBankAccount(id);
    
    if (!account) {
      return res.status(404).json({ message: "Bank account not found" });
    }
    
    // Check if the account is an admin account (visible to all) or belongs to the user
    if (!account.isAdmin && req.user.role !== "admin" && account.userId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    res.json(account);
  });

  app.patch("/api/bank-accounts/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const account = await storage.getBankAccount(id);
    
    if (!account) {
      return res.status(404).json({ message: "Bank account not found" });
    }
    
    // Only admins can update admin accounts, and users can only update their own accounts
    if ((account.isAdmin && req.user.role !== "admin") || 
        (!account.isAdmin && req.user.role !== "admin" && account.userId !== req.user.id)) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const updateSchema = z.object({
        bankName: z.string().optional(),
        accountNumber: z.string().optional(),
        accountHolder: z.string().optional(),
        isDefault: z.boolean().optional()
      });
      
      const updateData = updateSchema.parse(req.body);
      const updatedAccount = await storage.updateBankAccount(id, updateData);
      
      res.json(updatedAccount);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error });
    }
  });

  app.delete("/api/bank-accounts/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const account = await storage.getBankAccount(id);
    
    if (!account) {
      return res.status(404).json({ message: "Bank account not found" });
    }
    
    // Only admins can delete admin accounts, and users can only delete their own accounts
    if ((account.isAdmin && req.user.role !== "admin") || 
        (!account.isAdmin && req.user.role !== "admin" && account.userId !== req.user.id)) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    // Check if there are any transactions using this bank account
    const transactions = await storage.getAllTransactions();
    const hasTransactions = transactions.some(t => t.bankAccountId === id);
    
    if (hasTransactions) {
      return res.status(400).json({ message: "Cannot delete bank account with associated transactions" });
    }
    
    const deleted = await storage.deleteBankAccount(id);
    
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(500).json({ message: "Failed to delete bank account" });
    }
  });

  // Rebate routes
  app.post("/api/rebates", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const rebateData = insertRebateSchema.parse(req.body);
      
      // Check if user exists
      const user = await storage.getUser(rebateData.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check if a rebate already exists for this user
      const existingRebate = await storage.getUserRebate(rebateData.userId);
      if (existingRebate) {
        return res.status(409).json({ message: "Rebate already exists for this user" });
      }
      
      const rebate = await storage.createRebate(rebateData);
      res.status(201).json(rebate);
    } catch (error) {
      res.status(400).json({ message: "Invalid rebate data", error });
    }
  });

  app.get("/api/rebates", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const rebates = await storage.getAllRebates();
    res.json(rebates);
  });

  app.get("/api/rebates/:userId", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const userId = parseInt(req.params.userId);
    
    // Users can only view their own rebates, admins can view any
    if (req.user.role !== "admin" && req.user.id !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const rebate = await storage.getUserRebate(userId);
    
    if (!rebate) {
      return res.status(404).json({ message: "Rebate not found for this user" });
    }
    
    res.json(rebate);
  });

  app.patch("/api/rebates/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const rebate = await storage.getRebate(id);
    
    if (!rebate) {
      return res.status(404).json({ message: "Rebate not found" });
    }
    
    try {
      const updateSchema = z.object({
        percentage: z.number().min(0).max(100).optional()
      });
      
      const updateData = updateSchema.parse(req.body);
      const updatedRebate = await storage.updateRebate(id, updateData);
      
      res.json(updatedRebate);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error });
    }
  });

  app.delete("/api/rebates/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const deleted = await storage.deleteRebate(id);
    
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(404).json({ message: "Rebate not found" });
    }
  });

  app.get("/api/rebates-summary", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const summaries = await storage.getAllRebatesSummaries();
    res.json(summaries);
  });

  app.get("/api/rebates-summary/:userId", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const userId = parseInt(req.params.userId);
    
    // Users can only view their own summaries, admins can view any
    if (req.user.role !== "admin" && req.user.id !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const summary = await storage.getRebatesSummary(userId);
    res.json(summary);
  });

  // Balance transfer route
  app.post("/api/balance/transfer", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const { recipientId, amount, reason, notes } = req.body;
      const senderId = req.user.id;

      // Validate input
      if (!recipientId || !amount || !reason || amount <= 0) {
        return res.status(400).json({ message: "Invalid transfer data" });
      }

      // Check sender's balance
      const senderBalance = await storage.getUserBalance(senderId);
      if (!senderBalance) {
        return res.status(400).json({ message: "Sender balance not found" });
      }

      const currentBalance = parseFloat(senderBalance.currentBalance);
      const pendingWithdrawals = parseFloat(senderBalance.pendingWithdrawals);
      const availableBalance = currentBalance - pendingWithdrawals;

      if (amount > availableBalance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Verify recipient exists
      const recipient = await storage.getUser(recipientId);
      if (!recipient) {
        return res.status(404).json({ message: "Recipient not found" });
      }

      // Create or get recipient balance
      let recipientBalance = await storage.getUserBalance(recipientId);
      if (!recipientBalance) {
        recipientBalance = await storage.createUserBalance({
          userId: recipientId,
          currentBalance: "0",
          pendingDeposits: "0",
          pendingWithdrawals: "0",
          totalDeposited: "0",
          totalWithdrawn: "0"
        });
      }

      // Perform the transfer
      const newSenderBalance = currentBalance - amount;
      const newRecipientBalance = parseFloat(recipientBalance.currentBalance) + amount;

      await storage.updateUserBalance(senderId, {
        currentBalance: newSenderBalance.toString()
      });

      await storage.updateUserBalance(recipientId, {
        currentBalance: newRecipientBalance.toString()
      });

      // Create transfer record as transactions
      const transferOutTransaction = await storage.createTransaction({
        userId: senderId,
        type: "withdrawal",
        amount: amount.toString(),
        status: "approved",
        paymentMethod: "internal_transfer",
        adminNotes: `Transfer to ${recipient.fullname} (${recipient.username}) - ${reason}${notes ? ': ' + notes : ''}`
      });

      const transferInTransaction = await storage.createTransaction({
        userId: recipientId,
        type: "deposit",
        amount: amount.toString(),
        status: "approved",
        paymentMethod: "internal_transfer",
        adminNotes: `Transfer from ${req.user.fullname} (${req.user.username}) - ${reason}${notes ? ': ' + notes : ''}`
      });

      // Notify recipient
      await storage.createNotification({
        userId: recipientId,
        message: `You received ₱${amount.toLocaleString()} from ${req.user.fullname}. Reason: ${reason}`
      });

      // Notify sender
      await storage.createNotification({
        userId: senderId,
        message: `Transfer of ₱${amount.toLocaleString()} to ${recipient.fullname} completed successfully.`
      });

      res.json({
        success: true,
        transferOut: transferOutTransaction,
        transferIn: transferInTransaction,
        message: "Transfer completed successfully"
      });
    } catch (error) {
      console.error("Transfer error:", error);
      res.status(500).json({ message: "Transfer failed", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Get users eligible for transfers
  app.get("/api/users/transfer-eligible", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const allUsers = await storage.getAllUsers();
      
      // Filter out self and get approved users
      const eligibleUsers = allUsers.filter(user => 
        user.id !== req.user.id && 
        user.isApproved &&
        user.role !== "super_admin"
      );

      res.json(eligibleUsers);
    } catch (error) {
      console.error("Error fetching eligible users:", error);
      res.status(500).json({ message: "Failed to fetch eligible users" });
    }
  });

  // Notification routes
  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const notifications = await storage.getUserNotifications(req.user.id);
    res.json(notifications);
  });

  app.post("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const notificationData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(notificationData);
      res.status(201).json(notification);
    } catch (error) {
      res.status(400).json({ message: "Invalid notification data", error });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const notification = await storage.getNotification(id);
    
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    
    // Users can only mark their own notifications as read
    if (notification.userId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const success = await storage.markNotificationAsRead(id);
    
    if (success) {
      res.status(200).json({ success: true });
    } else {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Admin shift routes
  app.post("/api/admin-shifts", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    // Check if admin already has an active shift
    const adminShifts = await storage.getAdminShifts(req.user.id);
    const activeShift = adminShifts.find(shift => !shift.endTime);
    
    if (activeShift) {
      return res.status(400).json({ 
        message: "You already have an active shift. Please end your current shift before starting a new one." 
      });
    }
    
    try {
      const shiftData = { 
        ...insertAdminShiftSchema.parse(req.body),
        adminId: req.user.id, // Use the current admin's ID
        ipAddress: req.ip || "unknown",
        location: req.headers["x-forwarded-for"] as string || "unknown"
      };
      
      const shift = await storage.startAdminShift(shiftData);
      res.status(201).json(shift);
    } catch (error) {
      res.status(400).json({ message: "Invalid shift data", error });
    }
  });

  app.get("/api/admin-shifts/current", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    // Get admin's shifts and find the active one
    const shifts = await storage.getAdminShifts(req.user.id);
    const currentShift = shifts.find(shift => !shift.endTime);
    
    if (!currentShift) {
      return res.status(404).json({ message: "No active shift found" });
    }
    
    res.json(currentShift);
  });

  app.patch("/api/admin-shifts/:id/end", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const id = parseInt(req.params.id);
    const shift = await storage.getAdminShift(id);
    
    if (!shift) {
      return res.status(404).json({ message: "Admin shift not found" });
    }
    
    // Only the admin who started the shift can end it
    if (shift.adminId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    // Shift is already ended
    if (shift.endTime) {
      return res.status(400).json({ message: "This shift has already been ended" });
    }
    
    try {
      const endDataSchema = z.object({
        closingBalance: z.number().min(0),
        cashInHand: z.number().min(0).optional(),
        bankBalance: z.number().min(0).optional(),
        eWalletBalance: z.number().min(0).optional(),
        handoverNotes: z.string().optional(),
        backupFundAmount: z.number().min(0).optional()
      });
      
      const endData = endDataSchema.parse(req.body);
      
      const updatedShift = await storage.endAdminShift(id, {
        ...endData,
        endTime: new Date()
      });
      
      res.json(updatedShift);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error });
    }
  });

  app.get("/api/admin-shifts", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const adminId = req.query.adminId ? parseInt(req.query.adminId as string) : undefined;
    
    if (adminId) {
      const shifts = await storage.getAdminShifts(adminId);
      return res.json(shifts);
    }
    
    // Owner can see all shifts
    if (req.user.username === "admin") {
      const allUsers = await storage.getAllUsers();
      const adminUsers = allUsers.filter(user => user.role === "admin");
      
      const allShifts = [];
      for (const admin of adminUsers) {
        const shifts = await storage.getAdminShifts(admin.id);
        allShifts.push(...shifts);
      }
      
      return res.json(allShifts);
    }
    
    // Admin sees their own shifts
    const shifts = await storage.getAdminShifts(req.user.id);
    res.json(shifts);
  });

  // Expense routes
  app.post("/api/expenses", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const expenseData = {
        ...insertExpenseSchema.parse(req.body),
        adminId: req.user.id
      };
      
      const expense = await storage.createExpense(expenseData);
      res.status(201).json(expense);
    } catch (error) {
      res.status(400).json({ message: "Invalid expense data", error });
    }
  });

  app.get("/api/expenses", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const expenses = await storage.getAllExpenses();
    res.json(expenses);
  });

  // Commission routes
  app.post("/api/commissions", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const commissionData = {
        ...insertCommissionSchema.parse(req.body),
        adminId: req.user.id
      };
      
      const commission = await storage.createCommission(commissionData);
      res.status(201).json(commission);
    } catch (error) {
      res.status(400).json({ message: "Invalid commission data", error });
    }
  });

  app.get("/api/commissions", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    const commissions = await storage.getAllCommissions();
    res.json(commissions);
  });

  // Balance routes
  app.get("/api/user-balance", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      
      // Only users can view their own balance, admins can view any balance
      if (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      let balance = await storage.getUserBalance(userId);
      
      // If no balance exists, create one with zero values
      if (!balance) {
        balance = await storage.createUserBalance({
          userId,
          currentBalance: "0",
          pendingDeposits: "0",
          pendingWithdrawals: "0",
          totalDeposited: "0",
          totalWithdrawn: "0"
        });
      }
      
      res.json(balance);
    } catch (error) {
      console.error("Error fetching user balance:", error);
      res.status(500).json({ message: "Failed to fetch balance" });
    }
  });
  
  app.post("/api/user-balance/adjust", async (req, res) => {
    // Only admin, loader, or super_admin can adjust balances
    if (!req.isAuthenticated() || (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin")) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const { userId, amount, reason, type } = req.body;
      
      if (!userId || amount === undefined || !reason || !type) {
        return res.status(400).json({ message: "Missing required fields: userId, amount, reason, type" });
      }
      
      const adjustmentAmount = parseFloat(amount);
      
      if (isNaN(adjustmentAmount)) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      
      // Check if user exists
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Adjust the balance
      const updatedBalance = type === 'credit' 
        ? await storage.incrementUserBalance(userId, adjustmentAmount)
        : await storage.decrementUserBalance(userId, adjustmentAmount);
      
      // Create a notification for the user
      await storage.createNotification({
        userId,
        message: `Balance ${type === 'credit' ? 'credited' : 'debited'} with ₱${Math.abs(adjustmentAmount).toLocaleString()}. Reason: ${reason}`
      });
      
      res.json({
        message: "Balance adjusted successfully",
        balance: updatedBalance
      });
    } catch (error) {
      console.error("Error adjusting balance:", error);
      res.status(500).json({ message: "Failed to adjust balance" });
    }
  });
  
  app.get("/api/balance-history", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      
      // Only users can view their own history, admins can view any history
      if (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      // Get transaction history for balance tracking
      const transactions = await storage.getUserTransactions(userId);
      
      // Calculate balance history based on transactions
      const balanceHistory = [];
      let runningBalance = 0;
      
      for (const transaction of transactions.reverse()) {
        if (transaction.status === 'approved') {
          if (transaction.type === 'deposit') {
            runningBalance += parseFloat(transaction.amount.toString());
          } else if (transaction.type === 'withdrawal') {
            runningBalance -= parseFloat(transaction.amount.toString());
          }
          
          balanceHistory.push({
            date: transaction.processedAt || transaction.requestedAt,
            balance: runningBalance,
            transaction: transaction
          });
        }
      }
      
      res.json(balanceHistory.reverse());
    } catch (error) {
      console.error("Error fetching balance history:", error);
      res.status(500).json({ message: "Failed to fetch balance history" });
    }
  });
  
  // Hierarchy verification endpoint
  app.post("/api/verify-hierarchy", async (req, res) => {
    try {
      const { username, isAgent = true } = req.body;
      
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }

      // Get auth token from environment variable
      // Try different tokens based on role priority (from highest to lowest)
      const authToken = process.env.COUNTRY_MANAGER_TOKEN || process.env.REGIONAL_MANAGER_TOKEN || process.env.CITY_MANAGER_TOKEN;
      
      if (!authToken) {
        return res.status(500).json({ message: "Casino API auth token not configured" });
      }

      // Import the hierarchy utility functions
      const { getHierarchy, inferRolesFromHierarchy } = await import("./hierarchy-utils");

      try {
        // Check as agent
        const agentHierarchy = await getHierarchy(username, true, authToken);
        
        // If we're checking for a player, also check as player
        let playerHierarchy = null;
        if (isAgent === false) {
          try {
            playerHierarchy = await getHierarchy(username, false, authToken);
          } catch (error) {
            // If player check fails, it might just mean it's not a player
            console.log(`Account not found as player type`);
          }
        }

        // Detect potential duplicate username (exists as both agent and player)
        const isDuplicate = isAgent === false && agentHierarchy && agentHierarchy.user;
        
        // Infer possible roles based on hierarchy position
        // Use the last item's role to infer roles that can be created below it
        const currentRole = agentHierarchy.user?.role || "agent";
        const possibleRoles = inferRolesFromHierarchy(currentRole);
        
        // SECURITY ENHANCEMENT: Don't expose detailed hierarchy information or usernames
        // Only return minimal information needed for registration
        return res.status(200).json({
          success: true,
          // Don't return actual hierarchy with usernames
          // Don't return hierarchy_path containing usernames
          // Just indicate if a duplicate was found
          is_duplicate: isDuplicate,
          // Return available roles without detailed hierarchy info
          suggested_role: possibleRoles[possibleRoles.length - 1] || "player",
          valid_roles: possibleRoles,
          // Don't return complete user object with sensitive data
          role_level: currentRole
        });
      } catch (error) {
        console.error("Hierarchy verification error:", error);
        return res.status(400).json({ 
          success: false,
          message: "Failed to verify account in casino system",
          // Don't expose detailed error messages that might contain sensitive info
          error: "Verification failed" 
        });
      }
    } catch (error) {
      console.error("Unexpected error in verify-hierarchy endpoint:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  // Hierarchy Info routes
  app.get("/api/hierarchy-info", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      
      // Only admins can view other users' hierarchy info
      if (req.user.role !== "admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const hierarchyInfo = await storage.getUserHierarchyInfo(userId);
      
      if (!hierarchyInfo) {
        return res.status(404).json({ message: "Hierarchy information not found" });
      }
      
      res.json(hierarchyInfo);
    } catch (error) {
      console.error("Error fetching hierarchy info:", error);
      res.status(500).json({ message: "Failed to fetch hierarchy information" });
    }
  });
  
  // Hierarchy Relationships routes
  app.get("/api/hierarchy-relationships", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      
      // Only admins can view other users' hierarchy relationships
      if (req.user.role !== "admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const relationships = await storage.getUserHierarchyRelationships(userId);
      res.json(relationships);
    } catch (error) {
      console.error("Error fetching hierarchy relationships:", error);
      res.status(500).json({ message: "Failed to fetch hierarchy relationships" });
    }
  });
  
  // Uplines (parents in hierarchy) routes
  app.get("/api/uplines", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      
      // Only admins can view other users' uplines
      if (req.user.role !== "admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const uplines = await storage.getUserUplines(userId);
      
      // Get additional details for each upline
      const detailedUplines = await Promise.all(
        uplines.map(async (relationship) => {
          const uplineUser = await storage.getUser(relationship.uplineUserId || 0);
          const uplineInfo = await storage.getUserHierarchyInfo(relationship.uplineUserId || 0);
          
          return {
            ...relationship,
            upline: uplineUser ? {
              id: uplineUser.id,
              username: uplineUser.username,
              fullname: uplineUser.fullname,
              role: uplineUser.role,
              hierarchyInfo: uplineInfo || null
            } : null
          };
        })
      );
      
      res.json(detailedUplines);
    } catch (error) {
      console.error("Error fetching uplines:", error);
      res.status(500).json({ message: "Failed to fetch uplines" });
    }
  });
  
  // Downlines (children in hierarchy) routes
  app.get("/api/downlines", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      
      // Only admins can view other users' downlines
      if (req.user.role !== "admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const downlines = await storage.getUserDownlines(userId);
      
      // Get additional details for each downline
      const detailedDownlines = await Promise.all(
        downlines.map(async (relationship) => {
          const downlineUser = await storage.getUser(relationship.userId);
          const downlineInfo = await storage.getUserHierarchyInfo(relationship.userId);
          
          return {
            ...relationship,
            downline: downlineUser ? {
              id: downlineUser.id,
              username: downlineUser.username,
              fullname: downlineUser.fullname,
              role: downlineUser.role,
              hierarchyInfo: downlineInfo || null
            } : null
          };
        })
      );
      
      res.json(detailedDownlines);
    } catch (error) {
      console.error("Error fetching downlines:", error);
      res.status(500).json({ message: "Failed to fetch downlines" });
    }
  });
  
  // Rebate Transactions routes
  app.get("/api/rebate-transactions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : req.user.id;
      const direction = req.query.direction as string || "received";
      
      // Only admins can view other users' rebate transactions
      if (req.user.role !== "admin" && userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      let transactions = [];
      
      if (direction === "sent") {
        transactions = await storage.getUserRebateTransactionsSent(userId);
      } else {
        transactions = await storage.getUserRebateTransactionsReceived(userId);
      }
      
      // Get additional details for each transaction
      const detailedTransactions = await Promise.all(
        transactions.map(async (transaction) => {
          const fromUser = await storage.getUser(transaction.fromUserId);
          const toUser = await storage.getUser(transaction.toUserId);
          
          return {
            ...transaction,
            fromUser: fromUser ? {
              id: fromUser.id,
              username: fromUser.username,
              fullname: fromUser.fullname,
              role: fromUser.role
            } : null,
            toUser: toUser ? {
              id: toUser.id,
              username: toUser.username,
              fullname: toUser.fullname,
              role: toUser.role
            } : null
          };
        })
      );
      
      res.json(detailedTransactions);
    } catch (error) {
      console.error("Error fetching rebate transactions:", error);
      res.status(500).json({ message: "Failed to fetch rebate transactions" });
    }
  });
  
  // Rebate analytics routes
  app.get("/api/rebate-analytics", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.user.id;
      const from = req.query.from as string | undefined;
      const to = req.query.to as string | undefined;
      
      const fromDate = from ? new Date(from) : new Date(new Date().setDate(1)); // Start of current month
      const toDate = to ? new Date(to) : new Date();

      // Get rebate transactions for this user (both received and sent)
      const receivedRebates = await storage.getUserRebateTransactionsReceived(userId);
      const sentRebates = await storage.getUserRebateTransactionsSent(userId);
      
      // Filter by date range
      const filteredReceivedRebates = receivedRebates.filter(rebate => {
        const date = new Date(rebate.transactionDate);
        return date >= fromDate && date <= toDate;
      });
      
      const filteredSentRebates = sentRebates.filter(rebate => {
        const date = new Date(rebate.transactionDate);
        return date >= fromDate && date <= toDate;
      });

      // Get downline users
      const downlineRelationships = await storage.getUserDownlines(userId);
      const downlineUserIds = downlineRelationships.map(rel => rel.userId);
      
      // Calculate total earned from downlines
      const totalEarnedFromDownlines = filteredReceivedRebates.reduce(
        (total, rebate) => total + Number(rebate.amount),
        0
      );

      // Calculate total given to uplines
      const totalGivenToUplines = filteredSentRebates.reduce(
        (total, rebate) => total + Number(rebate.amount),
        0
      );

      // Group transactions by date for the trend chart
      const rebatesByDate: Record<string, { earned: number; given: number }> = {};
      
      // Process received rebates by date
      filteredReceivedRebates.forEach(rebate => {
        const date = rebate.transactionDate.toISOString().split('T')[0];
        if (!rebatesByDate[date]) {
          rebatesByDate[date] = { earned: 0, given: 0 };
        }
        rebatesByDate[date].earned += Number(rebate.amount);
      });
      
      // Process sent rebates by date
      filteredSentRebates.forEach(rebate => {
        const date = rebate.transactionDate.toISOString().split('T')[0];
        if (!rebatesByDate[date]) {
          rebatesByDate[date] = { earned: 0, given: 0 };
        }
        rebatesByDate[date].given += Number(rebate.amount);
      });

      // Get rebates by user role
      const rebatesByUserRole: Record<string, { total: number; count: number }> = {};
      
      // Process for calculating role-based analytics
      for (const rebate of filteredReceivedRebates) {
        const fromUser = await storage.getUser(rebate.fromUserId);
        if (fromUser) {
          const role = fromUser.role;
          if (!rebatesByUserRole[role]) {
            rebatesByUserRole[role] = { total: 0, count: 0 };
          }
          rebatesByUserRole[role].total += Number(rebate.amount);
          rebatesByUserRole[role].count += 1;
        }
      }

      // Get top downline users by rebate contributions
      const topDownlineUsersMap = new Map();
      
      for (const rebate of filteredReceivedRebates) {
        if (!topDownlineUsersMap.has(rebate.fromUserId)) {
          const user = await storage.getUser(rebate.fromUserId);
          if (user) {
            topDownlineUsersMap.set(rebate.fromUserId, {
              userId: user.id,
              username: user.username,
              fullname: user.fullname,
              role: user.role,
              totalRebates: 0,
              transactionCount: 0,
            });
          }
        }
        
        const userData = topDownlineUsersMap.get(rebate.fromUserId);
        if (userData) {
          userData.totalRebates += Number(rebate.amount);
          userData.transactionCount += 1;
        }
      }
      
      // Sort users by total rebates and take top 10
      const topDownlineUsers = Array.from(topDownlineUsersMap.values())
        .sort((a, b) => b.totalRebates - a.totalRebates)
        .slice(0, 10);

      // Calculate rebate distribution by transaction type
      let depositRebates = 0;
      let withdrawalRebates = 0;
      
      filteredReceivedRebates.forEach(rebate => {
        const amount = Number(rebate.amount);
        if (rebate.notes?.toLowerCase().includes("withdrawal") || amount < 0) {
          withdrawalRebates += Math.abs(amount);
        } else {
          depositRebates += amount;
        }
      });
      
      const rebateDistribution = [
        { type: "deposit", value: depositRebates },
        { type: "withdrawal", value: withdrawalRebates },
      ];

      res.json({
        totalEarnedFromDownlines,
        totalGivenToUplines,
        totalTransactionCount: filteredReceivedRebates.length + filteredSentRebates.length,
        rebatesByDate: Object.entries(rebatesByDate).map(([date, values]) => ({
          date,
          ...values,
        })),
        rebatesByUserRole: Object.entries(rebatesByUserRole).map(([role, values]) => ({
          role,
          ...values,
        })),
        topDownlineUsers,
        rebateDistribution,
      });
    } catch (error) {
      console.error("Error getting rebate analytics:", error);
      res.status(500).json({ message: "Failed to get rebate analytics" });
    }
  });

  // Get detailed rebate transactions
  app.get("/api/rebate-details", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.user.id;
      const from = req.query.from as string | undefined;
      const to = req.query.to as string | undefined;
      
      const fromDate = from ? new Date(from) : new Date(new Date().setDate(1)); // Start of current month
      const toDate = to ? new Date(to) : new Date();
      
      // Get all rebate transactions involving this user (either as sender or receiver)
      const allRebates = [
        ...await storage.getUserRebateTransactionsReceived(userId),
        ...await storage.getUserRebateTransactionsSent(userId)
      ];
      
      // Filter by date range
      const filteredRebates = allRebates.filter(rebate => {
        const date = new Date(rebate.transactionDate);
        return date >= fromDate && date <= toDate;
      });
      
      // Remove duplicates (if any) by transaction ID
      const uniqueRebates = filteredRebates.filter((rebate, index, self) =>
        index === self.findIndex(r => r.id === rebate.id)
      );
      
      // Enhance with user details
      const enhancedRebates = await Promise.all(
        uniqueRebates.map(async (rebate) => {
          const fromUser = await storage.getUser(rebate.fromUserId);
          const toUser = await storage.getUser(rebate.toUserId);
          
          // Determine if this is a deposit or withdrawal based on notes or amount
          let type = "deposit";
          if (rebate.notes?.toLowerCase().includes("withdrawal")) {
            type = "withdrawal";
          } else if (Number(rebate.amount) < 0) {
            type = "withdrawal";
          }
          
          return {
            ...rebate,
            fromUsername: fromUser?.username || "Unknown",
            toUsername: toUser?.username || "Unknown",
            fromRole: fromUser?.role || "Unknown",
            toRole: toUser?.role || "Unknown",
            type,
            date: rebate.transactionDate,
          };
        })
      );
      
      // Sort by most recent first
      enhancedRebates.sort((a, b) => 
        new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
      );
      
      res.json(enhancedRebates);
    } catch (error) {
      console.error("Error getting rebate details:", error);
      res.status(500).json({ message: "Failed to get rebate details" });
    }
  });

  // Payment methods routes
  app.get("/api/payment-methods/enabled", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // In a full implementation, this would come from database settings
      // For now, return a predefined list of enabled payment methods
      const enabledMethods = await storage.getEnabledPaymentMethods();
      res.json(enabledMethods);
    } catch (error) {
      console.error("Error getting enabled payment methods:", error);
      res.status(500).json({ message: "Failed to get enabled payment methods" });
    }
  });
  
  app.post("/api/payment-methods/update-enabled", async (req, res) => {
    // Only admin, loader, or super_admin can update payment methods
    if (!req.isAuthenticated() || (req.user.role !== "admin" && req.user.role !== "loader" && req.user.role !== "super_admin")) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    try {
      const { enabledMethodIds } = req.body;
      
      if (!Array.isArray(enabledMethodIds)) {
        return res.status(400).json({ message: "enabledMethodIds must be an array" });
      }
      
      await storage.updateEnabledPaymentMethods(enabledMethodIds);
      res.json({ message: "Enabled payment methods updated successfully" });
    } catch (error) {
      console.error("Error updating enabled payment methods:", error);
      res.status(500).json({ message: "Failed to update enabled payment methods" });
    }
  });

  // Direct payment gateway endpoint
  app.post("/api/payments/direct-gateway", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const { amount, paymentMethodId, transactionType } = req.body;
      
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      
      if (!paymentMethodId || paymentMethodId !== 'direct_gateway') {
        return res.status(400).json({ message: "Invalid payment method" });
      }
      
      if (!transactionType || !['deposit', 'withdrawal'].includes(transactionType)) {
        return res.status(400).json({ message: "Invalid transaction type" });
      }
      
      // Create a transaction record in pending state
      const transaction = await storage.createTransaction({
        userId: req.user.id,
        type: transactionType,
        amount: amount.toString(),
        status: "pending",
        paymentMethod: paymentMethodId,
      });
      
      // In a real implementation, this would generate a session URL for the payment gateway
      // using the transaction ID as a reference
      const paymentSession = {
        transactionId: transaction.id,
        paymentUrl: `https://api.payment-gateway.ph/v1/checkout?amount=${amount}&ref=${transaction.id}`,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min expiry
      };
      
      res.status(200).json(paymentSession);
    } catch (error) {
      console.error("Error processing direct payment:", error);
      res.status(500).json({ message: "Failed to process payment" });
    }
  });
  
  // Webhook endpoint for payment gateway callbacks
  app.post("/api/payments/direct-gateway/webhook", async (req, res) => {
    try {
      // In a real implementation, verify the webhook signature here
      const { transactionId, status, paymentReference } = req.body;
      
      if (!transactionId || !status) {
        return res.status(400).json({ message: "Invalid webhook data" });
      }
      
      // Update transaction status based on webhook
      const transaction = await storage.getTransaction(parseInt(transactionId));
      
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      let updateData: any = {
        status: status === "succeeded" ? "approved" : "rejected",
      };
      
      if (status === "succeeded") {
        // Update user balance for approved payments
        if (transaction.type === "deposit") {
          await storage.incrementUserBalance(transaction.userId, parseFloat(transaction.amount));
        } else if (transaction.type === "withdrawal") {
          await storage.decrementUserBalance(transaction.userId, parseFloat(transaction.amount));
        }
        
        // Create notification for the user
        await storage.createNotification({
          userId: transaction.userId,
          message: `Your ${transaction.type} of ₱${transaction.amount} has been ${updateData.status}.`
        });
      }
      
      // Update transaction record
      await storage.updateTransaction(transaction.id, updateData);
      
      res.status(200).json({ received: true });
    } catch (error) {
      console.error("Error processing payment webhook:", error);
      res.status(500).json({ message: "Failed to process webhook" });
    }
  });

  // Configure receipt upload handler
  app.post("/api/upload-receipt", handleReceiptUpload);
  serveUploads(app);
  
  const httpServer = createServer(app);
  return httpServer;
}
