import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatPhpCurrency } from "@shared/philippine-config";
import { BankAccount } from "@shared/schema";
import { FileUpload } from "@/components/ui/file-upload";
import { AvailablePaymentMethods } from "@/components/banking/available-payment-methods";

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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, CreditCard, Wallet, AlertCircle, ArrowRightLeft } from "lucide-react";

// Transaction schema
const transactionSchema = z.object({
  type: z.enum(["deposit", "withdrawal"]),
  amount: z.string().min(1, "Amount is required").refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
    { message: "Amount must be a positive number" }
  ),
  paymentMethod: z.string().min(1, "Payment method is required"),
  bankAccountId: z.number().optional(),
  notes: z.string().optional(),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

export function TransactionForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"deposit" | "withdrawal">("deposit");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Create transaction form
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: activeTab,
      amount: "",
      paymentMethod: "",
      notes: "",
    },
  });

  // Update form when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value as "deposit" | "withdrawal");
    form.setValue("type", value as "deposit" | "withdrawal");
    // Reset selected account and file
    setSelectedAccount(null);
    setSelectedFile(null);
  };

  // Handle account selection
  const handleAccountSelect = (account: BankAccount) => {
    setSelectedAccount(account);
    form.setValue("paymentMethod", account.bankName);
    form.setValue("bankAccountId", account.id);
  };

  // Handle file change for receipt
  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
  };

  // Create transaction mutation
  const createTransactionMutation = useMutation({
    mutationFn: async (data: TransactionFormValues) => {
      const response = await apiRequest("POST", "/api/transactions", data);
      return response.json();
    },
    onSuccess: async (data) => {
      toast({
        title: `${activeTab === "deposit" ? "Deposit" : "Withdrawal"} request submitted`,
        description: `Your ${activeTab} request has been submitted successfully.`,
      });

      // If we have a receipt file and this is a deposit, upload it
      if (selectedFile && activeTab === "deposit" && data.id) {
        uploadReceipt(selectedFile, data.id);
      } else {
        // Reset form
        form.reset();
        setSelectedAccount(null);
        setSelectedFile(null);
        
        // Refresh transactions data
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Transaction failed",
        description: error.message || `Failed to submit ${activeTab} request`,
        variant: "destructive",
      });
    },
  });

  // Upload receipt function
  const uploadReceipt = async (file: File, transactionId: number) => {
    setIsUploading(true);
    setUploadError(null);
    
    try {
      // Create form data
      const formData = new FormData();
      formData.append("receipt", file);
      formData.append("transactionId", transactionId.toString());
      
      // Upload the file
      const response = await fetch("/api/upload-receipt", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Failed to upload receipt");
      }
      
      toast({
        title: "Receipt uploaded",
        description: "Your transaction receipt has been uploaded successfully",
      });
      
      // Reset form
      form.reset();
      setSelectedAccount(null);
      setSelectedFile(null);
      
      // Refresh transactions data
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    } catch (error) {
      setUploadError((error as Error).message);
      toast({
        title: "Receipt upload failed",
        description: (error as Error).message || "Failed to upload receipt",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Submit handler
  function onSubmit(data: TransactionFormValues) {
    // Convert amount to number
    const formData = {
      ...data,
      amount: parseFloat(data.amount).toString(),
    };
    
    createTransactionMutation.mutate(formData);
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <ArrowRightLeft className="mr-2 h-5 w-5" />
          New Transaction
        </CardTitle>
        <CardDescription>
          Make a deposit or request a withdrawal
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deposit" className="flex items-center">
              <CreditCard className="mr-2 h-4 w-4" />
              Deposit
            </TabsTrigger>
            <TabsTrigger value="withdrawal" className="flex items-center">
              <Wallet className="mr-2 h-4 w-4" />
              Withdrawal
            </TabsTrigger>
          </TabsList>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
              <div className="grid gap-6 md:grid-cols-2">
                {/* Left column - Transaction details */}
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (PHP)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Enter amount in Philippine Peso"
                          />
                        </FormControl>
                        <FormDescription>
                          {field.value && !isNaN(parseFloat(field.value)) 
                            ? `Amount: ${formatPhpCurrency(parseFloat(field.value))}`
                            : "Enter the amount you wish to transact"}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {selectedAccount && (
                    <div className="border rounded-md p-3 space-y-2">
                      <div className="font-medium">Selected Account</div>
                      <div className="text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Provider:</span>
                          <span>{selectedAccount.bankName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Account:</span>
                          <span>{selectedAccount.accountNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Holder:</span>
                          <span>{selectedAccount.accountHolder}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "deposit" && (
                    <div>
                      <FormLabel className="block mb-2">Upload Receipt</FormLabel>
                      <FileUpload
                        onFileChange={handleFileChange}
                        acceptedFileTypes="image/*"
                        maxSizeMB={2}
                        label=""
                        isLoading={isUploading}
                        error={uploadError}
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Upload a receipt/proof of your deposit to expedite processing
                      </p>
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Any additional information about this transaction"
                            className="resize-none"
                            rows={3}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Right column - Payment methods */}
                <div>
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={() => (
                      <FormItem>
                        <FormLabel className="sr-only">Payment Method</FormLabel>
                        <AvailablePaymentMethods
                          onSelect={handleAccountSelect}
                          transactionType={activeTab}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <CardFooter className="px-0 pt-6 flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    form.reset();
                    setSelectedAccount(null);
                    setSelectedFile(null);
                  }}
                  disabled={createTransactionMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createTransactionMutation.isPending || 
                    (activeTab === "deposit" && !selectedAccount) ||
                    !form.watch("amount")}
                >
                  {createTransactionMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    `Submit ${activeTab === "deposit" ? "Deposit" : "Withdrawal"} Request`
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Tabs>
      </CardContent>
    </Card>
  );
}