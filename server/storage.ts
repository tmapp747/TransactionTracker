import { 
  users, 
  transactions, 
  bankAccounts, 
  rebates, 
  rebatesSummary, 
  notifications, 
  adminShifts,
  expenses,
  commissions,
  hierarchyInfo,
  hierarchyRelationships,
  rebateTransactions,
  userBalances,
  type User,
  type InsertUser,
  type Transaction,
  type InsertTransaction,
  type BankAccount,
  type InsertBankAccount,
  type Rebate,
  type InsertRebate,
  type RebatesSummary,
  type Notification,
  type InsertNotification,
  type AdminShift,
  type InsertAdminShift,
  type Expense,
  type InsertExpense,
  type Commission,
  type InsertCommission,
  type HierarchyInfo,
  type InsertHierarchyInfo,
  type HierarchyRelationship,
  type InsertHierarchyRelationship,
  type RebateTransaction,
  type InsertRebateTransaction,
  type UserBalance,
  type InsertUserBalance
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import connectPg from "connect-pg-simple";
import { db, pool } from "./db";
import { eq, and, isNull, not, sql } from "drizzle-orm";

const MemoryStore = createMemoryStore(session);
const PostgresSessionStore = connectPg(session);

// Storage interface with all CRUD operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransaction(id: number): Promise<Transaction | undefined>;
  updateTransaction(id: number, transactionData: Partial<Transaction>): Promise<Transaction | undefined>;
  getUserTransactions(userId: number): Promise<Transaction[]>;
  getAllTransactions(): Promise<Transaction[]>;
  getTransactionsByStatus(status: string): Promise<Transaction[]>;
  
  // Bank account operations
  createBankAccount(bankAccount: InsertBankAccount): Promise<BankAccount>;
  getBankAccount(id: number): Promise<BankAccount | undefined>;
  updateBankAccount(id: number, bankAccountData: Partial<BankAccount>): Promise<BankAccount | undefined>;
  deleteBankAccount(id: number): Promise<boolean>;
  getUserBankAccounts(userId: number): Promise<BankAccount[]>;
  getAdminBankAccounts(): Promise<BankAccount[]>;
  
  // Rebate operations
  createRebate(rebate: InsertRebate): Promise<Rebate>;
  getRebate(id: number): Promise<Rebate | undefined>;
  updateRebate(id: number, rebateData: Partial<Rebate>): Promise<Rebate | undefined>;
  deleteRebate(id: number): Promise<boolean>;
  getUserRebate(userId: number): Promise<Rebate | undefined>;
  getAllRebates(): Promise<Rebate[]>;
  
  // Rebate summary operations
  getRebatesSummary(userId: number): Promise<RebatesSummary | undefined>;
  updateRebatesSummary(userId: number, rebatesSummaryData: Partial<RebatesSummary>): Promise<RebatesSummary | undefined>;
  getAllRebatesSummaries(): Promise<RebatesSummary[]>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotification(id: number): Promise<Notification | undefined>;
  updateNotification(id: number, notificationData: Partial<Notification>): Promise<Notification | undefined>;
  getUserNotifications(userId: number): Promise<Notification[]>;
  markNotificationAsRead(id: number): Promise<boolean>;
  
  // Admin shift operations
  startAdminShift(adminShift: InsertAdminShift): Promise<AdminShift>;
  endAdminShift(id: number, endData: { 
    endTime: Date; 
    closingBalance: number;
    cashInHand?: number;
    bankBalance?: number;
    eWalletBalance?: number;
    handoverNotes?: string; 
    backupFundAmount?: number 
  }): Promise<AdminShift | undefined>;
  getAdminShift(id: number): Promise<AdminShift | undefined>;
  getAdminShifts(adminId: number): Promise<AdminShift[]>;
  
  // Expense operations
  createExpense(expense: InsertExpense): Promise<Expense>;
  getExpense(id: number): Promise<Expense | undefined>;
  getAllExpenses(): Promise<Expense[]>;
  
  // Commission operations
  createCommission(commission: InsertCommission): Promise<Commission>;
  getCommission(id: number): Promise<Commission | undefined>;
  getAllCommissions(): Promise<Commission[]>;
  
  // Hierarchy info operations
  createHierarchyInfo(hierarchyInfo: InsertHierarchyInfo): Promise<HierarchyInfo>;
  getHierarchyInfo(id: number): Promise<HierarchyInfo | undefined>;
  getUserHierarchyInfo(userId: number): Promise<HierarchyInfo | undefined>;
  updateHierarchyInfo(id: number, hierarchyInfoData: Partial<HierarchyInfo>): Promise<HierarchyInfo | undefined>;
  
  // Hierarchy relationships operations
  createHierarchyRelationship(relationship: InsertHierarchyRelationship): Promise<HierarchyRelationship>;
  getHierarchyRelationship(id: number): Promise<HierarchyRelationship | undefined>;
  getUserHierarchyRelationships(userId: number): Promise<HierarchyRelationship[]>;
  getUserUplines(userId: number): Promise<HierarchyRelationship[]>;
  getUserDownlines(uplineUserId: number): Promise<HierarchyRelationship[]>;
  updateHierarchyRelationship(id: number, data: Partial<HierarchyRelationship>): Promise<HierarchyRelationship | undefined>;
  
  // Rebate transactions operations
  createRebateTransaction(transaction: InsertRebateTransaction): Promise<RebateTransaction>;
  getRebateTransaction(id: number): Promise<RebateTransaction | undefined>;
  getUserRebateTransactionsReceived(userId: number): Promise<RebateTransaction[]>;
  getUserRebateTransactionsSent(userId: number): Promise<RebateTransaction[]>;
  updateRebateTransaction(id: number, data: Partial<RebateTransaction>): Promise<RebateTransaction | undefined>;
  settleRebateTransaction(id: number): Promise<RebateTransaction | undefined>;
  
  // User balance operations
  getUserBalance(userId: number): Promise<UserBalance | undefined>;
  createUserBalance(data: InsertUserBalance): Promise<UserBalance>;
  updateUserBalance(userId: number, data: Partial<InsertUserBalance>): Promise<UserBalance>;
  incrementUserBalance(userId: number, amount: number): Promise<UserBalance>;
  decrementUserBalance(userId: number, amount: number): Promise<UserBalance>;
  hasEnoughBalance(userId: number, amount: number): Promise<boolean>;
  getUplineRebateImpact(userId: number, amount: number, type: "deposit" | "withdrawal"): Promise<{uplineUserId: number, rebateAmount: number, hasEnoughBalance: boolean}[]>;
  
  // Payment methods operations
  getEnabledPaymentMethods(): Promise<string[]>;
  updateEnabledPaymentMethods(methodIds: string[]): Promise<boolean>;
  
  // Session store
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  // Implement payment methods operations
  async getEnabledPaymentMethods(): Promise<string[]> {
    return Array.from(this.enabledPaymentMethodsMap);
  }

  async updateEnabledPaymentMethods(methodIds: string[]): Promise<boolean> {
    // Clear current methods
    this.enabledPaymentMethodsMap.clear();
    
    // Add all new methods
    methodIds.forEach(id => {
      this.enabledPaymentMethodsMap.add(id);
    });
    
    return true;
  }
  private usersMap: Map<number, User>;
  private transactionsMap: Map<number, Transaction>;
  private bankAccountsMap: Map<number, BankAccount>;
  private rebatesMap: Map<number, Rebate>;
  private rebatesSummaryMap: Map<number, RebatesSummary>;
  private enabledPaymentMethodsMap: Set<string>;
  private notificationsMap: Map<number, Notification>;
  private adminShiftsMap: Map<number, AdminShift>;
  private expensesMap: Map<number, Expense>;
  private commissionsMap: Map<number, Commission>;
  
  sessionStore: session.Store;
  private nextIds: {
    users: number;
    transactions: number;
    bankAccounts: number;
    rebates: number;
    rebatesSummary: number;
    notifications: number;
    adminShifts: number;
    expenses: number;
    commissions: number;
  };

  constructor() {
    this.usersMap = new Map();
    this.transactionsMap = new Map();
    this.bankAccountsMap = new Map();
    this.rebatesMap = new Map();
    this.rebatesSummaryMap = new Map();
    this.enabledPaymentMethodsMap = new Set(['gcash', 'paymaya', 'bdo', 'bpi']); // Initial default enabled methods
    this.notificationsMap = new Map();
    this.adminShiftsMap = new Map();
    this.expensesMap = new Map();
    this.commissionsMap = new Map();
    
    this.nextIds = {
      users: 1,
      transactions: 1,
      bankAccounts: 1,
      rebates: 1,
      rebatesSummary: 1,
      notifications: 1,
      adminShifts: 1,
      expenses: 1,
      commissions: 1
    };
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
    
    // Add initial admin user
    this.createUser({
      username: "admin",
      password: "password",
      fullname: "System Admin",
      email: "admin@tmpay.com",
      contactNumber: "123-456-7890",
      teamName: "TMPay Admin",
      role: "admin"
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.usersMap.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.usersMap.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.nextIds.users++;
    
    // Set default approval status
    // Owner, admin, and loader are auto-approved
    const isAutoApproved = ['owner', 'admin', 'super_admin', 'loader'].includes(user.role);
    
    const newUser: User = { 
      ...user, 
      id, 
      isApproved: isAutoApproved,
      approvedBy: isAutoApproved ? id : null,
      approvedAt: isAutoApproved ? new Date() : null,
      createdAt: new Date(),
      teamName: user.teamName || null 
    };
    this.usersMap.set(id, newUser);
    return newUser;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const user = this.usersMap.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...userData };
    this.usersMap.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.usersMap.values());
  }

  // Transaction operations
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const id = this.nextIds.transactions++;
    const newTransaction: Transaction = {
      ...transaction,
      id,
      requestedAt: new Date(),
      processedAt: null,
      adminId: null,
      paymentMethod: transaction.paymentMethod || null,
      bankAccountId: transaction.bankAccountId || null,
      receiptImageUrl: transaction.receiptImageUrl || null,
      adminNotes: transaction.adminNotes || null
    };
    this.transactionsMap.set(id, newTransaction);
    return newTransaction;
  }

  async getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactionsMap.get(id);
  }

  async updateTransaction(id: number, transactionData: Partial<Transaction>): Promise<Transaction | undefined> {
    const transaction = this.transactionsMap.get(id);
    if (!transaction) return undefined;
    
    const updatedTransaction = { ...transaction, ...transactionData };
    this.transactionsMap.set(id, updatedTransaction);
    return updatedTransaction;
  }

  async getUserTransactions(userId: number): Promise<Transaction[]> {
    return Array.from(this.transactionsMap.values()).filter(
      (transaction) => transaction.userId === userId
    );
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactionsMap.values());
  }

  async getTransactionsByStatus(status: string): Promise<Transaction[]> {
    return Array.from(this.transactionsMap.values()).filter(
      (transaction) => transaction.status === status
    );
  }

  // Bank account operations
  async createBankAccount(bankAccount: InsertBankAccount): Promise<BankAccount> {
    const id = this.nextIds.bankAccounts++;
    const newBankAccount: BankAccount = {
      ...bankAccount,
      id,
      createdAt: new Date(),
      isDefault: bankAccount.isDefault ?? false,
      isAdmin: bankAccount.isAdmin ?? false
    };
    
    // If this is set as default, update any existing default accounts for this user
    if (newBankAccount.isDefault) {
      for (const account of this.bankAccountsMap.values()) {
        if (account.userId === newBankAccount.userId && account.isDefault) {
          account.isDefault = false;
          this.bankAccountsMap.set(account.id, account);
        }
      }
    }
    
    this.bankAccountsMap.set(id, newBankAccount);
    return newBankAccount;
  }

  async getBankAccount(id: number): Promise<BankAccount | undefined> {
    return this.bankAccountsMap.get(id);
  }

  async updateBankAccount(id: number, bankAccountData: Partial<BankAccount>): Promise<BankAccount | undefined> {
    const bankAccount = this.bankAccountsMap.get(id);
    if (!bankAccount) return undefined;
    
    const updatedBankAccount = { ...bankAccount, ...bankAccountData };
    
    // If this is being set as default, update any existing default accounts for this user
    if (updatedBankAccount.isDefault && !bankAccount.isDefault) {
      for (const account of this.bankAccountsMap.values()) {
        if (account.userId === updatedBankAccount.userId && account.id !== id && account.isDefault) {
          account.isDefault = false;
          this.bankAccountsMap.set(account.id, account);
        }
      }
    }
    
    this.bankAccountsMap.set(id, updatedBankAccount);
    return updatedBankAccount;
  }

  async deleteBankAccount(id: number): Promise<boolean> {
    return this.bankAccountsMap.delete(id);
  }

  async getUserBankAccounts(userId: number): Promise<BankAccount[]> {
    return Array.from(this.bankAccountsMap.values()).filter(
      (bankAccount) => bankAccount.userId === userId && !bankAccount.isAdmin
    );
  }

  async getAdminBankAccounts(): Promise<BankAccount[]> {
    return Array.from(this.bankAccountsMap.values()).filter(
      (bankAccount) => bankAccount.isAdmin
    );
  }

  // Rebate operations
  async createRebate(rebate: InsertRebate): Promise<Rebate> {
    const id = this.nextIds.rebates++;
    const newRebate: Rebate = {
      ...rebate,
      id,
      createdAt: new Date(),
      updatedAt: null
    };
    this.rebatesMap.set(id, newRebate);
    return newRebate;
  }

  async getRebate(id: number): Promise<Rebate | undefined> {
    return this.rebatesMap.get(id);
  }

  async updateRebate(id: number, rebateData: Partial<Rebate>): Promise<Rebate | undefined> {
    const rebate = this.rebatesMap.get(id);
    if (!rebate) return undefined;
    
    const updatedRebate = { 
      ...rebate, 
      ...rebateData,
      updatedAt: new Date()
    };
    this.rebatesMap.set(id, updatedRebate);
    return updatedRebate;
  }

  async deleteRebate(id: number): Promise<boolean> {
    return this.rebatesMap.delete(id);
  }

  async getUserRebate(userId: number): Promise<Rebate | undefined> {
    return Array.from(this.rebatesMap.values()).find(
      (rebate) => rebate.userId === userId
    );
  }

  async getAllRebates(): Promise<Rebate[]> {
    return Array.from(this.rebatesMap.values());
  }

  // Rebate summary operations
  async getRebatesSummary(userId: number): Promise<RebatesSummary | undefined> {
    const summary = Array.from(this.rebatesSummaryMap.values()).find(
      (summary) => summary.userId === userId
    );
    
    if (!summary) {
      // Create a new summary if one doesn't exist
      const id = this.nextIds.rebatesSummary++;
      const newSummary: RebatesSummary = {
        id,
        userId,
        rebatesGiven: "0",
        rebatesTaken: "0",
        rebatesReceivedFromCasino: "0",
        rebatesGivenToCasino: "0",
        updatedAt: new Date()
      };
      this.rebatesSummaryMap.set(id, newSummary);
      return newSummary;
    }
    
    return summary;
  }

  async updateRebatesSummary(userId: number, rebatesSummaryData: Partial<RebatesSummary>): Promise<RebatesSummary | undefined> {
    const summary = await this.getRebatesSummary(userId);
    if (!summary) return undefined;
    
    const updatedSummary = { 
      ...summary, 
      ...rebatesSummaryData,
      updatedAt: new Date()
    };
    this.rebatesSummaryMap.set(summary.id, updatedSummary);
    return updatedSummary;
  }

  async getAllRebatesSummaries(): Promise<RebatesSummary[]> {
    return Array.from(this.rebatesSummaryMap.values());
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const id = this.nextIds.notifications++;
    const newNotification: Notification = {
      ...notification,
      id,
      read: false,
      createdAt: new Date()
    };
    this.notificationsMap.set(id, newNotification);
    return newNotification;
  }

  async getNotification(id: number): Promise<Notification | undefined> {
    return this.notificationsMap.get(id);
  }

  async updateNotification(id: number, notificationData: Partial<Notification>): Promise<Notification | undefined> {
    const notification = this.notificationsMap.get(id);
    if (!notification) return undefined;
    
    const updatedNotification = { ...notification, ...notificationData };
    this.notificationsMap.set(id, updatedNotification);
    return updatedNotification;
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return Array.from(this.notificationsMap.values()).filter(
      (notification) => notification.userId === userId
    );
  }

  async markNotificationAsRead(id: number): Promise<boolean> {
    const notification = this.notificationsMap.get(id);
    if (!notification) return false;
    
    notification.read = true;
    this.notificationsMap.set(id, notification);
    return true;
  }

  // Admin shift operations
  async startAdminShift(adminShift: InsertAdminShift): Promise<AdminShift> {
    const id = this.nextIds.adminShifts++;
    const newAdminShift: AdminShift = {
      ...adminShift,
      id,
      startTime: new Date(),
      endTime: null,
      closingBalance: null,
      cashInHand: null,
      bankBalance: null,
      eWalletBalance: null,
      handoverNotes: null,
      backupFundAmount: null,
      ipAddress: null,
      location: null
    };
    this.adminShiftsMap.set(id, newAdminShift);
    return newAdminShift;
  }

  async endAdminShift(id: number, endData: { 
    endTime: Date; 
    closingBalance: number;
    cashInHand?: number;
    bankBalance?: number;
    eWalletBalance?: number;
    handoverNotes?: string; 
    backupFundAmount?: number 
  }): Promise<AdminShift | undefined> {
    const adminShift = this.adminShiftsMap.get(id);
    if (!adminShift) return undefined;
    
    const updatedAdminShift = { 
      ...adminShift, 
      ...endData,
      // Convert numeric values to strings to match the schema
      closingBalance: endData.closingBalance.toString(),
      cashInHand: endData.cashInHand?.toString() || null,
      bankBalance: endData.bankBalance?.toString() || null,
      eWalletBalance: endData.eWalletBalance?.toString() || null,
      backupFundAmount: endData.backupFundAmount?.toString() || adminShift.backupFundAmount
    };
    
    this.adminShiftsMap.set(id, updatedAdminShift);
    return updatedAdminShift;
  }

  async getAdminShift(id: number): Promise<AdminShift | undefined> {
    return this.adminShiftsMap.get(id);
  }

  async getAdminShifts(adminId: number): Promise<AdminShift[]> {
    return Array.from(this.adminShiftsMap.values()).filter(
      (adminShift) => adminShift.adminId === adminId
    );
  }

  // Expense operations
  async createExpense(expense: InsertExpense): Promise<Expense> {
    const id = this.nextIds.expenses++;
    const newExpense: Expense = {
      ...expense,
      id,
      date: new Date()
    };
    this.expensesMap.set(id, newExpense);
    return newExpense;
  }

  async getExpense(id: number): Promise<Expense | undefined> {
    return this.expensesMap.get(id);
  }

  async getAllExpenses(): Promise<Expense[]> {
    return Array.from(this.expensesMap.values());
  }

  // Commission operations
  async createCommission(commission: InsertCommission): Promise<Commission> {
    const id = this.nextIds.commissions++;
    const newCommission: Commission = {
      ...commission,
      id,
      date: new Date()
    };
    this.commissionsMap.set(id, newCommission);
    return newCommission;
  }

  async getCommission(id: number): Promise<Commission | undefined> {
    return this.commissionsMap.get(id);
  }

  async getAllCommissions(): Promise<Commission[]> {
    return Array.from(this.commissionsMap.values());
  }
  
  // Hierarchy info operations
  private hierarchyInfoMap: Map<number, HierarchyInfo> = new Map();
  private hierarchyRelationshipsMap: Map<number, HierarchyRelationship> = new Map();
  private rebateTransactionsMap: Map<number, RebateTransaction> = new Map();
  private nextHierarchyInfoId = 1;
  private nextHierarchyRelationshipId = 1;
  private nextRebateTransactionId = 1;

  // Hierarchy Info Methods
  async createHierarchyInfo(hierarchyInfo: InsertHierarchyInfo): Promise<HierarchyInfo> {
    const id = this.nextHierarchyInfoId++;
    
    const newHierarchyInfo: HierarchyInfo = {
      id,
      userId: hierarchyInfo.userId,
      casinoClientId: hierarchyInfo.casinoClientId,
      parentClientId: hierarchyInfo.parentClientId || null,
      hierarchyPath: hierarchyInfo.hierarchyPath || null,
      isAgent: hierarchyInfo.isAgent !== undefined ? hierarchyInfo.isAgent : true,
      managerUsername: hierarchyInfo.managerUsername,
      managerRole: hierarchyInfo.managerRole,
      managerClientId: null,
      hierarchyLevel: null,
      hierarchyPosition: null,
      hierarchyData: null,
      rebatePercentage: null,
      uplineRebatePercentage: null,
      downlineRebatePercentage: null,
      allowedRoles: null,
      authToken: hierarchyInfo.authToken || null,
      createdAt: new Date(),
      updatedAt: null,
      lastVerified: null
    };
    
    this.hierarchyInfoMap.set(id, newHierarchyInfo);
    return newHierarchyInfo;
  }

  async getHierarchyInfo(id: number): Promise<HierarchyInfo | undefined> {
    return this.hierarchyInfoMap.get(id);
  }

  async getUserHierarchyInfo(userId: number): Promise<HierarchyInfo | undefined> {
    return Array.from(this.hierarchyInfoMap.values()).find(info => info.userId === userId);
  }

  async updateHierarchyInfo(id: number, hierarchyInfoData: Partial<HierarchyInfo>): Promise<HierarchyInfo | undefined> {
    const hierarchyInfo = this.hierarchyInfoMap.get(id);
    if (!hierarchyInfo) {
      return undefined;
    }
    
    const updatedHierarchyInfo: HierarchyInfo = {
      ...hierarchyInfo,
      ...hierarchyInfoData,
      updatedAt: new Date()
    };
    
    this.hierarchyInfoMap.set(id, updatedHierarchyInfo);
    return updatedHierarchyInfo;
  }

  // Hierarchy Relationships Methods
  async createHierarchyRelationship(relationship: InsertHierarchyRelationship): Promise<HierarchyRelationship> {
    const id = this.nextHierarchyRelationshipId++;
    
    const newRelationship: HierarchyRelationship = {
      id,
      userId: relationship.userId,
      uplineUserId: relationship.uplineUserId || null,
      relationshipLevel: relationship.relationshipLevel,
      rebateSharePercentage: relationship.rebateSharePercentage || null,
      createdAt: new Date(),
      updatedAt: null
    };
    
    this.hierarchyRelationshipsMap.set(id, newRelationship);
    return newRelationship;
  }

  async getHierarchyRelationship(id: number): Promise<HierarchyRelationship | undefined> {
    return this.hierarchyRelationshipsMap.get(id);
  }

  async getUserHierarchyRelationships(userId: number): Promise<HierarchyRelationship[]> {
    return Array.from(this.hierarchyRelationshipsMap.values())
      .filter(relationship => relationship.userId === userId);
  }

  async getUserUplines(userId: number): Promise<HierarchyRelationship[]> {
    return Array.from(this.hierarchyRelationshipsMap.values())
      .filter(relationship => relationship.userId === userId)
      .sort((a, b) => a.relationshipLevel - b.relationshipLevel);
  }

  async getUserDownlines(uplineUserId: number): Promise<HierarchyRelationship[]> {
    return Array.from(this.hierarchyRelationshipsMap.values())
      .filter(relationship => relationship.uplineUserId === uplineUserId)
      .sort((a, b) => a.relationshipLevel - b.relationshipLevel);
  }

  async updateHierarchyRelationship(id: number, data: Partial<HierarchyRelationship>): Promise<HierarchyRelationship | undefined> {
    const relationship = this.hierarchyRelationshipsMap.get(id);
    if (!relationship) return undefined;
    
    const updated: HierarchyRelationship = {
      ...relationship,
      ...data,
      updatedAt: new Date()
    };
    
    this.hierarchyRelationshipsMap.set(id, updated);
    return updated;
  }

  // Rebate Transactions Methods
  async createRebateTransaction(transaction: InsertRebateTransaction): Promise<RebateTransaction> {
    const id = this.nextRebateTransactionId++;
    
    const newTransaction: RebateTransaction = {
      id,
      status: transaction.status,
      amount: transaction.amount,
      percentage: transaction.percentage,
      fromUserId: transaction.fromUserId,
      toUserId: transaction.toUserId,
      calculatedFrom: transaction.calculatedFrom,
      notes: transaction.notes || null,
      transactionDate: new Date(),
      settledDate: null
    };
    
    this.rebateTransactionsMap.set(id, newTransaction);
    return newTransaction;
  }

  async getRebateTransaction(id: number): Promise<RebateTransaction | undefined> {
    return this.rebateTransactionsMap.get(id);
  }

  async getUserRebateTransactionsReceived(userId: number): Promise<RebateTransaction[]> {
    return Array.from(this.rebateTransactionsMap.values())
      .filter(transaction => transaction.toUserId === userId)
      .sort((a, b) => b.transactionDate.getTime() - a.transactionDate.getTime());
  }

  async getUserRebateTransactionsSent(userId: number): Promise<RebateTransaction[]> {
    return Array.from(this.rebateTransactionsMap.values())
      .filter(transaction => transaction.fromUserId === userId)
      .sort((a, b) => b.transactionDate.getTime() - a.transactionDate.getTime());
  }

  async updateRebateTransaction(id: number, data: Partial<RebateTransaction>): Promise<RebateTransaction | undefined> {
    const transaction = this.rebateTransactionsMap.get(id);
    if (!transaction) return undefined;
    
    const updated: RebateTransaction = {
      ...transaction,
      ...data
    };
    
    this.rebateTransactionsMap.set(id, updated);
    return updated;
  }

  async settleRebateTransaction(id: number): Promise<RebateTransaction | undefined> {
    const transaction = this.rebateTransactionsMap.get(id);
    if (!transaction) return undefined;
    
    const updated: RebateTransaction = {
      ...transaction,
      status: "completed",
      settledDate: new Date()
    };
    
    this.rebateTransactionsMap.set(id, updated);
    return updated;
  }
  
  // User balance operations
  private userBalancesMap: Map<number, UserBalance> = new Map();
  private nextUserBalanceId = 1;
  
  async getUserBalance(userId: number): Promise<UserBalance | undefined> {
    return this.userBalancesMap.get(userId);
  }
  
  async createUserBalance(data: InsertUserBalance): Promise<UserBalance> {
    const id = this.nextUserBalanceId++;
    
    // Ensure all required fields are present
    const newBalance: UserBalance = {
      id,
      userId: data.userId,
      currentBalance: data.currentBalance || "0",
      pendingDeposits: data.pendingDeposits || "0", 
      pendingWithdrawals: data.pendingWithdrawals || "0",
      totalDeposited: data.totalDeposited || "0",
      totalWithdrawn: data.totalWithdrawn || "0",
      lastUpdated: new Date()
    };
    
    this.userBalancesMap.set(data.userId, newBalance);
    return newBalance;
  }
  
  async updateUserBalance(userId: number, data: Partial<InsertUserBalance>): Promise<UserBalance> {
    const balance = this.userBalancesMap.get(userId);
    
    if (!balance) {
      return this.createUserBalance({
        userId,
        currentBalance: data.currentBalance || "0",
        pendingDeposits: data.pendingDeposits || "0", 
        pendingWithdrawals: data.pendingWithdrawals || "0",
        totalDeposited: data.totalDeposited || "0",
        totalWithdrawn: data.totalWithdrawn || "0"
      });
    }
    
    const updated: UserBalance = {
      ...balance,
      ...data,
      lastUpdated: new Date()
    };
    
    this.userBalancesMap.set(userId, updated);
    return updated;
  }
  
  async incrementUserBalance(userId: number, amount: number): Promise<UserBalance> {
    const balance = this.userBalancesMap.get(userId);
    
    if (!balance) {
      return this.createUserBalance({
        userId,
        currentBalance: amount.toString(),
        pendingDeposits: "0",
        pendingWithdrawals: "0",
        totalDeposited: amount > 0 ? amount.toString() : "0",
        totalWithdrawn: amount < 0 ? Math.abs(amount).toString() : "0"
      });
    }
    
    const currentBalance = parseFloat(balance.currentBalance.toString()) + amount;
    const totalDeposited = amount > 0 
      ? parseFloat(balance.totalDeposited.toString()) + amount 
      : balance.totalDeposited;
    const totalWithdrawn = amount < 0 
      ? parseFloat(balance.totalWithdrawn.toString()) + Math.abs(amount) 
      : balance.totalWithdrawn;
    
    return this.updateUserBalance(userId, {
      currentBalance: currentBalance.toString(),
      totalDeposited: totalDeposited.toString(),
      totalWithdrawn: totalWithdrawn.toString()
    });
  }
  
  async decrementUserBalance(userId: number, amount: number): Promise<UserBalance> {
    return this.incrementUserBalance(userId, -amount);
  }
  
  async hasEnoughBalance(userId: number, amount: number): Promise<boolean> {
    const balance = this.userBalancesMap.get(userId);
    
    if (!balance) {
      return false;
    }
    
    const currentBalance = parseFloat(balance.currentBalance.toString());
    return currentBalance >= amount;
  }
  
  async getUplineRebateImpact(
    userId: number, 
    amount: number, 
    type: "deposit" | "withdrawal"
  ): Promise<{uplineUserId: number, rebateAmount: number, hasEnoughBalance: boolean}[]> {
    // Get all uplines for the user
    const uplineRelationships = await this.getUserUplines(userId);
    
    // Calculate rebate impact for each upline
    const rebateImpacts = await Promise.all(
      uplineRelationships.map(async (rel) => {
        // Get rebate percentage for this relationship
        const rebatePercentage = rel.rebateSharePercentage || 0;
        
        // Calculate rebate amount
        const rebateAmount = amount * (rebatePercentage / 100);
        
        // For withdrawals, check if the upline has enough balance
        let hasEnoughBalance = true;
        if (type === "withdrawal") {
          hasEnoughBalance = await this.hasEnoughBalance(rel.uplineUserId, rebateAmount);
        }
        
        return {
          uplineUserId: rel.uplineUserId,
          rebateAmount,
          hasEnoughBalance
        };
      })
    );
    
    return rebateImpacts;
  }
}

export class DatabaseStorage implements IStorage {
  // Payment methods operations
  async getEnabledPaymentMethods(): Promise<string[]> {
    // In a full implementation, this would fetch from a database table
    // For now, return a default set of payment methods
    return ['direct_gateway', 'gcash', 'paymaya', 'bdo', 'bpi', 'metrobank'];
  }

  async updateEnabledPaymentMethods(methodIds: string[]): Promise<boolean> {
    // In a full implementation, this would update a database table
    // For now, just return success
    console.log('Updated enabled payment methods to:', methodIds);
    return true;
  }
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Set default approval status
    // Owner, admin, and loader are auto-approved
    const isAutoApproved = ['owner', 'admin', 'super_admin', 'loader'].includes(insertUser.role);
    
    // Add approval fields to the insert data
    const userData = {
      ...insertUser,
      isApproved: isAutoApproved
    };
    
    const [user] = await db.insert(users).values(userData).returning();
    
    // If auto-approved, update the approval information
    if (isAutoApproved) {
      const [updatedUser] = await db
        .update(users)
        .set({
          approvedBy: user.id, // Self-approval for admin roles
          approvedAt: new Date()
        })
        .where(eq(users.id, user.id))
        .returning();
      return updatedUser;
    }
    
    return user;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return updatedUser || undefined;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // Transaction operations
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        ...transaction,
        requestedAt: new Date(),
        processedAt: null
      })
      .returning();
    return newTransaction;
  }

  async getTransaction(id: number): Promise<Transaction | undefined> {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async updateTransaction(id: number, transactionData: Partial<Transaction>): Promise<Transaction | undefined> {
    const [updatedTransaction] = await db
      .update(transactions)
      .set(transactionData)
      .where(eq(transactions.id, id))
      .returning();
    return updatedTransaction || undefined;
  }

  async getUserTransactions(userId: number): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions);
  }

  async getTransactionsByStatus(status: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.status, status));
  }

  // Bank account operations
  async createBankAccount(bankAccount: InsertBankAccount): Promise<BankAccount> {
    // If this is set as default, update any existing default accounts for this user
    if (bankAccount.isDefault) {
      await db
        .update(bankAccounts)
        .set({ isDefault: false })
        .where(
          and(
            eq(bankAccounts.userId, bankAccount.userId),
            eq(bankAccounts.isDefault, true)
          )
        );
    }

    const [newBankAccount] = await db
      .insert(bankAccounts)
      .values({
        ...bankAccount,
        createdAt: new Date()
      })
      .returning();
    
    return newBankAccount;
  }

  async getBankAccount(id: number): Promise<BankAccount | undefined> {
    const [bankAccount] = await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.id, id));
    return bankAccount || undefined;
  }

  async updateBankAccount(id: number, bankAccountData: Partial<BankAccount>): Promise<BankAccount | undefined> {
    // If this is being set as default, update any existing default accounts for this user
    const [currentAccount] = await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.id, id));
    
    if (currentAccount && bankAccountData.isDefault === true && !currentAccount.isDefault) {
      await db
        .update(bankAccounts)
        .set({ isDefault: false })
        .where(
          and(
            eq(bankAccounts.userId, currentAccount.userId),
            eq(bankAccounts.isDefault, true),
            not(eq(bankAccounts.id, id))
          )
        );
    }

    const [updatedBankAccount] = await db
      .update(bankAccounts)
      .set(bankAccountData)
      .where(eq(bankAccounts.id, id))
      .returning();
    
    return updatedBankAccount || undefined;
  }

  async deleteBankAccount(id: number): Promise<boolean> {
    const result = await db
      .delete(bankAccounts)
      .where(eq(bankAccounts.id, id))
      .returning();
    return result.length > 0;
  }

  async getUserBankAccounts(userId: number): Promise<BankAccount[]> {
    return await db
      .select()
      .from(bankAccounts)
      .where(
        and(
          eq(bankAccounts.userId, userId),
          eq(bankAccounts.isAdmin, false)
        )
      );
  }

  async getAdminBankAccounts(): Promise<BankAccount[]> {
    return await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.isAdmin, true));
  }

  // Rebate operations
  async createRebate(rebate: InsertRebate): Promise<Rebate> {
    const [newRebate] = await db
      .insert(rebates)
      .values({
        ...rebate,
        createdAt: new Date(),
        updatedAt: null
      })
      .returning();
    return newRebate;
  }

  async getRebate(id: number): Promise<Rebate | undefined> {
    const [rebate] = await db
      .select()
      .from(rebates)
      .where(eq(rebates.id, id));
    return rebate || undefined;
  }

  async updateRebate(id: number, rebateData: Partial<Rebate>): Promise<Rebate | undefined> {
    const [updatedRebate] = await db
      .update(rebates)
      .set({
        ...rebateData,
        updatedAt: new Date()
      })
      .where(eq(rebates.id, id))
      .returning();
    return updatedRebate || undefined;
  }

  async deleteRebate(id: number): Promise<boolean> {
    const result = await db
      .delete(rebates)
      .where(eq(rebates.id, id))
      .returning();
    return result.length > 0;
  }

  async getUserRebate(userId: number): Promise<Rebate | undefined> {
    const [rebate] = await db
      .select()
      .from(rebates)
      .where(eq(rebates.userId, userId));
    return rebate || undefined;
  }

  async getAllRebates(): Promise<Rebate[]> {
    return await db.select().from(rebates);
  }

  // Rebate summary operations
  async getRebatesSummary(userId: number): Promise<RebatesSummary | undefined> {
    const [summary] = await db
      .select()
      .from(rebatesSummary)
      .where(eq(rebatesSummary.userId, userId));
    
    if (!summary) {
      // Create a new summary if one doesn't exist
      const [newSummary] = await db
        .insert(rebatesSummary)
        .values({
          userId,
          rebatesGiven: "0",
          rebatesTaken: "0",
          rebatesReceivedFromCasino: "0",
          rebatesGivenToCasino: "0",
          updatedAt: new Date()
        })
        .returning();
      return newSummary;
    }
    
    return summary;
  }

  async updateRebatesSummary(userId: number, summaryData: Partial<RebatesSummary>): Promise<RebatesSummary | undefined> {
    // Check if summary exists
    const [summary] = await db
      .select()
      .from(rebatesSummary)
      .where(eq(rebatesSummary.userId, userId));
    
    if (!summary) {
      // Create a new summary with the provided data
      const [newSummary] = await db
        .insert(rebatesSummary)
        .values({
          userId,
          rebatesGiven: "0",
          rebatesTaken: "0",
          rebatesReceivedFromCasino: "0",
          rebatesGivenToCasino: "0",
          ...summaryData,
          updatedAt: new Date()
        })
        .returning();
      return newSummary;
    }
    
    // Update existing summary
    const [updatedSummary] = await db
      .update(rebatesSummary)
      .set({
        ...summaryData,
        updatedAt: new Date()
      })
      .where(eq(rebatesSummary.userId, userId))
      .returning();
    
    return updatedSummary || undefined;
  }

  async getAllRebatesSummaries(): Promise<RebatesSummary[]> {
    return await db.select().from(rebatesSummary);
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values({
        ...notification,
        read: false,
        createdAt: new Date()
      })
      .returning();
    return newNotification;
  }

  async getNotification(id: number): Promise<Notification | undefined> {
    const [notification] = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id));
    return notification || undefined;
  }

  async updateNotification(id: number, notificationData: Partial<Notification>): Promise<Notification | undefined> {
    const [updatedNotification] = await db
      .update(notifications)
      .set(notificationData)
      .where(eq(notifications.id, id))
      .returning();
    return updatedNotification || undefined;
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId));
  }

  async markNotificationAsRead(id: number): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();
    return result.length > 0;
  }

  // Admin shift operations
  async startAdminShift(adminShift: InsertAdminShift): Promise<AdminShift> {
    const [newAdminShift] = await db
      .insert(adminShifts)
      .values({
        ...adminShift,
        startTime: new Date(),
        endTime: null
      })
      .returning();
    return newAdminShift;
  }

  async endAdminShift(id: number, endData: { 
    endTime: Date; 
    closingBalance: number;
    cashInHand?: number;
    bankBalance?: number;
    eWalletBalance?: number;
    handoverNotes?: string; 
    backupFundAmount?: number 
  }): Promise<AdminShift | undefined> {
    const [updatedAdminShift] = await db
      .update(adminShifts)
      .set({ 
        endTime: endData.endTime,
        closingBalance: endData.closingBalance.toString(),
        cashInHand: endData.cashInHand?.toString() || null,
        bankBalance: endData.bankBalance?.toString() || null,
        eWalletBalance: endData.eWalletBalance?.toString() || null,
        handoverNotes: endData.handoverNotes || null,
        backupFundAmount: endData.backupFundAmount?.toString() || null
      })
      .where(eq(adminShifts.id, id))
      .returning();
    
    return updatedAdminShift || undefined;
  }

  async getAdminShift(id: number): Promise<AdminShift | undefined> {
    const [adminShift] = await db
      .select()
      .from(adminShifts)
      .where(eq(adminShifts.id, id));
    return adminShift || undefined;
  }

  async getAdminShifts(adminId: number): Promise<AdminShift[]> {
    return await db
      .select()
      .from(adminShifts)
      .where(eq(adminShifts.adminId, adminId));
  }

  // Expense operations
  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db
      .insert(expenses)
      .values({
        ...expense,
        date: new Date()
      })
      .returning();
    return newExpense;
  }

  async getExpense(id: number): Promise<Expense | undefined> {
    const [expense] = await db
      .select()
      .from(expenses)
      .where(eq(expenses.id, id));
    return expense || undefined;
  }

  async getAllExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses);
  }

  // Commission operations
  async createCommission(commission: InsertCommission): Promise<Commission> {
    const [newCommission] = await db
      .insert(commissions)
      .values({
        ...commission,
        date: new Date()
      })
      .returning();
    return newCommission;
  }

  async getCommission(id: number): Promise<Commission | undefined> {
    const [commission] = await db
      .select()
      .from(commissions)
      .where(eq(commissions.id, id));
    return commission || undefined;
  }

  async getAllCommissions(): Promise<Commission[]> {
    return await db.select().from(commissions);
  }
  
  // Hierarchy info operations
  async createHierarchyInfo(hierarchyInfoData: InsertHierarchyInfo): Promise<HierarchyInfo> {
    const [newInfo] = await db.insert(hierarchyInfo).values(hierarchyInfoData).returning();
    return newInfo;
  }
  
  async getHierarchyInfo(id: number): Promise<HierarchyInfo | undefined> {
    const [info] = await db.select().from(hierarchyInfo).where(eq(hierarchyInfo.id, id));
    return info || undefined;
  }
  
  async getUserHierarchyInfo(userId: number): Promise<HierarchyInfo | undefined> {
    const [info] = await db.select().from(hierarchyInfo).where(eq(hierarchyInfo.userId, userId));
    return info || undefined;
  }
  
  async updateHierarchyInfo(id: number, hierarchyInfoData: Partial<HierarchyInfo>): Promise<HierarchyInfo | undefined> {
    const updateData = {
      ...hierarchyInfoData,
      updatedAt: new Date()
    };
    
    const [updated] = await db
      .update(hierarchyInfo)
      .set(updateData)
      .where(eq(hierarchyInfo.id, id))
      .returning();
      
    return updated || undefined;
  }
  
  // Hierarchy Relationships Methods
  async createHierarchyRelationship(relationship: InsertHierarchyRelationship): Promise<HierarchyRelationship> {
    const [newRelationship] = await db.insert(hierarchyRelationships).values(relationship).returning();
    return newRelationship;
  }

  async getHierarchyRelationship(id: number): Promise<HierarchyRelationship | undefined> {
    const [relationship] = await db.select().from(hierarchyRelationships).where(eq(hierarchyRelationships.id, id));
    return relationship || undefined;
  }

  async getUserHierarchyRelationships(userId: number): Promise<HierarchyRelationship[]> {
    return await db.select().from(hierarchyRelationships).where(eq(hierarchyRelationships.userId, userId));
  }

  async getUserUplines(userId: number): Promise<HierarchyRelationship[]> {
    return await db
      .select()
      .from(hierarchyRelationships)
      .where(eq(hierarchyRelationships.userId, userId))
      .orderBy(hierarchyRelationships.relationshipLevel);
  }

  async getUserDownlines(uplineUserId: number): Promise<HierarchyRelationship[]> {
    return await db
      .select()
      .from(hierarchyRelationships)
      .where(eq(hierarchyRelationships.uplineUserId, uplineUserId))
      .orderBy(hierarchyRelationships.relationshipLevel);
  }

  async updateHierarchyRelationship(id: number, data: Partial<HierarchyRelationship>): Promise<HierarchyRelationship | undefined> {
    const updateData = {
      ...data,
      updatedAt: new Date()
    };
    
    const [updated] = await db
      .update(hierarchyRelationships)
      .set(updateData)
      .where(eq(hierarchyRelationships.id, id))
      .returning();
      
    return updated || undefined;
  }

  // Rebate Transactions Methods
  async createRebateTransaction(transaction: InsertRebateTransaction): Promise<RebateTransaction> {
    const [newTransaction] = await db.insert(rebateTransactions).values(transaction).returning();
    return newTransaction;
  }

  async getRebateTransaction(id: number): Promise<RebateTransaction | undefined> {
    const [transaction] = await db.select().from(rebateTransactions).where(eq(rebateTransactions.id, id));
    return transaction || undefined;
  }

  async getUserRebateTransactionsReceived(userId: number): Promise<RebateTransaction[]> {
    return await db
      .select()
      .from(rebateTransactions)
      .where(eq(rebateTransactions.toUserId, userId))
      .orderBy(sql`${rebateTransactions.transactionDate} DESC`);
  }
  
  // User balance operations
  async getUserBalance(userId: number): Promise<UserBalance | undefined> {
    const [balance] = await db
      .select()
      .from(userBalances)
      .where(eq(userBalances.userId, userId));
    
    return balance || undefined;
  }
  
  async createUserBalance(data: InsertUserBalance): Promise<UserBalance> {
    const [balance] = await db
      .insert(userBalances)
      .values(data)
      .returning();
    
    return balance;
  }
  
  async updateUserBalance(userId: number, data: Partial<InsertUserBalance>): Promise<UserBalance> {
    const [updated] = await db
      .update(userBalances)
      .set({
        ...data,
        lastUpdated: new Date()
      })
      .where(eq(userBalances.userId, userId))
      .returning();
    
    // If no balance exists yet, create it
    if (!updated) {
      return await this.createUserBalance({
        userId,
        currentBalance: data.currentBalance || "0",
        pendingDeposits: data.pendingDeposits || "0",
        pendingWithdrawals: data.pendingWithdrawals || "0",
        totalDeposited: data.totalDeposited || "0",
        totalWithdrawn: data.totalWithdrawn || "0"
      });
    }
    
    return updated;
  }
  
  async incrementUserBalance(userId: number, amount: number): Promise<UserBalance> {
    const balance = await this.getUserBalance(userId);
    
    if (!balance) {
      return await this.createUserBalance({
        userId,
        currentBalance: amount.toString(),
        pendingDeposits: "0",
        pendingWithdrawals: "0",
        totalDeposited: amount > 0 ? amount.toString() : "0",
        totalWithdrawn: amount < 0 ? Math.abs(amount).toString() : "0"
      });
    }
    
    const currentBalance = parseFloat(balance.currentBalance.toString()) + amount;
    const totalDeposited = amount > 0 
      ? parseFloat(balance.totalDeposited.toString()) + amount 
      : balance.totalDeposited;
    const totalWithdrawn = amount < 0 
      ? parseFloat(balance.totalWithdrawn.toString()) + Math.abs(amount) 
      : balance.totalWithdrawn;
    
    return await this.updateUserBalance(userId, {
      currentBalance: currentBalance.toString(),
      totalDeposited: totalDeposited.toString(),
      totalWithdrawn: totalWithdrawn.toString()
    });
  }
  
  async decrementUserBalance(userId: number, amount: number): Promise<UserBalance> {
    // Just use incrementUserBalance with a negative amount
    return await this.incrementUserBalance(userId, -amount);
  }
  
  async hasEnoughBalance(userId: number, amount: number): Promise<boolean> {
    try {
      const balance = await this.getUserBalance(userId);
      
      if (!balance) {
        return false;
      }
      
      const currentBalance = parseFloat(balance.currentBalance.toString());
      
      // Validate the amount is a valid number
      if (isNaN(amount) || amount < 0) {
        console.warn(`Invalid amount provided to hasEnoughBalance: ${amount}`);
        return false;
      }
      
      // Validate the current balance is a valid number
      if (isNaN(currentBalance)) {
        console.warn(`Invalid current balance for user ${userId}: ${balance.currentBalance}`);
        return false;
      }
      
      return currentBalance >= amount;
    } catch (error) {
      console.error(`Error checking balance for user ${userId}:`, error);
      return false;
    }
  }
  
  async getUplineRebateImpact(
    userId: number, 
    amount: number, 
    type: "deposit" | "withdrawal"
  ): Promise<{uplineUserId: number, rebateAmount: number, hasEnoughBalance: boolean}[]> {
    // Get all uplines for the user
    const uplineRelationships = await this.getUserUplines(userId);
    
    // Calculate rebate impact for each upline
    const rebateImpacts = await Promise.all(
      uplineRelationships.map(async (rel) => {
        // Get rebate percentage for this relationship
        const rebatePercentage = rel.rebateSharePercentage || 0;
        
        // Calculate rebate amount
        const rebateAmount = amount * (rebatePercentage / 100);
        
        // For withdrawals, check if the upline has enough balance
        let hasEnoughBalance = true;
        if (type === "withdrawal") {
          hasEnoughBalance = await this.hasEnoughBalance(rel.uplineUserId, rebateAmount);
        }
        
        return {
          uplineUserId: rel.uplineUserId,
          rebateAmount,
          hasEnoughBalance
        };
      })
    );
    
    return rebateImpacts;
  }

  async getUserRebateTransactionsSent(userId: number): Promise<RebateTransaction[]> {
    return await db
      .select()
      .from(rebateTransactions)
      .where(eq(rebateTransactions.fromUserId, userId))
      .orderBy(sql`${rebateTransactions.transactionDate} DESC`);
  }

  async updateRebateTransaction(id: number, data: Partial<RebateTransaction>): Promise<RebateTransaction | undefined> {
    const [updated] = await db
      .update(rebateTransactions)
      .set(data)
      .where(eq(rebateTransactions.id, id))
      .returning();
      
    return updated || undefined;
  }

  async settleRebateTransaction(id: number): Promise<RebateTransaction | undefined> {
    const [settled] = await db
      .update(rebateTransactions)
      .set({
        status: "completed",
        settledDate: new Date()
      })
      .where(eq(rebateTransactions.id, id))
      .returning();
      
    return settled || undefined;
  }
}

// Export the database storage instance
export const storage = new DatabaseStorage();
