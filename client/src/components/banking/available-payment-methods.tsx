import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { PH_PAYMENT_METHODS_CONFIG } from "@shared/ph-payment-methods";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BankAccount } from "@shared/schema";

interface AvailablePaymentMethodsProps {
  onSelect?: (account: BankAccount) => void;
  transactionType?: "deposit" | "withdrawal";
  className?: string;
}

export function AvailablePaymentMethods({
  onSelect,
  transactionType = "deposit",
  className,
}: AvailablePaymentMethodsProps) {
  const { user } = useAuth();

  // Fetch enabled payment methods for deposits from admin/loader settings
  const { data: enabledPaymentMethods = [], isLoading: isEnabledLoading } = useQuery({
    queryKey: ["/api/payment-methods/enabled"],
    enabled: !!user && transactionType === "deposit",
  });

  // Fetch admin accounts that players can deposit to
  const { data: adminAccounts = [], isLoading: isAdminAccountsLoading } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts", { isAdmin: true }],
    enabled: !!user && transactionType === "deposit",
  });

  // For withdrawals, fetch user's own bank accounts
  const { data: userAccounts = [], isLoading: isUserAccountsLoading } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts"],
    enabled: !!user && transactionType === "withdrawal",
  });

  // Determine which accounts to display based on transaction type
  const accountsToDisplay = transactionType === "deposit" ? adminAccounts : userAccounts;
  const isLoading = transactionType === "deposit" 
    ? (isEnabledLoading || isAdminAccountsLoading)
    : isUserAccountsLoading;

  // Get payment method details
  const getPaymentMethodDetails = (methodId: string) => {
    return PH_PAYMENT_METHODS_CONFIG.find(method => method.id === methodId) || {
      name: methodId.charAt(0).toUpperCase() + methodId.slice(1),
      type: methodId.includes('bank') ? 'bank' : 'e-wallet'
    };
  };

  // For deposit - filter admin accounts by enabled payment methods
  const filteredAdminAccounts = adminAccounts.filter(account => {
    return enabledPaymentMethods.includes(account.bankName);
  });

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-6 w-[250px]" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="h-4 w-[300px]" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="border rounded-md p-4">
                <Skeleton className="h-5 w-[120px] mb-2" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-[180px]" />
                  <Skeleton className="h-4 w-[80px]" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          {transactionType === "deposit" 
            ? "Available Deposit Methods" 
            : "Your Withdrawal Accounts"}
        </CardTitle>
        <CardDescription>
          {transactionType === "deposit" 
            ? "Select a payment method to make your deposit" 
            : "Select an account to receive your withdrawal"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {accountsToDisplay.length === 0 ? (
          <div className="text-center py-8 border border-dashed rounded-md">
            <p className="text-muted-foreground mb-2">
              {transactionType === "deposit" 
                ? "No payment methods are currently available" 
                : "You don't have any saved bank accounts"}
            </p>
            <p className="text-sm text-muted-foreground">
              {transactionType === "deposit" 
                ? "Please contact support to enable payment methods" 
                : "Add a bank account to use for withdrawals"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {(transactionType === "deposit" ? filteredAdminAccounts : accountsToDisplay).map((account) => {
              const paymentMethod = getPaymentMethodDetails(account.bankName);
              
              return (
                <div
                  key={account.id}
                  className="border rounded-md p-4 hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer"
                  onClick={() => onSelect && onSelect(account)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">{paymentMethod.name}</div>
                    <Badge variant={paymentMethod.type === 'bank' ? 'default' : 'secondary'}>
                      {paymentMethod.type === 'bank' ? 'Bank' : 'E-Wallet'}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <div>
                      {account.accountNumber}
                      {account.isDefault && (
                        <Badge variant="outline" className="ml-2">Default</Badge>
                      )}
                    </div>
                    <div>{account.accountHolder}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}