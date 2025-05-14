import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { TransactionTable } from "@/components/transactions/transaction-table";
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
        <div className="flex flex-col sm:flex-row gap-2">
          <TransactionModal
            type="deposit"
            trigger={
              <Button variant="default">
                <Plus className="mr-2 h-4 w-4" /> Make Deposit
              </Button>
            }
          />
          <TransactionModal
            type="withdrawal"
            trigger={
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" /> Request Withdrawal
              </Button>
            }
          />
        </div>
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

      {/* TODO: Create a view-only transaction details component for viewing past transactions */}
      {selectedTransaction && (
        <Dialog open={!!selectedTransaction} onOpenChange={(open) => !open && handleTransactionModalClose()}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                Transaction #{selectedTransaction.id} - {selectedTransaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-1">User</p>
                  <p className="text-sm">
                    {users.find(u => u.id === selectedTransaction.userId)?.fullname || 'Unknown User'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Status</p>
                  <p className="text-sm">{selectedTransaction.status}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Amount</p>
                  <p className="text-sm">₱{parseFloat(selectedTransaction.amount).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Date</p>
                  <p className="text-sm">{new Date(selectedTransaction.requestedAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Payment Method</p>
                  <p className="text-sm">{selectedTransaction.paymentMethod || 'Not specified'}</p>
                </div>
                {selectedTransaction.processedAt && (
                  <div>
                    <p className="text-sm font-medium mb-1">Processed At</p>
                    <p className="text-sm">{new Date(selectedTransaction.processedAt).toLocaleString()}</p>
                  </div>
                )}
              </div>
              
              {selectedTransaction.receiptImageUrl && (
                <div>
                  <p className="text-sm font-medium mb-1">Receipt</p>
                  <img 
                    src={selectedTransaction.receiptImageUrl} 
                    alt="Receipt" 
                    className="max-w-full h-auto border rounded"
                  />
                </div>
              )}
              
              {selectedTransaction.adminNotes && (
                <div>
                  <p className="text-sm font-medium mb-1">Admin Notes</p>
                  <p className="text-sm">{selectedTransaction.adminNotes}</p>
                </div>
              )}
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={handleTransactionModalClose}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Layout>
  );
}