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
  type InsertCommission
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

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
  
  // Session store
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private usersMap: Map<number, User>;
  private transactionsMap: Map<number, Transaction>;
  private bankAccountsMap: Map<number, BankAccount>;
  private rebatesMap: Map<number, Rebate>;
  private rebatesSummaryMap: Map<number, RebatesSummary>;
  private notificationsMap: Map<number, Notification>;
  private adminShiftsMap: Map<number, AdminShift>;
  private expensesMap: Map<number, Expense>;
  private commissionsMap: Map<number, Commission>;
  
  sessionStore: session.SessionStore;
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
    const newUser: User = { 
      ...user, 
      id, 
      createdAt: new Date() 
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
      processedAt: null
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
      createdAt: new Date()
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
      endTime: null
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
}

export const storage = new MemStorage();
