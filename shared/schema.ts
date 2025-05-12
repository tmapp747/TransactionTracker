import { pgTable, text, serial, integer, boolean, timestamp, real, numeric, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model with role and approval status
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullname: text("fullname").notNull(),
  email: text("email").notNull(),
  contactNumber: text("contact_number").notNull(),
  teamName: text("team_name"),
  role: text("role").notNull(),  // "super_admin", "admin", "country_manager", "regional_manager", "city_manager", "area_manager", "agent", "player", "loader"
  isApproved: boolean("is_approved").default(false).notNull(), // Users need approval from an owner/loader
  approvedBy: integer("approved_by"), // ID of the admin who approved the user
  approvedAt: timestamp("approved_at"), // When the user was approved
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Transaction model
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // "deposit", "withdrawal"
  amount: numeric("amount").notNull(),
  status: text("status").notNull(), // "pending", "approved", "rejected", "in_progress", "more_info"
  paymentMethod: text("payment_method"),
  bankAccountId: integer("bank_account_id"),
  receiptImageUrl: text("receipt_image_url"),
  adminNotes: text("admin_notes"),
  adminId: integer("admin_id"),
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

// Bank account model
export const bankAccounts = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  accountType: text("account_type").notNull(), // "bank", "ewallet"
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  accountHolder: text("account_holder").notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Rebates model
export const rebates = pgTable("rebates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  percentage: real("percentage").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at"),
});

// User balance for tracking real-time chips
export const userBalances = pgTable("user_balances", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  currentBalance: numeric("current_balance").default("0").notNull(),
  pendingDeposits: numeric("pending_deposits").default("0").notNull(),
  pendingWithdrawals: numeric("pending_withdrawals").default("0").notNull(),
  totalDeposited: numeric("total_deposited").default("0").notNull(),
  totalWithdrawn: numeric("total_withdrawn").default("0").notNull(),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

// Rebates summary model
export const rebatesSummary = pgTable("rebates_summary", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  rebatesGiven: numeric("rebates_given").default("0").notNull(),
  rebatesTaken: numeric("rebates_taken").default("0").notNull(),
  rebatesReceivedFromCasino: numeric("rebates_received_from_casino").default("0").notNull(),
  rebatesGivenToCasino: numeric("rebates_given_to_casino").default("0").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Notifications model
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  message: text("message").notNull(),
  read: boolean("read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Admin shifts model
export const adminShifts = pgTable("admin_shifts", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  shiftType: text("shift_type").notNull(), // "morning", "afternoon", "evening"
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
  openingBalance: numeric("opening_balance").notNull(),
  closingBalance: numeric("closing_balance"),
  cashInHand: numeric("cash_in_hand"),
  bankBalance: numeric("bank_balance"),
  eWalletBalance: numeric("e_wallet_balance"),
  handoverNotes: text("handover_notes"),
  backupFundAmount: numeric("backup_fund_amount"),
  ipAddress: text("ip_address"),
  location: text("location"),
});

// Expenses model
export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  amount: numeric("amount").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // "bank_charges", "salary", "operation", "owner_transfer"
  date: timestamp("date").defaultNow().notNull(),
});

// Commission model
export const commissions = pgTable("commissions", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  amount: numeric("amount").notNull(),
  type: text("type").notNull(), // "regular", "advance"
  date: timestamp("date").defaultNow().notNull(),
});

// Create insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  isApproved: true,
  approvedBy: true,
  approvedAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  adminId: true,
  requestedAt: true,
  processedAt: true,
});

export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
  createdAt: true,
});

export const insertRebateSchema = createInsertSchema(rebates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  read: true,
  createdAt: true,
});

export const insertAdminShiftSchema = createInsertSchema(adminShifts).omit({
  id: true,
  startTime: true,
  endTime: true,
  closingBalance: true,
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  date: true,
});

export const insertCommissionSchema = createInsertSchema(commissions).omit({
  id: true,
  date: true,
});

export const insertUserBalanceSchema = createInsertSchema(userBalances).omit({
  id: true,
  lastUpdated: true,
});

// Export types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;

export type Rebate = typeof rebates.$inferSelect;
export type InsertRebate = z.infer<typeof insertRebateSchema>;

export type RebatesSummary = typeof rebatesSummary.$inferSelect;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type AdminShift = typeof adminShifts.$inferSelect;
export type InsertAdminShift = z.infer<typeof insertAdminShiftSchema>;

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

export type Commission = typeof commissions.$inferSelect;
export type InsertCommission = z.infer<typeof insertCommissionSchema>;

export type UserBalance = typeof userBalances.$inferSelect;
export type InsertUserBalance = z.infer<typeof insertUserBalanceSchema>;

// Hierarchy information model
export const hierarchyInfo = pgTable("hierarchy_info", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  
  // Casino system identifiers
  casinoClientId: text("casino_client_id").notNull(),
  parentClientId: text("parent_client_id"),
  
  // Manager relationship
  managerUsername: text("manager_username").notNull(),
  managerRole: text("manager_role").notNull(),
  managerClientId: text("manager_client_id"),
  
  // Hierarchy structure
  hierarchyPath: text("hierarchy_path"),
  hierarchyLevel: integer("hierarchy_level"),
  hierarchyPosition: text("hierarchy_position"), // Position like "country_manager", "city_manager", etc.
  
  // Full hierarchy data (optional, for caching)
  hierarchyData: text("hierarchy_data"), // JSON string of the full hierarchy
  
  // User type and permissions
  isAgent: boolean("is_agent").default(true).notNull(),
  allowedRoles: text("allowed_roles"), // Comma-separated list of possible roles
  
  // Rebate information
  rebatePercentage: real("rebate_percentage"),
  uplineRebatePercentage: real("upline_rebate_percentage"), // Parent's rebate percentage
  downlineRebatePercentage: real("downline_rebate_percentage"), // Default for downlines
  
  // Auth and timestamps
  authToken: text("auth_token"),
  lastVerified: timestamp("last_verified"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at"),
});

// Hierarchy relationships for rebate calculations
export const hierarchyRelationships = pgTable("hierarchy_relationships", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  uplineUserId: integer("upline_user_id").references(() => users.id),
  relationshipLevel: integer("relationship_level").notNull(), // Direct parent = 1, grandparent = 2, etc.
  rebateSharePercentage: real("rebate_share_percentage"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at"),
});

// Hierarchy rebate transactions for detailed tracking
export const rebateTransactions = pgTable("rebate_transactions", {
  id: serial("id").primaryKey(),
  fromUserId: integer("from_user_id").notNull().references(() => users.id),
  toUserId: integer("to_user_id").notNull().references(() => users.id),
  amount: numeric("amount").notNull(),
  percentage: real("percentage").notNull(),
  calculatedFrom: numeric("calculated_from").notNull(), // The base amount used for calculation
  status: text("status").notNull(), // "pending", "completed", "failed"
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
  settledDate: timestamp("settled_date"),
  notes: text("notes"),
});

export const insertHierarchyInfoSchema = createInsertSchema(hierarchyInfo).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastVerified: true,
  hierarchyLevel: true,
  hierarchyData: true,
  hierarchyPosition: true,
  managerClientId: true,
  rebatePercentage: true,
  uplineRebatePercentage: true,
  downlineRebatePercentage: true,
  allowedRoles: true,
});

export const insertHierarchyRelationshipSchema = createInsertSchema(hierarchyRelationships).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRebateTransactionSchema = createInsertSchema(rebateTransactions).omit({
  id: true,
  transactionDate: true,
  settledDate: true,
});

export type HierarchyInfo = typeof hierarchyInfo.$inferSelect;
export type InsertHierarchyInfo = z.infer<typeof insertHierarchyInfoSchema>;

export type HierarchyRelationship = typeof hierarchyRelationships.$inferSelect;
export type InsertHierarchyRelationship = z.infer<typeof insertHierarchyRelationshipSchema>;

export type RebateTransaction = typeof rebateTransactions.$inferSelect;
export type InsertRebateTransaction = z.infer<typeof insertRebateTransactionSchema>;
