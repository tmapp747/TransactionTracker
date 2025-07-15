import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { BankAccountCard } from "@/components/banking/bank-account-card";
import { BankAccountForm } from "@/components/banking/bank-account-form";
import { PaymentMethodsManagement } from "@/components/banking/payment-methods-management";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BankAccount } from "@shared/schema";

export default function BankAccountsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("my-accounts");
  const [showAddAccountForm, setShowAddAccountForm] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<BankAccount | null>(null);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [activeTabType, setActiveTabType] = useState("accounts"); // 'accounts' or 'payment-methods'

  // Fetch user accounts
  const { data: userAccounts = [], isLoading: isUserAccountsLoading } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts"],
    enabled: !!user,
  });

  // Fetch admin accounts (visible to all users)
  const { data: adminAccounts = [], isLoading: isAdminAccountsLoading } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts", { isAdmin: true }],
    enabled: !!user,
  });

  // Delete account mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/bank-accounts/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "The bank account has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      setAccountToDelete(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete the bank account",
        variant: "destructive",
      });
    },
  });

  // Filter accounts based on type
  const bankAccounts = userAccounts.filter(account => account.accountType === "bank");
  const eWalletAccounts = userAccounts.filter(account => account.accountType === "ewallet");

  const adminBankAccounts = adminAccounts.filter(account => account.accountType === "bank");
  const adminEWalletAccounts = adminAccounts.filter(account => account.accountType === "ewallet");

  const handleDeleteAccount = (account: BankAccount) => {
    setAccountToDelete(account);
  };

  const confirmDelete = () => {
    if (accountToDelete) {
      deleteMutation.mutate(accountToDelete.id);
    }
  };

  const handleEditAccount = (account: BankAccount) => {
    setEditingAccount(account);
    setShowAddAccountForm(true);
  };

  const handleFormClose = () => {
    setShowAddAccountForm(false);
    setEditingAccount(null);
  };

  const isAdmin = user?.role === "admin" || user?.role === "loader" || user?.role === "super_admin";

  return (
    <Layout title="Bank Accounts">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-secondary-900">Banking Management</h1>
        {activeTabType === "accounts" && (
          <Button onClick={() => setShowAddAccountForm(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Account
          </Button>
        )}
      </div>
      
      {/* Top-level tabs for accounts vs payment methods */}
      <Tabs value={activeTabType} onValueChange={setActiveTabType} className="mb-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="accounts">Bank Accounts</TabsTrigger>
          <TabsTrigger value="payment-methods">Payment Methods</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {activeTabType === "payment-methods" ? (
        <PaymentMethodsManagement />
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full" style={{ gridTemplateColumns: isAdmin ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
            <TabsTrigger value="my-accounts">My Bank Accounts</TabsTrigger>
            {isAdmin && <TabsTrigger value="admin-accounts">Company Bank Accounts</TabsTrigger>}
          </TabsList>
          
          <TabsContent value="my-accounts" className="mt-6">
            {isUserAccountsLoading ? (
              <div className="text-center py-10 text-muted-foreground">Loading your accounts...</div>
            ) : (
              <>
                {/* Bank Accounts Section */}
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-secondary-900">Bank Accounts</h2>
                    <Button variant="outline" size="sm" onClick={() => setShowAddAccountForm(true)}>
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Bank Account
                    </Button>
                  </div>
                  
                  {bankAccounts.length === 0 ? (
                    <div className="glass-card rounded-lg p-6 text-center border border-secondary-600/30">
                      <p className="text-yellow-300 mb-4">You don't have any bank accounts yet.</p>
                      <Button onClick={() => setShowAddAccountForm(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Your First Bank Account
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {bankAccounts.map((account) => (
                        <BankAccountCard
                          key={account.id}
                          account={account}
                          onEdit={() => handleEditAccount(account)}
                          onRemove={() => handleDeleteAccount(account)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* E-Wallet Accounts Section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-secondary-900">E-Wallet Accounts</h2>
                    <Button variant="outline" size="sm" onClick={() => setShowAddAccountForm(true)}>
                      <PlusCircle className="mr-2 h-4 w-4" /> Add E-Wallet
                    </Button>
                  </div>
                  
                  {eWalletAccounts.length === 0 ? (
                    <div className="bg-secondary-50 rounded-lg p-6 text-center">
                      <p className="text-secondary-600 mb-4">You don't have any e-wallet accounts yet.</p>
                      <Button onClick={() => setShowAddAccountForm(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Your First E-Wallet
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {eWalletAccounts.map((account) => (
                        <BankAccountCard
                          key={account.id}
                          account={account}
                          isEWallet
                          onEdit={() => handleEditAccount(account)}
                          onRemove={() => handleDeleteAccount(account)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </TabsContent>
          
          {isAdmin && (
            <TabsContent value="admin-accounts" className="mt-6">
              {isAdminAccountsLoading ? (
                <div className="text-center py-10 text-muted-foreground">Loading admin accounts...</div>
              ) : (
                <>
                  {/* Admin Bank Accounts Section */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-secondary-900">Company Bank Accounts</h2>
                      <Button variant="outline" size="sm" onClick={() => setShowAddAccountForm(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Company Account
                      </Button>
                    </div>
                    
                    {adminBankAccounts.length === 0 ? (
                      <div className="glass-card rounded-lg p-6 text-center border border-secondary-600/30">
                        <p className="text-yellow-300 mb-4">No company bank accounts available yet.</p>
                        <Button onClick={() => setShowAddAccountForm(true)}>
                          <PlusCircle className="mr-2 h-4 w-4" /> Add Company Bank Account
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {adminBankAccounts.map((account) => (
                          <BankAccountCard
                            key={account.id}
                            account={account}
                            onEdit={() => handleEditAccount(account)}
                            onRemove={() => handleDeleteAccount(account)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Admin E-Wallet Accounts Section */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-secondary-900">Company E-Wallet Accounts</h2>
                      <Button variant="outline" size="sm" onClick={() => setShowAddAccountForm(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Company E-Wallet
                      </Button>
                    </div>
                    
                    {adminEWalletAccounts.length === 0 ? (
                      <div className="bg-secondary-50 rounded-lg p-6 text-center">
                        <p className="text-secondary-600 mb-4">No company e-wallet accounts available yet.</p>
                        <Button onClick={() => setShowAddAccountForm(true)}>
                          <PlusCircle className="mr-2 h-4 w-4" /> Add Company E-Wallet
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {adminEWalletAccounts.map((account) => (
                          <BankAccountCard
                            key={account.id}
                            account={account}
                            isEWallet
                            onEdit={() => handleEditAccount(account)}
                            onRemove={() => handleDeleteAccount(account)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </TabsContent>
          )}
        </Tabs>
      )}

      {/* Add/Edit Account Dialog */}
      <Dialog open={showAddAccountForm} onOpenChange={setShowAddAccountForm}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>{editingAccount ? "Edit Account" : "Add New Account"}</DialogTitle>
            <DialogDescription>
              {editingAccount
                ? "Update your account details below."
                : "Enter the details of your bank or e-wallet account."}
            </DialogDescription>
          </DialogHeader>
          <BankAccountForm 
            existingAccount={editingAccount}
            onSuccess={handleFormClose}
            isAdminAccount={activeTab === "admin-accounts"}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!accountToDelete} onOpenChange={(open) => !open && setAccountToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              {accountToDelete?.accountType === 'bank' ? ' bank' : ' e-wallet'} account
              and remove the data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
