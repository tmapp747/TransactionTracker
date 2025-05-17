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
            <div className="space-y-6">
              {/* Amount input with currency indicator */}
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₱)</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <span className="text-gray-500">₱</span>
                  </div>
                  <Input
                    id="amount"
                    type="text"
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    className="pl-8 h-10"
                    required
                  />
                </div>
              </div>
              
              {/* Payment method selection */}
              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select
                  value={selectedPaymentMethodId}
                  onValueChange={setSelectedPaymentMethodId}
                >
                  <SelectTrigger id="payment-method" className="h-10">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    {manualMethods.length === 0 && (
                      <div className="p-3 text-sm text-muted-foreground">
                        No payment methods available
                      </div>
                    )}
                    {manualMethods.map((method) => (
                      <SelectItem key={method.id} value={method.id}>
                        <div className="flex items-center">
                          <span>{method.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Payment method details card */}
              {selectedPaymentMethod && (
                <div className="p-4 bg-muted/50 rounded-lg border border-muted-foreground/20">
                  <div className="flex items-center gap-2 mb-2 text-primary-700">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-info">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4" />
                      <path d="M12 8h.01" />
                    </svg>
                    <h3 className="font-medium">Payment Method Details</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Processing Fee:</p>
                      <p className="font-medium">{selectedPaymentMethod.processingFee}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Transfer Time:</p>
                      <p className="font-medium">{selectedPaymentMethod.transferTime}</p>
                    </div>
                    {selectedPaymentMethod.minAmount && (
                      <div>
                        <p className="text-muted-foreground">Minimum Amount:</p>
                        <p className="font-medium">₱{selectedPaymentMethod.minAmount}</p>
                      </div>
                    )}
                    {selectedPaymentMethod.maxAmount && (
                      <div>
                        <p className="text-muted-foreground">Maximum Amount:</p>
                        <p className="font-medium">₱{selectedPaymentMethod.maxAmount}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Company account selector for deposits */}
              {type === 'deposit' && (
                <div className="space-y-2">
                  <Label htmlFor="admin-account">Company Account</Label>
                  <Select
                    value={selectedBankAccountId}
                    onValueChange={setSelectedBankAccountId}
                  >
                    <SelectTrigger id="admin-account" className="h-10">
                      <SelectValue placeholder="Select company account" />
                    </SelectTrigger>
                    <SelectContent>
                      {adminBankAccounts.length === 0 && (
                        <div className="p-3 text-sm text-muted-foreground">
                          No company accounts available
                        </div>
                      )}
                      {adminBankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          <div className="flex items-center">
                            <span>{account.bankName} - {account.accountNumber}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Send your payment to this account and upload the receipt below.
                  </p>
                </div>
              )}
              
              {/* User account selector for withdrawals */}
              {type === 'withdrawal' && (
                <div className="space-y-2">
                  <Label htmlFor="user-account">Your Bank Account</Label>
                  <Select
                    value={selectedBankAccountId}
                    onValueChange={setSelectedBankAccountId}
                  >
                    <SelectTrigger id="user-account" className="h-10">
                      <SelectValue placeholder="Select your account" />
                    </SelectTrigger>
                    <SelectContent>
                      {userBankAccounts.length === 0 && (
                        <div className="p-3 text-sm text-muted-foreground">
                          No bank accounts available
                        </div>
                      )}
                      {userBankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          <div className="flex items-center">
                            <span>{account.bankName} - {account.accountNumber}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    We'll send your funds to this account.
                  </p>
                </div>
              )}
              
              {/* Receipt upload field for deposits */}
              {type === 'deposit' && (
                <div className="space-y-2">
                  <Label htmlFor="receipt">Proof of Payment</Label>
                  <div className="border border-input rounded-md p-1 focus-within:ring-1 focus-within:ring-primary">
                    <Input
                      id="receipt"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload a screenshot or photo of your payment receipt.
                  </p>
                </div>
              )}
              
              {/* Notes field */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional information..."
                  className="resize-none h-20"
                />
              </div>
            </div>
            
            <div className="flex justify-between mt-8">
              <Button type="button" variant="outline" onClick={onCancel} className="h-10">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createManualTransactionMutation.isPending}
                className="h-10"
              >
                {createManualTransactionMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {type === 'deposit' ? 'Submit Deposit' : 'Request Withdrawal'}
              </Button>
            </div>
          </form>
        </TabsContent>
        
        <TabsContent value="direct">
          {redirectUrl ? (
            <div className="space-y-4">
              <div className="p-4 border rounded-md bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-2 text-green-700">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check-circle">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <h3 className="font-medium">Payment Initiated</h3>
                </div>
                <p className="text-sm mb-4 text-green-700">
                  Your payment has been initiated. Click the button below to proceed to the payment gateway:
                </p>
                <div className="bg-white p-3 rounded-md text-xs font-mono break-all mb-4 border border-green-200">
                  {redirectUrl}
                </div>
                <Button 
                  onClick={() => window.open(redirectUrl, '_blank')} 
                  className="w-full bg-green-600 hover:bg-green-700 h-10"
                >
                  Proceed to Payment Gateway
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDirectSubmit}>
              <div className="space-y-6">
                {/* Amount input with currency indicator */}
                <div className="space-y-2">
                  <Label htmlFor="direct-amount">Amount (₱)</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <span className="text-gray-500">₱</span>
                    </div>
                    <Input
                      id="direct-amount"
                      type="text"
                      value={amount}
                      onChange={handleAmountChange}
                      placeholder="0.00"
                      className="pl-8 h-10"
                      required
                    />
                  </div>
                </div>
                
                {/* Payment method selection */}
                <div className="space-y-2">
                  <Label htmlFor="direct-payment-method">Online Payment Method</Label>
                  <Select
                    value={selectedPaymentMethodId}
                    onValueChange={setSelectedPaymentMethodId}
                  >
                    <SelectTrigger id="direct-payment-method" className="h-10">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {directMethods.length === 0 && (
                        <div className="p-3 text-sm text-muted-foreground">
                          No direct payment methods available
                        </div>
                      )}
                      {directMethods.map((method) => (
                        <SelectItem key={method.id} value={method.id}>
                          <div className="flex items-center">
                            <span>{method.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Payment method details */}
                {selectedPaymentMethod && (
                  <div className="p-4 bg-muted/50 rounded-lg border border-muted-foreground/20">
                    <div className="flex items-center gap-2 mb-2 text-primary-700">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-info">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                      <h3 className="font-medium">Payment Method Details</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <p className="text-muted-foreground">Processing Fee:</p>
                        <p className="font-medium">{selectedPaymentMethod.processingFee}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Transfer Time:</p>
                        <p className="font-medium">{selectedPaymentMethod.transferTime}</p>
                      </div>
                      {selectedPaymentMethod.minAmount && (
                        <div>
                          <p className="text-muted-foreground">Minimum Amount:</p>
                          <p className="font-medium">₱{selectedPaymentMethod.minAmount}</p>
                        </div>
                      )}
                      {selectedPaymentMethod.maxAmount && (
                        <div>
                          <p className="text-muted-foreground">Maximum Amount:</p>
                          <p className="font-medium">₱{selectedPaymentMethod.maxAmount}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Information notice */}
                <div className="p-4 border border-blue-200 bg-blue-50 rounded-md">
                  <div className="flex items-start gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-info text-blue-600 mt-0.5">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4" />
                      <path d="M12 8h.01" />
                    </svg>
                    <p className="text-sm text-blue-700">
                      {type === 'deposit'
                        ? 'You will be redirected to our secure payment gateway to complete your deposit. The funds will be credited to your account immediately after payment is confirmed.'
                        : 'You will be redirected to our secure payment gateway to complete your withdrawal. Funds will be transferred to your selected payment method.'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between mt-8">
                <Button type="button" variant="outline" onClick={onCancel} className="h-10">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createDirectPaymentMutation.isPending || !selectedPaymentMethodId}
                  className="h-10"
                >
                  {createDirectPaymentMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {type === 'deposit' ? 'Proceed to Payment' : 'Proceed to Withdrawal'}
                </Button>
              </div>
            </form>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}