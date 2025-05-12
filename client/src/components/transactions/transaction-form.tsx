import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertTransactionSchema, BankAccount } from "@shared/schema";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ArrowDownCircle, ArrowUpCircle, Upload } from "lucide-react";

// Extend the insert schema with additional validation
const transactionFormSchema = insertTransactionSchema.extend({
  type: z.enum(["deposit", "withdrawal"]),
  amount: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z.number().positive("Amount must be a positive number")
  ),
  // For the mock implementation, we're just using a string for receipt
  receiptImageUrl: z.string().optional(),
  notes: z.string().optional(),
});

type TransactionFormValues = z.infer<typeof transactionFormSchema>;

interface TransactionFormProps {
  onSuccess: () => void;
}

export function TransactionForm({ onSuccess }: TransactionFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [transactionType, setTransactionType] = useState<"deposit" | "withdrawal">("deposit");
  
  // Get admin bank accounts for deposit selection
  const { data: adminAccounts = [] } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts", { isAdmin: true }],
    enabled: !!user,
  });
  
  // Get user bank accounts for withdrawal selection
  const { data: userAccounts = [] } = useQuery<BankAccount[], Error>({
    queryKey: ["/api/bank-accounts"],
    enabled: !!user,
  });

  // Filter accounts by type
  const adminBankAccounts = adminAccounts.filter(account => account.accountType === "bank");
  const adminEWalletAccounts = adminAccounts.filter(account => account.accountType === "ewallet");
  const userBankAccounts = userAccounts.filter(account => account.accountType === "bank");
  const userEWalletAccounts = userAccounts.filter(account => account.accountType === "ewallet");

  // Create transaction mutation
  const createTransaction = useMutation({
    mutationFn: async (data: TransactionFormValues) => {
      const response = await apiRequest("POST", "/api/transactions", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: `${transactionType === "deposit" ? "Deposit" : "Withdrawal"} request submitted`,
        description: "Your transaction request has been successfully submitted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit transaction request",
        variant: "destructive",
      });
    },
  });

  // Form definition
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      userId: user?.id,
      type: transactionType,
      amount: undefined,
      status: "pending",
      paymentMethod: "",
      bankAccountId: undefined,
      receiptImageUrl: "",
      adminNotes: "",
    },
  });

  // Update form values when transaction type changes
  const handleTransactionTypeChange = (value: string) => {
    const type = value as "deposit" | "withdrawal";
    setTransactionType(type);
    form.setValue("type", type);
    form.setValue("paymentMethod", "");
    form.setValue("bankAccountId", undefined);
  };

  // Submit handler
  function onSubmit(data: TransactionFormValues) {
    createTransaction.mutate(data);
  }

  // Receipt upload handler (mock implementation)
  const handleReceiptUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      // In a real implementation, this would upload the file to a server
      // and set the returned URL
      const mockImageUrl = "receipt-image-url-" + Date.now() + ".jpg";
      form.setValue("receiptImageUrl", mockImageUrl);
      toast({
        title: "Receipt uploaded",
        description: "Your receipt has been uploaded successfully.",
      });
    }
  };

  return (
    <Tabs value={transactionType} onValueChange={handleTransactionTypeChange}>
      <TabsList className="grid w-full grid-cols-2 mb-6">
        <TabsTrigger value="deposit" className="flex items-center">
          <ArrowDownCircle className="mr-2 h-4 w-4" />
          Deposit
        </TabsTrigger>
        <TabsTrigger value="withdrawal" className="flex items-center">
          <ArrowUpCircle className="mr-2 h-4 w-4" />
          Withdrawal
        </TabsTrigger>
      </TabsList>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <TabsContent value="deposit">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deposit Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          {...field}
                          type="number"
                          placeholder="0.00"
                          className="pl-8"
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Enter the amount you wish to deposit.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Method</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a payment method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                        <SelectItem value="ewallet">E-Wallet</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose how you'll make your deposit.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {form.watch("paymentMethod") === "bank_transfer" && (
                <FormField
                  control={form.control}
                  name="bankAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Bank Account</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        defaultValue={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a bank account" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {adminBankAccounts.map((account) => (
                            <SelectItem key={account.id} value={account.id.toString()}>
                              {account.bankName} - {account.accountNumber.substr(-4)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the bank account to deposit to.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              {form.watch("paymentMethod") === "ewallet" && (
                <FormField
                  control={form.control}
                  name="bankAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select E-Wallet</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        defaultValue={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an e-wallet" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {adminEWalletAccounts.map((account) => (
                            <SelectItem key={account.id} value={account.id.toString()}>
                              {account.bankName} - {account.accountNumber}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the e-wallet to deposit to.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              <div className="space-y-2">
                <FormLabel>Upload Receipt</FormLabel>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-2">
                    <label htmlFor="receipt-upload" className="cursor-pointer rounded-md font-medium text-primary hover:text-primary-700">
                      Click to upload
                      <Input
                        id="receipt-upload"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={handleReceiptUpload}
                      />
                    </label>
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="adminNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional information about this deposit..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="withdrawal">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Withdrawal Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          {...field}
                          type="number"
                          placeholder="0.00"
                          className="pl-8"
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Enter the amount you wish to withdraw.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Method</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a payment method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                        <SelectItem value="ewallet">E-Wallet</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose how you'll receive your withdrawal.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {form.watch("paymentMethod") === "bank_transfer" && (
                <FormField
                  control={form.control}
                  name="bankAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Bank Account</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        defaultValue={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a bank account" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {userBankAccounts.map((account) => (
                            <SelectItem key={account.id} value={account.id.toString()}>
                              {account.bankName} - {account.accountNumber.substr(-4)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select your bank account to receive funds.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              {form.watch("paymentMethod") === "ewallet" && (
                <FormField
                  control={form.control}
                  name="bankAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select E-Wallet</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        defaultValue={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an e-wallet" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {userEWalletAccounts.map((account) => (
                            <SelectItem key={account.id} value={account.id.toString()}>
                              {account.bankName} - {account.accountNumber}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select your e-wallet to receive funds.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              <FormField
                control={form.control}
                name="adminNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional information about this withdrawal..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onSuccess}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createTransaction.isPending}
            >
              {createTransaction.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>Submit Request</>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </Tabs>
  );
}
