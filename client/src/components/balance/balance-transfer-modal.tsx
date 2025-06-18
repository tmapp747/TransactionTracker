import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Users, Send, AlertCircle } from "lucide-react";
import { User, UserBalance } from "@shared/schema";

const transferSchema = z.object({
  recipientId: z.string().min(1, "Please select a recipient"),
  amount: z.string().min(1, "Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number"
    }),
  reason: z.string().min(1, "Transfer reason is required"),
  notes: z.string().optional(),
});

type TransferFormValues = z.infer<typeof transferSchema>;

interface BalanceTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BalanceTransferModal({ isOpen, onClose }: BalanceTransferModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedRecipient, setSelectedRecipient] = useState<User | null>(null);

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      recipientId: "",
      amount: "",
      reason: "",
      notes: "",
    },
  });

  // Fetch current user's balance
  const { data: currentBalance } = useQuery<UserBalance, Error>({
    queryKey: ["/api/user-balance"],
    enabled: isOpen,
  });

  // Fetch users that can receive transfers (downlines + uplines for certain roles)
  const { data: eligibleUsers = [] } = useQuery<User[], Error>({
    queryKey: ["/api/users/transfer-eligible"],
    enabled: isOpen,
  });

  // Transfer mutation
  const transferMutation = useMutation({
    mutationFn: async (data: TransferFormValues) => {
      const response = await apiRequest("POST", "/api/balance/transfer", {
        recipientId: parseInt(data.recipientId),
        amount: parseFloat(data.amount),
        reason: data.reason,
        notes: data.notes,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Transfer successful",
        description: `₱${parseFloat(form.getValues("amount")).toLocaleString()} transferred successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user-balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/balance-history"] });
      form.reset();
      setSelectedRecipient(null);
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Transfer failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numValue || 0);
  };

  const currentBalanceAmount = parseFloat(currentBalance?.currentBalance || "0");
  const pendingWithdrawals = parseFloat(currentBalance?.pendingWithdrawals || "0");
  const availableBalance = currentBalanceAmount - pendingWithdrawals;
  const transferAmount = parseFloat(form.watch("amount") || "0");

  const handleRecipientChange = (userId: string) => {
    const recipient = eligibleUsers.find(u => u.id.toString() === userId);
    setSelectedRecipient(recipient || null);
    form.setValue("recipientId", userId);
  };

  const onSubmit = (data: TransferFormValues) => {
    if (transferAmount > availableBalance) {
      toast({
        title: "Insufficient balance",
        description: "Transfer amount exceeds available balance",
        variant: "destructive",
      });
      return;
    }
    transferMutation.mutate(data);
  };

  const getRelationshipBadge = (targetUser: User) => {
    if (!user) return null;
    
    // Simple role-based relationship determination
    const userRoleHierarchy = ["player", "agent", "area_manager", "city_manager", "regional_manager", "country_manager", "continental_manager", "admin"];
    const currentUserIndex = userRoleHierarchy.indexOf(user.role);
    const targetUserIndex = userRoleHierarchy.indexOf(targetUser.role);
    
    if (targetUserIndex > currentUserIndex) {
      return <Badge variant="secondary">Upline</Badge>;
    } else if (targetUserIndex < currentUserIndex) {
      return <Badge variant="outline">Downline</Badge>;
    } else {
      return <Badge variant="default">Peer</Badge>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Transfer Balance
          </DialogTitle>
          <DialogDescription>
            Transfer balance to other users in your network
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Balance Info */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Available Balance</span>
              <span className="text-lg font-semibold">
                {formatCurrency(availableBalance)}
              </span>
            </div>
            {pendingWithdrawals > 0 && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Pending Withdrawals</span>
                <span className="text-red-600">
                  -{formatCurrency(pendingWithdrawals)}
                </span>
              </div>
            )}
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Recipient Selection */}
              <FormField
                control={form.control}
                name="recipientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Recipient
                    </FormLabel>
                    <Select onValueChange={handleRecipientChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select recipient" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {eligibleUsers.length === 0 && (
                          <div className="p-3 text-sm text-muted-foreground">
                            No eligible recipients found
                          </div>
                        )}
                        {eligibleUsers.map((eligibleUser) => (
                          <SelectItem key={eligibleUser.id} value={eligibleUser.id.toString()}>
                            <div className="flex items-center justify-between w-full">
                              <div>
                                <div className="font-medium">{eligibleUser.fullname}</div>
                                <div className="text-xs text-muted-foreground">
                                  @{eligibleUser.username} • {eligibleUser.role}
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Selected Recipient Info */}
              {selectedRecipient && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{selectedRecipient.fullname}</div>
                      <div className="text-sm text-muted-foreground">
                        {selectedRecipient.email} • {selectedRecipient.role}
                      </div>
                    </div>
                    {getRelationshipBadge(selectedRecipient)}
                  </div>
                </div>
              )}

              {/* Amount Input */}
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transfer Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <span className="text-gray-500">₱</span>
                        </div>
                        <Input
                          {...field}
                          type="text"
                          placeholder="0.00"
                          className="pl-8"
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^\d.]/g, "");
                            const regex = /^\d*\.?\d{0,2}$/;
                            if (regex.test(value) || value === "") {
                              field.onChange(value);
                            }
                          }}
                        />
                      </div>
                    </FormControl>
                    {transferAmount > 0 && (
                      <div className="text-xs text-muted-foreground">
                        {transferAmount > availableBalance ? (
                          <div className="flex items-center gap-1 text-red-600">
                            <AlertCircle className="h-3 w-3" />
                            Insufficient balance
                          </div>
                        ) : (
                          `Remaining balance: ${formatCurrency(availableBalance - transferAmount)}`
                        )}
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Transfer Summary */}
              {transferAmount > 0 && selectedRecipient && transferAmount <= availableBalance && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="text-sm font-medium mb-3">Transfer Summary</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>From:</span>
                      <span>{user?.fullname}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>To:</span>
                      <span>{selectedRecipient.fullname}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-medium">
                      <span>Amount:</span>
                      <span>{formatCurrency(transferAmount)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Reason */}
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transfer Reason</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select reason" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="commission_payment">Commission Payment</SelectItem>
                        <SelectItem value="bonus_distribution">Bonus Distribution</SelectItem>
                        <SelectItem value="balance_adjustment">Balance Adjustment</SelectItem>
                        <SelectItem value="settlement">Settlement</SelectItem>
                        <SelectItem value="advance_payment">Advance Payment</SelectItem>
                        <SelectItem value="refund">Refund</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Additional notes about this transfer..."
                        className="resize-none"
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={transferMutation.isPending || transferAmount > availableBalance}
                  className="flex-1"
                >
                  {transferMutation.isPending ? "Processing..." : "Transfer"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}