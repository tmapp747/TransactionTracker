import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Transaction } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, ArrowDownCircle, ArrowUpCircle, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface TransactionModalProps {
  transaction: Transaction;
  onClose: () => void;
  user: {
    fullname: string;
    role: string;
  };
}

export function TransactionModal({ transaction, onClose, user }: TransactionModalProps) {
  const { user: currentUser } = useAuth();
  const [notes, setNotes] = useState(transaction.adminNotes || "");
  const [showModal, setShowModal] = useState(true);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const isAdmin = currentUser?.role === "admin";
  const isPending = transaction.status === "pending" || transaction.status === "in_progress";
  
  const updateTransaction = useMutation({
    mutationFn: async ({ status, notes }: { status: string; notes: string }) => {
      const response = await apiRequest("PATCH", `/api/transactions/${transaction.id}`, {
        status,
        adminNotes: notes,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Transaction updated",
        description: "The transaction has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      handleClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update transaction",
        variant: "destructive",
      });
    },
  });
  
  const handleUpdateStatus = (status: string) => {
    if (isAdmin) {
      updateTransaction.mutate({ status, notes });
    }
  };
  
  const handleClose = () => {
    setShowModal(false);
    onClose();
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-warning bg-opacity-10 text-warning border-warning">
            <AlertCircle className="h-3 w-3" /> Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-success bg-opacity-10 text-success border-success">
            <CheckCircle className="h-3 w-3" /> Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-destructive bg-opacity-10 text-destructive border-destructive">
            <XCircle className="h-3 w-3" /> Rejected
          </Badge>
        );
      case "in_progress":
        return (
          <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-info bg-opacity-10 text-info border-info">
            <Loader2 className="h-3 w-3 animate-spin" /> In Progress
          </Badge>
        );
      case "more_info":
        return (
          <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-secondary bg-opacity-10 text-secondary border-secondary">
            <AlertCircle className="h-3 w-3" /> More Info
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            {status}
          </Badge>
        );
    }
  };
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString();
  };
  
  const formatAmount = (amount: string | number) => {
    return `₱${typeof amount === 'string' 
      ? parseFloat(amount).toFixed(0) 
      : amount.toFixed(0)}`;
  };

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {transaction.type === "deposit" ? (
              <ArrowDownCircle className="text-primary h-5 w-5" />
            ) : (
              <ArrowUpCircle className="text-accent-600 h-5 w-5" />
            )}
            <span className="capitalize">{transaction.type}</span>{" "}
            {getStatusBadge(transaction.status)}
          </DialogTitle>
          <DialogDescription>
            Transaction #{transaction.id} submitted on {formatDate(transaction.requestedAt)}
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-5 py-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback>
                {getInitials(user.fullname)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium">{user.fullname}</h3>
              <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Amount</p>
              <p className="text-xl font-semibold mt-1">{formatAmount(transaction.amount)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <p className="text-base mt-1">{getStatusBadge(transaction.status)}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Requested</p>
              <p className="text-sm mt-1">{formatDate(transaction.requestedAt)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Processed</p>
              <p className="text-sm mt-1">
                {transaction.processedAt 
                  ? formatDate(transaction.processedAt) 
                  : "Not processed yet"}
              </p>
            </div>
          </div>
          
          {transaction.paymentMethod && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Payment Method</p>
              <p className="text-sm mt-1 capitalize">{transaction.paymentMethod.replace('_', ' ')}</p>
            </div>
          )}
          
          {transaction.receiptImageUrl && (
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Receipt</p>
              <div className="border rounded-md w-full h-40 bg-muted flex items-center justify-center">
                <p className="text-muted-foreground text-sm">Receipt image preview</p>
              </div>
            </div>
          )}
          
          {isAdmin && isPending && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Admin Notes</p>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes for this transaction..."
                className="mt-2"
              />
            </div>
          )}
          
          {!isAdmin && transaction.adminNotes && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Admin Notes</p>
              <p className="text-sm mt-1 p-3 border rounded-md bg-secondary-50">{transaction.adminNotes}</p>
            </div>
          )}
        </div>
        
        <DialogFooter className="flex gap-2">
          {isAdmin && isPending ? (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => handleUpdateStatus("rejected")}
                disabled={updateTransaction.isPending}
              >
                {updateTransaction.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Reject"
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => handleUpdateStatus("more_info")}
                disabled={updateTransaction.isPending}
              >
                Request Info
              </Button>
              <Button 
                variant="default" 
                onClick={() => handleUpdateStatus("approved")}
                disabled={updateTransaction.isPending}
              >
                {updateTransaction.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Approve"
                )}
              </Button>
            </>
          ) : (
            <Button onClick={handleClose} className="ml-auto">
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
