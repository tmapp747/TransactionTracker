import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { MetricCard } from "@/components/dashboard/metric-card";
import { TransactionDistribution } from "@/components/dashboard/transaction-distribution";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { RebatesSummary } from "@/components/rebates/rebates-summary";
import { BankAccountCard } from "@/components/banking/bank-account-card";
import { TransactionModal } from "@/components/transactions/transaction-modal";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { BalanceCard } from "@/components/balance/balance-card";
import { BalanceHistoryModal } from "@/components/balance/balance-history-modal";
import { Button } from "@/components/ui/button";
import { 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Clock, 
  Users,
  Plus
} from "lucide-react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Transaction, User, BankAccount, RebatesSummary as RebatesSummaryType } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [currentTransactionPage, setCurrentTransactionPage] = useState(1);
  const [transactionFilter, setTransactionFilter] = useState("all");
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showBalanceHistory, setShowBalanceHistory] = useState(false);
  const [previousTransactionCount, setPreviousTransactionCount] = useState(0);
  const transactionPageSize = 5;

  // Fetch transactions with real-time polling for admin
  const { data: transactions = [] } = useQuery<Transaction[], Error>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
    refetchInterval: user?.role === "admin" ? 5000 : 30000, // Admin polls every 5 seconds, others every 30 seconds
    refetchIntervalInBackground: true,
  });

  // Fetch users (needed for displaying user details in transactions)
  const { data: users = [] } = useQuery<User[], Error>({
    queryKey: ["/api/users"],
    enabled: !!user && user?.role === "admin",
  });

  // Fetch bank accounts (needed for payment methods card)
  const { data: bankAccounts = [] } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts", { isAdmin: true }],
    enabled: !!user,
  });

  // Fetch rebates summaries (for admin dashboard)
  const { data: rebatesSummaries = [] } = useQuery<RebatesSummaryType[], Error>({
    queryKey: ["/api/rebates-summary"],
    enabled: !!user && user?.role === "admin",
  });

  // Prepare metrics data
  const totalDeposits = transactions
    .filter(t => t.type === "deposit")
    .reduce((sum, t) => sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount), 0);

  const totalWithdrawals = transactions
    .filter(t => t.type === "withdrawal")
    .reduce((sum, t) => sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount), 0);

  const pendingTransactions = transactions.filter(t => t.status === "pending").length;

  // Real-time notification effect for admin users
  useEffect(() => {
    if (user?.role === "admin" && transactions.length > 0) {
      // Check if there are new transactions since last count
      if (previousTransactionCount > 0 && transactions.length > previousTransactionCount) {
        const newTransactions = transactions.slice(0, transactions.length - previousTransactionCount);
        const newPlayerTransactions = newTransactions.filter(t => {
          const transactionUser = users.find(u => u.id === t.userId);
          return transactionUser && transactionUser.role === "player";
        });

        if (newPlayerTransactions.length > 0) {
          // Show notification for new player transactions
          newPlayerTransactions.forEach(transaction => {
            const transactionUser = users.find(u => u.id === transaction.userId);
            toast({
              title: "New Transaction Request",
              description: `${transactionUser?.fullname || 'A player'} submitted a ${transaction.type} request for ₱${parseFloat(transaction.amount.toString()).toLocaleString()}`,
              duration: 8000,
            });
          });

          // Play notification sound (optional)
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DvvWo+BjOD1fPVfzAHL2+9+LmmOgYk');
            audio.volume = 0.3;
            audio.play().catch(() => {}); // Ignore audio errors
          } catch (error) {
            // Ignore audio errors
          }
        }
      }
      
      // Update the previous count
      setPreviousTransactionCount(transactions.length);
    }
  }, [transactions, previousTransactionCount, user, users, toast]);

  // Filter transactions based on the selected filter
  const filteredTransactions = transactions.filter(transaction => {
    if (transactionFilter === "all") return true;
    if (transactionFilter === "deposit" || transactionFilter === "withdrawal") {
      return transaction.type === transactionFilter;
    }
    return transaction.status === transactionFilter;
  });

  // Pagination for transactions
  const paginatedTransactions = filteredTransactions
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
    .slice((currentTransactionPage - 1) * transactionPageSize, currentTransactionPage * transactionPageSize);

  // Prepare transaction distribution data
  const transactionDistributionData = [
    {
      name: "Deposits",
      value: Math.round((totalDeposits / (totalDeposits + totalWithdrawals || 1)) * 100),
      amount: "₱" + totalDeposits.toLocaleString(),
      color: "hsl(var(--primary))",
    },
    {
      name: "Withdrawals",
      value: Math.round((totalWithdrawals / (totalDeposits + totalWithdrawals || 1)) * 100),
      amount: "₱" + totalWithdrawals.toLocaleString(),
      color: "hsl(var(--accent-500))",
    },
  ];

  // Prepare recent activity data
  const recentActivity = transactions
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
    .slice(0, 4)
    .map(transaction => {
      const actionUser = users.find(u => u.id === transaction.userId);
      const userName = actionUser ? actionUser.fullname : "Unknown User";
      const isHighlighted = `<span class="font-medium text-primary">${userName}</span>`;

      let type: "approved" | "rejected" | "user_registered" | "bank_added";
      let message: string;

      if (transaction.status === "approved") {
        type = "approved";
        message = `${transaction.type === "deposit" ? "Deposit" : "Withdrawal"} approved for ${isHighlighted}`;
      } else if (transaction.status === "rejected") {
        type = "rejected";
        message = `${transaction.type === "deposit" ? "Deposit" : "Withdrawal"} request rejected for ${isHighlighted}`;
      } else {
        type = "bank_added";
        message = `New ${transaction.type === "deposit" ? "deposit" : "withdrawal"} request from ${isHighlighted}`;
      }

      return {
        id: transaction.id,
        type,
        message,
        time: getRelativeTime(transaction.requestedAt),
      };
    });

  // Helper function to get relative time
  function getRelativeTime(date: Date | string) {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
    } else {
      return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
    }
  }

  const handleTransactionFormClose = () => {
    setShowTransactionForm(false);
  };

  const handleTransactionFilter = (value: string) => {
    setTransactionFilter(value);
    setCurrentTransactionPage(1);
  };

  const handleReviewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
  };

  const handleTransactionModalClose = () => {
    setSelectedTransaction(null);
  };

  // Sort rebates summaries by rebates balance (given - taken)
  const topAgentsByRebates = rebatesSummaries
    .map(summary => {
      const user = users.find(u => u.id === summary.userId);
      const rebatesGiven = parseFloat(summary.rebatesGiven);
      const rebatesTaken = parseFloat(summary.rebatesTaken);
      
      return {
        ...summary,
        user,
        balance: rebatesGiven - rebatesTaken,
      };
    })
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5);

  return (
    <Layout title="Transaction Dashboard">
      {/* Dashboard metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Total Deposits"
          value={`₱${totalDeposits.toLocaleString()}`}
          icon={<ArrowDownCircle className="h-5 w-5" />}
          iconBgColor="bg-primary-50"
          iconColor="text-primary"
          changeValue="12.5%"
          changeDirection="up"
          changeText="from last week"
          chartComponent={
            <div className="h-12 w-24 bg-primary-50 rounded-md flex items-center justify-center">
              <div className="w-16 h-6 bg-primary-100 rounded relative overflow-hidden">
                <div className="absolute bottom-0 left-0 h-5 w-full bg-primary rounded-sm"></div>
              </div>
            </div>
          }
        />

        <MetricCard
          title="Total Withdrawals"
          value={`₱${totalWithdrawals.toLocaleString()}`}
          icon={<ArrowUpCircle className="h-5 w-5" />}
          iconBgColor="bg-accent-400 bg-opacity-20"
          iconColor="text-accent-600"
          changeValue="8.3%"
          changeDirection="down"
          changeText="from last week"
          chartComponent={
            <div className="h-12 w-24 bg-accent-400 bg-opacity-10 rounded-md flex items-center justify-center">
              <div className="w-16 h-6 bg-accent-400 bg-opacity-20 rounded relative overflow-hidden">
                <div className="absolute bottom-0 left-0 h-4 w-full bg-accent-600 rounded-sm"></div>
              </div>
            </div>
          }
        />

        <MetricCard
          title="Pending Transactions"
          value={pendingTransactions.toString()}
          icon={<Clock className="h-5 w-5" />}
          iconBgColor="bg-warning bg-opacity-20"
          iconColor="text-warning"
          changeValue="5"
          changeDirection="up"
          changeText="new in last hour"
          chartComponent={
            <div className="h-12 w-24 bg-warning bg-opacity-10 rounded-md flex items-center justify-center">
              <div className="w-16 h-6 bg-warning bg-opacity-20 rounded relative overflow-hidden">
                <div className="absolute bottom-0 left-0 h-3 w-full bg-warning rounded-sm"></div>
              </div>
            </div>
          }
        />

        <MetricCard
          title="Total Users"
          value={users.length.toString()}
          icon={<Users className="h-5 w-5" />}
          iconBgColor="bg-success bg-opacity-20"
          iconColor="text-success"
          changeValue="24"
          changeDirection="up"
          changeText="new this week"
          chartComponent={
            <div className="h-12 w-24 bg-success bg-opacity-10 rounded-md flex items-center justify-center">
              <div className="grid grid-cols-2 gap-1">
                <div className="h-2 w-2 rounded-full bg-success"></div>
                <div className="h-2 w-2 rounded-full bg-success"></div>
                <div className="h-2 w-2 rounded-full bg-success"></div>
                <div className="h-2 w-2 rounded-full bg-success bg-opacity-50"></div>
              </div>
            </div>
          }
        />
      </div>

      {/* Balance and Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentTransactions
            transactions={paginatedTransactions}
            users={users}
            onReview={handleReviewTransaction}
            onFilter={handleTransactionFilter}
            onCreateTransaction={() => setShowTransactionForm(true)}
            totalCount={filteredTransactions.length}
            currentPage={currentTransactionPage}
            onPageChange={setCurrentTransactionPage}
            pageSize={transactionPageSize}
          />
        </div>

        <div className="space-y-6">
          <BalanceCard
            onViewHistory={() => setShowBalanceHistory(true)}
          />
          
          <TransactionDistribution
            data={transactionDistributionData}
            total={`₱${(totalDeposits + totalWithdrawals).toLocaleString()}`}
          />

          <RecentActivity activities={recentActivity} />
        </div>
      </div>

      {/* Transaction Management (Bank Accounts & Rebates) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Bank Accounts */}
        <div className="lg:col-span-7 bg-white rounded-lg shadow">
          <div className="p-4 border-b border-secondary-100 flex justify-between items-center">
            <h2 className="font-semibold text-lg text-secondary-900">Payment Methods</h2>
            <Button size="sm" onClick={() => {}}>
              <Plus className="mr-1 h-4 w-4" /> Add New
            </Button>
          </div>

          <div className="p-4">
            {/* Bank Accounts */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-secondary-700 mb-3">Bank Accounts</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bankAccounts
                  .filter(account => account.accountType === "bank")
                  .slice(0, 2)
                  .map((account) => (
                    <BankAccountCard
                      key={account.id}
                      account={account}
                      onEdit={() => {}}
                      onRemove={() => {}}
                    />
                  ))}
              </div>
            </div>

            {/* E-Wallets */}
            <div>
              <h3 className="text-sm font-medium text-secondary-700 mb-3">E-Wallets</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bankAccounts
                  .filter(account => account.accountType === "ewallet")
                  .slice(0, 2)
                  .map((account) => (
                    <BankAccountCard
                      key={account.id}
                      account={account}
                      isEWallet
                      onEdit={() => {}}
                      onRemove={() => {}}
                    />
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Rebates Summary */}
        <div className="lg:col-span-5">
          <RebatesSummary rebatesData={topAgentsByRebates} users={users} />
        </div>
      </div>

      {/* Transaction Form Dialog */}
      <Dialog open={showTransactionForm} onOpenChange={setShowTransactionForm}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>New Transaction</DialogTitle>
          </DialogHeader>
          <TransactionForm onSuccess={handleTransactionFormClose} />
        </DialogContent>
      </Dialog>

      {/* Transaction Modal */}
      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={handleTransactionModalClose}
          user={users.find(u => u.id === selectedTransaction.userId) || { 
            fullname: "Unknown User", 
            role: "unknown" 
          }}
        />
      )}

      {/* Balance History Modal */}
      <BalanceHistoryModal
        open={showBalanceHistory}
        onOpenChange={setShowBalanceHistory}
        userName={user?.fullname}
      />
    </Layout>
  );
}
