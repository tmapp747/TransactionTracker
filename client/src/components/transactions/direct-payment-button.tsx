import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface DirectPaymentButtonProps {
  transactionType: 'deposit' | 'withdrawal';
  className?: string;
  buttonText?: string;
  onSuccess?: () => void;
}

export function DirectPaymentButton({
  transactionType,
  className,
  buttonText,
  onSuccess
}: DirectPaymentButtonProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  const createPaymentMutation = useMutation({
    mutationFn: async (data: { amount: number }) => {
      const res = await apiRequest("POST", "/api/payments/direct-gateway", {
        amount: data.amount,
        paymentMethodId: "direct_gateway",
        transactionType
      });
      return res.json();
    },
    onSuccess: (data) => {
      // Set redirect URL to show in dialog
      setRedirectUrl(data.paymentUrl);
      
      toast({
        title: "Payment initiated",
        description: "Your payment is being processed. You will be redirected to the payment page.",
      });
      
      // In a real implementation, we would redirect to the payment gateway
      // window.location.href = data.paymentUrl;
      
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message || "Failed to initiate payment",
        variant: "destructive",
      });
    }
  });

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow only numbers and up to 2 decimal places
    const value = e.target.value.replace(/[^\d.]/g, "");
    const regex = /^\d*\.?\d{0,2}$/;
    
    if (regex.test(value) || value === "") {
      setAmount(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount greater than 0",
        variant: "destructive",
      });
      return;
    }
    
    createPaymentMutation.mutate({ amount: parseFloat(amount) });
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setAmount("");
    setRedirectUrl(null);
  };

  return (
    <>
      <Button 
        onClick={() => setIsDialogOpen(true)} 
        className={className}
        variant="default"
      >
        {buttonText || `Direct ${transactionType === 'deposit' ? 'Deposit' : 'Withdrawal'}`}
      </Button>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {transactionType === 'deposit' ? 'Online Deposit' : 'Online Withdrawal'}
            </DialogTitle>
            <DialogDescription>
              {transactionType === 'deposit' 
                ? 'Add funds to your account using our secure payment gateway.'
                : 'Withdraw funds from your account using our secure payment gateway.'}
            </DialogDescription>
          </DialogHeader>
          
          {redirectUrl ? (
            <>
              <div className="py-4">
                <p className="text-sm mb-2">Your payment has been initiated. Click the button below to proceed to the payment page:</p>
                <div className="bg-muted p-3 rounded text-xs font-mono break-all">
                  {redirectUrl}
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => window.open(redirectUrl, '_blank')}>
                  Proceed to Payment
                </Button>
                <Button variant="outline" onClick={closeDialog}>
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="amount">Amount (₱)</Label>
                  <Input
                    id="amount"
                    type="text"
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    autoFocus
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {transactionType === 'deposit'
                    ? 'You will be redirected to our secure payment gateway to complete your deposit.'
                    : 'You will be redirected to our secure payment gateway to provide your bank details for the withdrawal.'}
                </p>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createPaymentMutation.isPending || !amount}
                >
                  {createPaymentMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {transactionType === 'deposit' ? 'Deposit Now' : 'Withdraw Now'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}