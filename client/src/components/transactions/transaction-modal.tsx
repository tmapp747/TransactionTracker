import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { EnhancedTransactionForm } from "./enhanced-transaction-form";
import { Banknote, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";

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
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSuccess = () => {
    setIsOpen(false);
    if (onSuccess) {
      onSuccess();
    }
  };

  // Show loading state while checking for media query
  if (!isMounted) return null;

  // Custom trigger for the modal/drawer
  const customTrigger = trigger || (
    <Button 
      className={`${className} flex items-center gap-2 font-medium`}
      size={isDesktop ? "default" : "sm"}
    >
      {type === "deposit" ? (
        <>
          <ArrowDownCircle className="h-4 w-4" />
          Make Deposit
        </>
      ) : (
        <>
          <ArrowUpCircle className="h-4 w-4" />
          Request Withdrawal
        </>
      )}
    </Button>
  );
  
  // Title and description based on transaction type
  const title = type === "deposit" ? "Make a Deposit" : "Request a Withdrawal";
  const description = type === "deposit"
    ? "Add funds to your account using your preferred payment method."
    : "Withdraw funds from your account to your preferred payment method.";

  // Desktop: Use Dialog component
  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          {customTrigger}
        </DialogTrigger>
        <DialogContent className="sm:max-w-[95%] md:max-w-[700px] w-full p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 bg-primary-50/50 border-b">
            <div className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-primary-600" />
              <DialogTitle className="text-lg font-semibold">
                {title}
              </DialogTitle>
            </div>
            <DialogDescription>
              {description}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4 max-h-[75vh] overflow-y-auto">
            <EnhancedTransactionForm
              type={type}
              onSuccess={handleSuccess}
              onCancel={() => setIsOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Mobile: Use Drawer component
  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        {customTrigger}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="bg-primary-50/50 border-b">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-primary-600" />
            <DrawerTitle>{title}</DrawerTitle>
          </div>
          <DrawerDescription>
            {description}
          </DrawerDescription>
        </DrawerHeader>
        <div className="px-4 py-3 max-h-[70vh] overflow-y-auto">
          <EnhancedTransactionForm
            type={type}
            onSuccess={handleSuccess}
            onCancel={() => setIsOpen(false)}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}