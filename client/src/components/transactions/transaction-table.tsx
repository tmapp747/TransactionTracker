import { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowDownCircle, 
  ArrowUpCircle 
} from "lucide-react";
import { Transaction, User } from "@shared/schema";

interface TransactionTableProps {
  transactions: Transaction[];
  users: User[];
  onViewTransaction: (transaction: Transaction) => void;
  isLoading?: boolean;
}

export function TransactionTable({
  transactions,
  users,
  onViewTransaction,
  isLoading = false,
}: TransactionTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Calculate pagination
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = transactions.slice(startIndex, endIndex);
  
  const navigateToPage = (page: number) => {
    setCurrentPage(page);
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-warning bg-opacity-10 text-warning border-warning">
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="bg-success bg-opacity-10 text-success border-success">
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-destructive bg-opacity-10 text-destructive border-destructive">
            Rejected
          </Badge>
        );
      case "in_progress":
        return (
          <Badge variant="outline" className="bg-info bg-opacity-10 text-info border-info">
            In Progress
          </Badge>
        );
      case "more_info":
        return (
          <Badge variant="outline" className="bg-secondary bg-opacity-10 text-secondary border-secondary">
            More Info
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
  
  const getUserById = (userId: number) => {
    return users.find(user => user.id === userId) || { 
      fullname: "Unknown User", 
      role: "unknown" 
    };
  };
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  const getAvatarColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-primary-100 text-primary-700";
      case "agent":
        return "bg-accent-400 bg-opacity-20 text-accent-600";
      case "player":
        return "bg-success bg-opacity-20 text-success";
      default:
        return "bg-secondary-100 text-secondary-700";
    }
  };
  
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className="rounded-md border">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Loading transactions...
                </TableCell>
              </TableRow>
            ) : currentTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No transactions found
                </TableCell>
              </TableRow>
            ) : (
              currentTransactions.map((transaction) => {
                const user = getUserById(transaction.userId);
                return (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">#{transaction.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className={getAvatarColor(user.role)}>
                          <AvatarFallback>{getInitials(user.fullname)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.fullname}</div>
                          <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        {transaction.type === "deposit" ? (
                          <ArrowDownCircle className="text-primary mr-2 h-4 w-4" />
                        ) : (
                          <ArrowUpCircle className="text-accent-600 mr-2 h-4 w-4" />
                        )}
                        <span className="capitalize">{transaction.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      ${typeof transaction.amount === 'string' 
                        ? parseFloat(transaction.amount).toFixed(2) 
                        : transaction.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                    <TableCell>{formatDate(transaction.requestedAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="link" 
                        onClick={() => onViewTransaction(transaction)}
                      >
                        {transaction.status === "pending" || transaction.status === "in_progress" 
                          ? "Review" 
                          : "View"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      {transactions.length > itemsPerPage && (
        <div className="flex items-center justify-between px-4 py-3 border-t">
          <div className="flex-1 text-sm text-muted-foreground">
            Showing <span className="font-medium">{startIndex + 1}</span> to{" "}
            <span className="font-medium">{Math.min(endIndex, transactions.length)}</span> of{" "}
            <span className="font-medium">{transactions.length}</span> transactions
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                // Show first page, last page, current page, and pages around current
                let pageToShow;
                if (totalPages <= 5) {
                  pageToShow = i + 1;
                } else if (currentPage <= 3) {
                  pageToShow = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageToShow = totalPages - 4 + i;
                } else {
                  pageToShow = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageToShow}
                    variant={currentPage === pageToShow ? "default" : "outline"}
                    size="sm"
                    onClick={() => navigateToPage(pageToShow)}
                    className="w-8 h-8 p-0"
                  >
                    {pageToShow}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateToPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
