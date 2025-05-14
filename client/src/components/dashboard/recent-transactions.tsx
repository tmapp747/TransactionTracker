import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowDownCircle, 
  ArrowUpCircle,
  Plus
} from "lucide-react";
import { TransactionModal } from "@/components/transactions/transaction-modal";
import { Transaction } from "@shared/schema";

interface RecentTransactionsProps {
  transactions: Transaction[];
  users: any[];
  onReview: (transaction: Transaction) => void;
  onFilter: (type: string) => void;
  onCreateTransaction: () => void;
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  loading?: boolean;
}

export function RecentTransactions({
  transactions,
  users,
  onReview,
  onFilter,
  onCreateTransaction,
  totalCount,
  currentPage,
  onPageChange,
  pageSize,
  loading = false,
}: RecentTransactionsProps) {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="px-2 py-1 bg-warning bg-opacity-10 text-warning border-warning">
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="px-2 py-1 bg-success bg-opacity-10 text-success border-success">
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="px-2 py-1 bg-destructive bg-opacity-10 text-destructive border-destructive">
            Rejected
          </Badge>
        );
      case "in_progress":
        return (
          <Badge variant="outline" className="px-2 py-1 bg-info bg-opacity-10 text-info border-info">
            In Progress
          </Badge>
        );
      case "more_info":
        return (
          <Badge variant="outline" className="px-2 py-1 bg-secondary bg-opacity-10 text-secondary border-secondary">
            More Info
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="px-2 py-1">
            {status}
          </Badge>
        );
    }
  };
  
  const totalPages = Math.ceil(totalCount / pageSize);
  
  const getUserByIdSimple = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user || { fullname: "Unknown", role: "unknown" };
  };
  
  const handleReview = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
  };
  
  const handleCloseModal = () => {
    setSelectedTransaction(null);
    onReview(selectedTransaction!);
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
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (d.toDateString() === today.toDateString()) {
      return `Today, ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    } else if (d.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    } else {
      return d.toLocaleDateString() + ', ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
  };

  return (
    <>
      <Card className="bg-white">
        <CardHeader className="p-4 border-b border-secondary-100 flex flex-col sm:flex-row justify-between">
          <CardTitle className="font-semibold text-lg text-secondary-900 mb-3 sm:mb-0">
            Recent Transaction Requests
          </CardTitle>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <Select onValueChange={onFilter} defaultValue="all">
              <SelectTrigger className="text-sm w-full sm:w-auto">
                <SelectValue placeholder="All Transactions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Transactions</SelectItem>
                <SelectItem value="deposit">Deposits</SelectItem>
                <SelectItem value="withdrawal">Withdrawals</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              size="sm" 
              className="w-full sm:w-auto"
              onClick={onCreateTransaction}
            >
              <Plus className="mr-1 h-4 w-4" /> New
            </Button>
          </div>
        </CardHeader>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Type
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-secondary-500">
                    {loading ? "Loading transactions..." : "No transactions found"}
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => {
                  const user = getUserByIdSimple(transaction.userId);
                  return (
                    <tr key={transaction.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Avatar className={`h-8 w-8 ${getAvatarColor(user.role)}`}>
                            <AvatarFallback>
                              {getInitials(user.fullname)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-secondary-900">
                              {user.fullname}
                            </div>
                            <div className="text-xs text-secondary-500">
                              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {transaction.type === "deposit" ? (
                            <ArrowDownCircle className="text-primary mr-1 h-4 w-4" />
                          ) : (
                            <ArrowUpCircle className="text-accent-600 mr-1 h-4 w-4" />
                          )}
                          <span className="text-sm text-secondary-900">
                            {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900">
                        ₱{typeof transaction.amount === 'string' 
                          ? parseFloat(transaction.amount).toFixed(0) 
                          : transaction.amount.toFixed(0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(transaction.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {formatDate(transaction.requestedAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <Button 
                          variant="link" 
                          className="text-primary hover:text-primary-800"
                          onClick={() => handleReview(transaction)}
                        >
                          {transaction.status === "pending" || transaction.status === "in_progress" 
                            ? "Review" 
                            : "View"}
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        <CardFooter className="px-4 py-3 border-t border-secondary-100 flex items-center justify-between">
          <div className="flex-1 hidden sm:block">
            <p className="text-sm text-secondary-700">
              Showing <span className="font-medium">{Math.min((currentPage - 1) * pageSize + 1, totalCount)}</span> to{" "}
              <span className="font-medium">{Math.min(currentPage * pageSize, totalCount)}</span> of{" "}
              <span className="font-medium">{totalCount}</span> results
            </p>
          </div>
          <div className="flex justify-between w-full sm:justify-end">
            <div className="sm:hidden flex-1">
              <p className="text-sm text-secondary-700">
                Page {currentPage} of {totalPages}
              </p>
            </div>
            <div className="flex space-x-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardFooter>
      </Card>
      
      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={handleCloseModal}
          user={getUserByIdSimple(selectedTransaction.userId)}
        />
      )}
    </>
  );
}
