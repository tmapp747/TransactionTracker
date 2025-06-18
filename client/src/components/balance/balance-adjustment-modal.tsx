import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, AlertTriangle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { User } from "@shared/schema";

interface BalanceAdjustmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
  currentBalance: number;
}

export function BalanceAdjustmentModal({
  open,
  onOpenChange,
  user,
  currentBalance
}: BalanceAdjustmentModalProps) {
  const [adjustmentType, setAdjustmentType] = useState<'credit' | 'debit'>('credit');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const adjustBalanceMutation = useMutation({
    mutationFn: async (data: { userId: number; amount: string; reason: string; type: string }) => {
      const response = await apiRequest("POST", "/api/user-balance/adjust", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Balance adjusted successfully",
        description: `${user.fullname}'s balance has been ${adjustmentType === 'credit' ? 'credited' : 'debited'} with ₱${parseFloat(amount).toLocaleString()}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user-balance"] });
      onOpenChange(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to adjust balance",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setAmount('');
    setReason('');
    setAdjustmentType('credit');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !reason) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid positive amount",
        variant: "destructive",
      });
      return;
    }

    if (adjustmentType === 'debit' && numAmount > currentBalance) {
      toast({
        title: "Insufficient balance",
        description: "Cannot debit more than the current balance",
        variant: "destructive",
      });
      return;
    }

    adjustBalanceMutation.mutate({
      userId: user.id,
      amount: amount,
      reason: reason,
      type: adjustmentType
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const previewNewBalance = () => {
    const numAmount = parseFloat(amount) || 0;
    if (adjustmentType === 'credit') {
      return currentBalance + numAmount;
    } else {
      return currentBalance - numAmount;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adjust Balance</DialogTitle>
          <DialogDescription>
            Manually adjust the balance for {user.fullname} (@{user.username})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Info */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="font-medium">{user.fullname}</p>
              <p className="text-sm text-muted-foreground">@{user.username}</p>
              <Badge variant="outline" className="mt-1 capitalize">
                {user.role.replace('_', ' ')}
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Current Balance</p>
              <p className="text-lg font-semibold">{formatCurrency(currentBalance)}</p>
            </div>
          </div>

          {/* Adjustment Type */}
          <div className="space-y-3">
            <Label>Adjustment Type</Label>
            <RadioGroup
              value={adjustmentType}
              onValueChange={(value) => setAdjustmentType(value as 'credit' | 'debit')}
              className="flex gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="credit" id="credit" />
                <Label htmlFor="credit" className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-green-600" />
                  Credit (Add funds)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="debit" id="debit" />
                <Label htmlFor="debit" className="flex items-center gap-2">
                  <Minus className="h-4 w-4 text-red-600" />
                  Debit (Remove funds)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (PHP)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">₱</span>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="pl-8"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Adjustment</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this balance adjustment is being made..."
              className="min-h-[80px]"
              required
            />
          </div>

          {/* Preview */}
          {amount && parseFloat(amount) > 0 && (
            <div className="p-4 border rounded-lg bg-muted/30">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium">Preview</span>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Current Balance:</span>
                  <span>{formatCurrency(currentBalance)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Adjustment:</span>
                  <span className={adjustmentType === 'credit' ? 'text-green-600' : 'text-red-600'}>
                    {adjustmentType === 'credit' ? '+' : '-'}{formatCurrency(parseFloat(amount) || 0)}
                  </span>
                </div>
                <div className="flex justify-between font-medium border-t pt-1">
                  <span>New Balance:</span>
                  <span>{formatCurrency(previewNewBalance())}</span>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={adjustBalanceMutation.isPending || !amount || !reason}
              className="flex-1"
            >
              {adjustBalanceMutation.isPending ? "Processing..." : "Confirm Adjustment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}