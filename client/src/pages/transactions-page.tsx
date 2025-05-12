import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { TransactionModal } from "@/components/transactions/transaction-modal";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Transaction, User } from "@shared/schema";

export default function TransactionsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  // Fetch transactions
  const { data: transactions = [], isLoading } = useQuery<Transaction[], Error>({
    queryKey: ["/api/transactions"],
  });

  // Fetch users for displaying user info
  const { data: users = [] } = useQuery<User[], Error>({
    queryKey: ["/api/users"],
  });

  // Filter transactions based on active tab
  const filteredTransactions = transactions.filter(transaction => {
    if (activeTab === "all") return true;
    if (activeTab === "deposits") return transaction.type === "deposit";
    if (activeTab === "withdrawals") return transaction.type === "withdrawal";
    return transaction.status === activeTab;
  });

  const handleTransactionFormClose = () => {
    setShowTransactionForm(false);
  };

  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
  };

  const handleTransactionModalClose = () => {
    setSelectedTransaction(null);
  };

  return (
    <Layout title="Transactions">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-secondary-900">Transaction Management</h1>
        <Button onClick={() => setShowTransactionForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Transaction
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-2 md:grid-cols-6 mb-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="deposits">Deposits</TabsTrigger>
              <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              <TransactionTable 
                transactions={filteredTransactions}
                users={users}
                isLoading={isLoading}
                onViewTransaction={handleViewTransaction}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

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
    </Layout>
  );
}
