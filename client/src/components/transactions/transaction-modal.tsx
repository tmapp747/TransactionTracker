import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EnhancedTransactionForm } from "./enhanced-transaction-form";

interface TransactionModalProps {
  type: "deposit" | "withdrawal";
  trigger?: React.ReactNode;
  className?: string;
  onSuccess?: () => void;
}

export function TransactionModal({
  type,
  trigger,
  className,
  onSuccess,
}: TransactionModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSuccess = () => {
    setIsOpen(false);
    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className={className}>
            {type === "deposit" ? "Make Deposit" : "Request Withdrawal"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>
            {type === "deposit" ? "Make a Deposit" : "Request a Withdrawal"}
          </DialogTitle>
          <DialogDescription>
            {type === "deposit"
              ? "Add funds to your account using your preferred payment method."
              : "Withdraw funds from your account to your preferred payment method."}
          </DialogDescription>
        </DialogHeader>
        <EnhancedTransactionForm
          type={type}
          onSuccess={handleSuccess}
          onCancel={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}