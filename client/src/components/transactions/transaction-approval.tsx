import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { formatPhpCurrency } from "@shared/philippine-config";
import { FileUpload } from "@/components/ui/file-upload";
import { ReceiptViewer } from "@/components/transactions/receipt-viewer";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CreditCard,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Loader2,
  InfoIcon,
  User,
  CalendarClock,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface TransactionApprovalProps {
  transaction: Transaction;
  onSuccess?: () => void;
}

export function TransactionApproval({
  transaction,
  onSuccess,
}: TransactionApprovalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Check if user can approve this transaction
  const canApprove = user && ["admin", "owner", "loader"].includes(user.role);

  // State for approval actions
  const [approvalAction, setApprovalAction] = useState<"approve" | "reject" | null>(null);

  // Mutation for uploading receipt
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      setIsUploading(true);
      setUploadError(null);
      
      try {
        // Create form data
        const formData = new FormData();
        formData.append("receipt", file);
        formData.append("transactionId", transaction.id.toString());
        
        // Upload the file
        const response = await fetch("/api/upload-receipt", {
          method: "POST",
          body: formData,
        });
        
        if (!response.ok) {
          throw new Error("Failed to upload receipt");
        }
        
        return await response.json();
      } catch (error) {
        setUploadError((error as Error).message);
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    onSuccess: () => {
      toast({
        title: "Receipt uploaded",
        description: "The receipt has been uploaded successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload receipt",
        variant: "destructive",
      });
    },
  });

  // Mutation for approving/rejecting transaction
  const approvalMutation = useMutation({
    mutationFn: async (data: { status: string; notes: string }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/transactions/${transaction.id}/status`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: `Transaction ${approvalAction === "approve" ? "approved" : "rejected"}`,
        description: `The transaction has been ${approvalAction === "approve" ? "approved" : "rejected"} successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      setIsOpen(false);
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Action failed",
        description: error.message || `Failed to ${approvalAction} transaction`,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleApproval = (action: "approve" | "reject") => {
    setApprovalAction(action);
    approvalMutation.mutate({
      status: action === "approve" ? "approved" : "rejected",
      notes: approvalNotes,
    });
  };

  // Format the timestamp
  const formattedDate = new Date(transaction.requestedAt).toLocaleString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  // Color coding for status badges
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "destructive";
      case "pending":
        return "warning";
      default:
        return "secondary";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-1"
        >
          {transaction.status === "pending" ? (
            <>
              <InfoIcon className="h-4 w-4" />
              <span>Review</span>
            </>
          ) : (
            <>
              <InfoIcon className="h-4 w-4" />
              <span>Details</span>
            </>
          )}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Transaction #{transaction.id}
            <Badge
              className="ml-2"
              variant={getStatusColor(transaction.status) as any}
            >
              {transaction.status.toUpperCase()}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            View and manage this transaction request
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Transaction details */}
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center justify-between py-1 border-b">
              <div className="text-sm font-medium">Type</div>
              <div className="font-medium capitalize">{transaction.type}</div>
            </div>
            
            <div className="flex items-center justify-between py-1 border-b">
              <div className="text-sm font-medium">Amount</div>
              <div className="font-medium text-lg">
                {formatPhpCurrency(Number(transaction.amount))}
              </div>
            </div>
            
            <div className="flex items-center justify-between py-1 border-b">
              <div className="text-sm font-medium">Payment Method</div>
              <div className="font-medium">
                {transaction.paymentMethod || "Not specified"}
              </div>
            </div>
            
            <div className="flex items-center justify-between py-1 border-b">
              <div className="text-sm font-medium">Requested by</div>
              <div className="flex items-center">
                <User className="h-4 w-4 mr-1" />
                <span>User #{transaction.userId}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between py-1 border-b">
              <div className="text-sm font-medium">Date</div>
              <div className="flex items-center">
                <CalendarClock className="h-4 w-4 mr-1" />
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>
          
          {/* Receipt section */}
          <div className="border rounded-md p-3">
            <h3 className="text-sm font-medium mb-2">Transaction Receipt</h3>
            
            {transaction.receiptImageUrl ? (
              <div className="flex flex-col gap-2">
                <div className="bg-secondary/20 rounded-md p-2 flex items-center justify-between">
                  <span className="text-sm">Receipt uploaded</span>
                  <ReceiptViewer
                    imageUrl={transaction.receiptImageUrl}
                    transactionId={transaction.id}
                    buttonVariant="secondary"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-secondary/20 rounded-md p-3 text-center">
                <p className="text-sm text-muted-foreground mb-2">No receipt uploaded</p>
                {transaction.status === "pending" && (
                  <FileUpload
                    onFileChange={handleFileChange}
                    acceptedFileTypes="image/*"
                    maxSizeMB={2}
                    label=""
                    isLoading={isUploading}
                    error={uploadError}
                  />
                )}
              </div>
            )}
          </div>
          
          {/* Notes section - only for pending transactions */}
          {transaction.status === "pending" && canApprove && (
            <div>
              <label className="text-sm font-medium">
                Approval Notes
                <Textarea
                  placeholder="Add notes about this transaction approval/rejection"
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  className="mt-2"
                />
              </label>
            </div>
          )}
        </div>
        
        {/* Footer actions */}
        <DialogFooter className="flex sm:justify-between gap-2">
          {transaction.status === "pending" && canApprove ? (
            <>
              <Button
                type="button"
                variant="destructive"
                onClick={() => handleApproval("reject")}
                disabled={approvalMutation.isPending}
              >
                {approvalMutation.isPending && approvalAction === "reject" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="mr-2 h-4 w-4" />
                )}
                Reject
              </Button>
              
              <Button
                type="button"
                onClick={() => handleApproval("approve")}
                disabled={approvalMutation.isPending}
              >
                {approvalMutation.isPending && approvalAction === "approve" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                )}
                Approve
              </Button>
            </>
          ) : (
            <Button type="button" onClick={() => setIsOpen(false)}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}