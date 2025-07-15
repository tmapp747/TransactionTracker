import { CreditCard, Wallet, Check, Pencil, Trash } from "lucide-react";
import { BankAccount } from "@shared/schema";
import { Button } from "@/components/ui/button";

interface BankAccountCardProps {
  account: BankAccount;
  isEWallet?: boolean;
  onEdit: () => void;
  onRemove: () => void;
}

export function BankAccountCard({
  account,
  isEWallet = false,
  onEdit,
  onRemove,
}: BankAccountCardProps) {
  // Format the account number to show only the last 4 digits
  const formatAccountNumber = (number: string) => {
    if (isEWallet) return number;
    return `•••• ${number.slice(-4)}`;
  };

  return (
    <div className={`relative glass-card border ${account.isDefault ? 'border-primary' : 'border-secondary-600/30'} rounded-lg p-4 hover:shadow-md transition`}>
      {account.isDefault && (
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center px-2 py-1 text-xs rounded bg-primary-900/50 text-primary-300 border border-primary-600/30">
            <Check className="mr-1 h-3 w-3" /> Default
          </span>
        </div>
      )}
      
      <div className="flex items-start mb-3">
        <div className={isEWallet ? "bg-accent-400/20 rounded p-2 mr-3 border border-accent-600/30" : "bg-secondary-800/50 rounded p-2 mr-3 border border-secondary-600/30"}>
          {isEWallet ? (
            <Wallet className="text-xl text-accent-600 h-5 w-5" />
          ) : (
            <CreditCard className="text-xl text-secondary-300 h-5 w-5" />
          )}
        </div>
        <div>
          <h4 className="font-medium text-white">{account.bankName}</h4>
          <p className="text-xs text-secondary-300 capitalize">
            {account.accountType === "bank" ? "Bank Account" : "E-Wallet"}
            {account.isAdmin && " (Admin)"}
          </p>
        </div>
      </div>
      
      <div className="space-y-1 text-sm text-yellow-300">
        <p>Account: {formatAccountNumber(account.accountNumber)}</p>
        <p>Holder: {account.accountHolder}</p>
      </div>
      
      <div className="flex justify-end space-x-2 mt-3">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Pencil className="h-4 w-4 mr-1" /> Edit
        </Button>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive/90" onClick={onRemove}>
          <Trash className="h-4 w-4 mr-1" /> Remove
        </Button>
      </div>
    </div>
  );
}
