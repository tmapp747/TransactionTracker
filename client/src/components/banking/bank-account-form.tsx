import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBankAccountSchema, BankAccount } from "@shared/schema";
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
import { Switch } from "@/components/ui/switch";
import { CreditCard, Wallet, Loader2 } from "lucide-react";

// Extend the insert schema with additional validation
const bankAccountFormSchema = insertBankAccountSchema.extend({
  accountType: z.enum(["bank", "ewallet"]),
  bankName: z.string().min(1, "Bank/Provider name is required"),
  accountNumber: z.string().min(1, "Account number is required"),
  accountHolder: z.string().min(1, "Account holder name is required"),
  isDefault: z.boolean().default(false),
});

type BankAccountFormValues = z.infer<typeof bankAccountFormSchema>;

interface BankAccountFormProps {
  existingAccount?: BankAccount | null;
  onSuccess: () => void;
  isAdminAccount?: boolean;
}

export function BankAccountForm({
  existingAccount,
  onSuccess,
  isAdminAccount = false,
}: BankAccountFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Create/Update bank account mutation
  const mutationFn = async (data: BankAccountFormValues) => {
    if (existingAccount) {
      const response = await apiRequest(
        "PATCH",
        `/api/bank-accounts/${existingAccount.id}`,
        data
      );
      return response.json();
    } else {
      const response = await apiRequest("POST", "/api/bank-accounts", data);
      return response.json();
    }
  };
  
  const mutation = useMutation({
    mutationFn,
    onSuccess: () => {
      toast({
        title: existingAccount ? "Account updated" : "Account added",
        description: existingAccount
          ? "Your account has been updated successfully."
          : "Your new account has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || `Failed to ${existingAccount ? "update" : "add"} account`,
        variant: "destructive",
      });
    },
  });

  // Form definition
  const form = useForm<BankAccountFormValues>({
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: {
      userId: user?.id,
      accountType: existingAccount?.accountType || "bank",
      bankName: existingAccount?.bankName || "",
      accountNumber: existingAccount?.accountNumber || "",
      accountHolder: existingAccount?.accountHolder || "",
      isDefault: existingAccount?.isDefault || false,
      isAdmin: isAdminAccount,
    },
  });

  // Submit handler
  function onSubmit(data: BankAccountFormValues) {
    mutation.mutate(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="accountType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Type</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={!!existingAccount}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="bank" className="flex items-center">
                    <div className="flex items-center">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Bank Account
                    </div>
                  </SelectItem>
                  <SelectItem value="ewallet" className="flex items-center">
                    <div className="flex items-center">
                      <Wallet className="mr-2 h-4 w-4" />
                      E-Wallet
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Choose between a bank account or e-wallet.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="bankName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {form.watch("accountType") === "bank" ? "Bank Name" : "E-Wallet Provider"}
              </FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={form.watch("accountType") === "bank" ? "Select bank" : "Select e-wallet"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {form.watch("accountType") === "bank" ? (
                    <>
                      <SelectItem value="bpi">BPI</SelectItem>
                      <SelectItem value="bdo">BDO</SelectItem>
                      <SelectItem value="metrobank">Metrobank</SelectItem>
                      <SelectItem value="unionbank">UnionBank</SelectItem>
                      <SelectItem value="securitybank">Security Bank</SelectItem>
                      <SelectItem value="landbank">LandBank</SelectItem>
                      <SelectItem value="rcbc">RCBC</SelectItem>
                      <SelectItem value="chinabank">China Bank</SelectItem>
                      <SelectItem value="eastwest">EastWest Bank</SelectItem>
                      <SelectItem value="other">Other Bank</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="gcash">GCash</SelectItem>
                      <SelectItem value="paymaya">PayMaya</SelectItem>
                      <SelectItem value="grabpay">GrabPay</SelectItem>
                      <SelectItem value="coins.ph">Coins.ph</SelectItem>
                      <SelectItem value="palawan">Palawan Pawnshop</SelectItem>
                      <SelectItem value="mlhuillier">M Lhuillier</SelectItem>
                      <SelectItem value="cebuana">Cebuana Lhuillier</SelectItem>
                      <SelectItem value="other">Other E-Wallet</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
              <FormDescription>
                Select your {form.watch("accountType") === "bank" ? "Philippine bank" : "Philippine e-wallet"} provider
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="accountNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Number</FormLabel>
                <FormControl>
                  <Input {...field} placeholder={form.watch("accountType") === "bank" ? "e.g. 1234567890" : "e.g. username@provider.com"} />
                </FormControl>
                <FormDescription>
                  {form.watch("accountType") === "bank" 
                    ? "Your bank account number" 
                    : "Your e-wallet username or email"}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="accountHolder"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Holder</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="e.g. John Doe" />
                </FormControl>
                <FormDescription>
                  Name on the account
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="isDefault"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Set as Default</FormLabel>
                <FormDescription>
                  This account will be used by default for transactions.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onSuccess}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {existingAccount ? "Updating..." : "Adding..."}
              </>
            ) : (
              <>{existingAccount ? "Update" : "Add"} Account</>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
