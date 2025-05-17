import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { PH_PAYMENT_METHODS_CONFIG, PaymentMethod } from "@shared/ph-payment-methods";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

interface TransactionFormProps {
  type: 'deposit' | 'withdrawal';
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function EnhancedTransactionForm({ type, onSuccess, onCancel }: TransactionFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<string>("");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'manual' | 'direct'>('manual');
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>("");
  const [selectedBankAccountId, setSelectedBankAccountId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  // Fetch enabled payment methods
  const { data: enabledMethodIds = [] } = useQuery<string[]>({
    queryKey: ["/api/payment-methods/enabled"],
  });

  interface BankAccount {
    id: number;
    userId: number;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    accountType: string;
    isDefault: boolean;
    isAdmin: boolean;
    createdAt: Date;
  }

  // Fetch user's bank accounts
  const { data: userBankAccounts = [] } = useQuery<BankAccount[]>({
    queryKey: ["/api/bank-accounts"],
  });

  // Fetch admin bank accounts for deposits
  const { data: adminBankAccounts = [] } = useQuery<BankAccount[]>({
    queryKey: ["/api/bank-accounts", { isAdmin: true }],
    enabled: type === 'deposit',
  });

  // Filter payment methods based on what's enabled
  const allEnabledMethods = PH_PAYMENT_METHODS_CONFIG.filter(
    method => enabledMethodIds.includes(method.id)
  );
  
  // Separate methods by payment mode
  const directMethods = allEnabledMethods.filter(method => method.paymentMode === 'direct');
  const manualMethods = allEnabledMethods.filter(method => method.paymentMode === 'manual');

  // Get the selected payment method object
  const selectedPaymentMethod = allEnabledMethods.find(
    method => method.id === selectedPaymentMethodId
  );

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setReceipt(e.target.files[0]);
    }
  };

  // Create manual transaction mutation
  const createManualTransactionMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch("/api/transactions", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create transaction");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-balance"] });
      
      toast({
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} request submitted`,
        description: "Your transaction has been submitted and is awaiting approval.",
      });
      
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Transaction failed",
        description: error.message || "Failed to submit transaction",
        variant: "destructive",
      });
    },
  });

  // Create direct payment mutation
  const createDirectPaymentMutation = useMutation({
    mutationFn: async (data: { amount: number; paymentMethodId: string }) => {
      const res = await apiRequest("POST", "/api/payments/direct-gateway", {
        amount: data.amount,
        paymentMethodId: data.paymentMethodId,
        transactionType: type
      });
      return res.json();
    },
    onSuccess: (data) => {
      setRedirectUrl(data.paymentUrl);
      
      toast({
        title: "Payment initiated",
        description: "Your payment is being processed. You will be redirected to the payment page.",
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      
      // In a real implementation, we might redirect automatically
      // window.location.href = data.paymentUrl;
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message || "Failed to initiate payment",
        variant: "destructive",
      });
    }
  });

  // Handle amount input changes
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d.]/g, "");
    const regex = /^\d*\.?\d{0,2}$/;
    
    if (regex.test(value) || value === "") {
      setAmount(value);
    }
  };

  // Handle form submission for manual transactions
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }
    
    if (!selectedPaymentMethodId) {
      toast({
        title: "Payment method required",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }
    
    // For manual deposit, require receipt and bank account
    if (type === 'deposit' && selectedPaymentMode === 'manual') {
      if (!receipt) {
        toast({
          title: "Receipt required",
          description: "Please upload proof of payment",
          variant: "destructive",
        });
        return;
      }
      
      if (!selectedBankAccountId) {
        toast({
          title: "Bank account required",
          description: "Please select the bank account you sent the payment to",
          variant: "destructive",
        });
        return;
      }
    }
    
    // For manual withdrawal, require bank account
    if (type === 'withdrawal' && selectedPaymentMode === 'manual' && !selectedBankAccountId) {
      toast({
        title: "Bank account required",
        description: "Please select your bank account for the withdrawal",
        variant: "destructive",
      });
      return;
    }
    
    // Submit the form
    const formData = new FormData();
    formData.append("type", type);
    formData.append("amount", amount);
    formData.append("paymentMethod", selectedPaymentMethodId);
    
    if (selectedBankAccountId) {
      formData.append("bankAccountId", selectedBankAccountId);
    }
    
    if (notes) {
      formData.append("notes", notes);
    }
    
    if (receipt) {
      formData.append("receipt", receipt);
    }
    
    createManualTransactionMutation.mutate(formData);
  };

  // Handle form submission for direct payments
  const handleDirectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }
    
    if (!selectedPaymentMethodId) {
      toast({
        title: "Payment method required",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }
    
    createDirectPaymentMutation.mutate({
      amount: parseFloat(amount),
      paymentMethodId: selectedPaymentMethodId
    });
  };

  // Reset form when changing payment mode
  useEffect(() => {
    setSelectedPaymentMethodId("");
    setSelectedBankAccountId("");
  }, [selectedPaymentMode]);

  // Auto-select the first payment method when list is loaded (if none selected)
  useEffect(() => {
    if (!selectedPaymentMethodId && directMethods.length > 0 && selectedPaymentMode === 'direct') {
      setSelectedPaymentMethodId(directMethods[0].id);
    }
  }, [directMethods, selectedPaymentMethodId, selectedPaymentMode]);

  return (
    <div className="w-full">
      <Tabs
        value={selectedPaymentMode}
        onValueChange={(value) => setSelectedPaymentMode(value as 'manual' | 'direct')}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="manual" className="flex items-center justify-center gap-1 py-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-banknote">
              <rect width="20" height="12" x="2" y="6" rx="2" />
              <circle cx="12" cy="12" r="2" />
              <path d="M6 12h.01M18 12h.01" />
            </svg>
            <span>Manual P2P</span>
          </TabsTrigger>
          <TabsTrigger value="direct" className="flex items-center justify-center gap-1 py-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-credit-card">
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <line x1="2" x2="22" y1="10" y2="10" />
            </svg>
            <span>Online Gateway</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="manual">
          <form onSubmit={handleManualSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₱)</Label>
                <Input
                  id="amount"
                  type="text"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select
                  value={selectedPaymentMethodId}
                  onValueChange={setSelectedPaymentMethodId}
                >
                  <SelectTrigger id="payment-method">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    {manualMethods.length === 0 && (
                      <div className="p-2 text-sm text-muted-foreground">
                        No payment methods available
                      </div>
                    )}
                    {manualMethods.map((method) => (
                      <SelectItem key={method.id} value={method.id}>
                        {method.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {selectedPaymentMethod && (
                <div className="p-3 bg-muted rounded-md text-sm">
                  <p><strong>Processing Fee:</strong> {selectedPaymentMethod.processingFee}</p>
                  <p><strong>Transfer Time:</strong> {selectedPaymentMethod.transferTime}</p>
                  {selectedPaymentMethod.minAmount && (
                    <p><strong>Minimum Amount:</strong> ₱{selectedPaymentMethod.minAmount}</p>
                  )}
                  {selectedPaymentMethod.maxAmount && (
                    <p><strong>Maximum Amount:</strong> ₱{selectedPaymentMethod.maxAmount}</p>
                  )}
                </div>
              )}
              
              {type === 'deposit' && (
                <div className="space-y-2">
                  <Label htmlFor="admin-account">Company Account</Label>
                  <Select
                    value={selectedBankAccountId}
                    onValueChange={setSelectedBankAccountId}
                  >
                    <SelectTrigger id="admin-account">
                      <SelectValue placeholder="Select company account" />
                    </SelectTrigger>
                    <SelectContent>
                      {adminBankAccounts.length === 0 && (
                        <div className="p-2 text-sm text-muted-foreground">
                          No company accounts available
                        </div>
                      )}
                      {adminBankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          {account.bankName} - {account.accountNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Send your payment to this account and upload the receipt below.
                  </p>
                </div>
              )}
              
              {type === 'withdrawal' && (
                <div className="space-y-2">
                  <Label htmlFor="user-account">Your Bank Account</Label>
                  <Select
                    value={selectedBankAccountId}
                    onValueChange={setSelectedBankAccountId}
                  >
                    <SelectTrigger id="user-account">
                      <SelectValue placeholder="Select your account" />
                    </SelectTrigger>
                    <SelectContent>
                      {userBankAccounts.length === 0 && (
                        <div className="p-2 text-sm text-muted-foreground">
                          No bank accounts available
                        </div>
                      )}
                      {userBankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          {account.bankName} - {account.accountNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              {type === 'deposit' && (
                <div className="space-y-2">
                  <Label htmlFor="receipt">Proof of Payment</Label>
                  <Input
                    id="receipt"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <p className="text-sm text-muted-foreground">
                    Upload a screenshot or photo of your payment receipt.
                  </p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional information..."
                />
              </div>
            </CardContent>
            
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createManualTransactionMutation.isPending}
              >
                {createManualTransactionMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {type === 'deposit' ? 'Submit Deposit' : 'Request Withdrawal'}
              </Button>
            </CardFooter>
          </form>
        </TabsContent>
        
        <TabsContent value="direct">
          {redirectUrl ? (
            <CardContent className="space-y-4">
              <div className="p-4 border rounded-md">
                <h3 className="font-medium mb-2">Payment Initiated</h3>
                <p className="text-sm mb-4">
                  Your payment has been initiated. Click the button below to proceed to the payment gateway:
                </p>
                <div className="bg-muted p-3 rounded-md text-xs font-mono break-all mb-4">
                  {redirectUrl}
                </div>
                <Button onClick={() => window.open(redirectUrl, '_blank')} className="w-full">
                  Proceed to Payment Gateway
                </Button>
              </div>
            </CardContent>
          ) : (
            <form onSubmit={handleDirectSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="direct-amount">Amount (₱)</Label>
                  <Input
                    id="direct-amount"
                    type="text"
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="direct-payment-method">Online Payment Method</Label>
                  <Select
                    value={selectedPaymentMethodId}
                    onValueChange={setSelectedPaymentMethodId}
                  >
                    <SelectTrigger id="direct-payment-method">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {directMethods.length === 0 && (
                        <div className="p-2 text-sm text-muted-foreground">
                          No direct payment methods available
                        </div>
                      )}
                      {directMethods.map((method) => (
                        <SelectItem key={method.id} value={method.id}>
                          {method.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {selectedPaymentMethod && (
                  <div className="p-3 bg-muted rounded-md text-sm">
                    <p><strong>Processing Fee:</strong> {selectedPaymentMethod.processingFee}</p>
                    <p><strong>Transfer Time:</strong> {selectedPaymentMethod.transferTime}</p>
                    {selectedPaymentMethod.minAmount && (
                      <p><strong>Minimum Amount:</strong> ₱{selectedPaymentMethod.minAmount}</p>
                    )}
                    {selectedPaymentMethod.maxAmount && (
                      <p><strong>Maximum Amount:</strong> ₱{selectedPaymentMethod.maxAmount}</p>
                    )}
                  </div>
                )}
                
                <div className="p-3 border border-primary/20 bg-primary/5 rounded-md">
                  <p className="text-sm">
                    {type === 'deposit'
                      ? 'You will be redirected to our secure payment gateway to complete your deposit.'
                      : 'You will be redirected to our secure payment gateway to complete your withdrawal.'}
                  </p>
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createDirectPaymentMutation.isPending || !selectedPaymentMethodId}
                >
                  {createDirectPaymentMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Proceed to Payment
                </Button>
              </CardFooter>
            </form>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}