import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TrendingUp, TrendingDown, Calendar, Clock, Receipt } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Transaction } from "@shared/schema";

interface BalanceHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: number;
  userName?: string;
}

interface BalanceHistoryItem {
  date: string;
  balance: number;
  transaction: Transaction;
}

export function BalanceHistoryModal({
  open,
  onOpenChange,
  userId,
  userName
}: BalanceHistoryModalProps) {
  const { data: balanceHistory = [], isLoading } = useQuery<BalanceHistoryItem[], Error>({
    queryKey: ["/api/balance-history", userId ? { userId } : {}],
    enabled: open,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getTransactionIcon = (type: string) => {
    return type === 'deposit' ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    );
  };

  const getTransactionColor = (type: string) => {
    return type === 'deposit' 
      ? 'text-green-600 bg-green-50 border-green-200' 
      : 'text-red-600 bg-red-50 border-red-200';
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      'approved': 'bg-green-100 text-green-800 border-green-300',
      'pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'rejected': 'bg-red-100 text-red-800 border-red-300',
      'in_progress': 'bg-blue-100 text-blue-800 border-blue-300'
    };
    
    return (
      <Badge variant="outline" className={colors[status as keyof typeof colors] || 'neon-container text-foreground'}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Balance History
          </DialogTitle>
          <DialogDescription>
            {userName ? `Transaction history for ${userName}` : 'Your complete transaction history'}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="h-4 bg-muted rounded w-24"></div>
                          <div className="h-3 bg-muted rounded w-32"></div>
                        </div>
                        <div className="h-6 bg-muted rounded w-20"></div>
                      </div>
                      <div className="h-3 bg-muted rounded w-16"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : balanceHistory.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">No Transaction History</h3>
              <p className="text-sm text-muted-foreground">
                No approved transactions found. Your balance history will appear here once you have completed transactions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {balanceHistory.map((item, index) => (
                <Card key={`${item.transaction.id}-${index}`} className="border-l-4 border-l-primary/20">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg border ${getTransactionColor(item.transaction.type)}`}>
                          {getTransactionIcon(item.transaction.type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium capitalize">
                              {item.transaction.type}
                            </h4>
                            {getStatusBadge(item.transaction.status)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(item.date), 'MMM dd, yyyy HH:mm')}
                            </div>
                            {item.transaction.paymentMethod && (
                              <div className="flex items-center gap-1">
                                <Receipt className="h-3 w-3" />
                                {item.transaction.paymentMethod}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-semibold ${
                          item.transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {item.transaction.type === 'deposit' ? '+' : '-'}
                          {formatCurrency(parseFloat(item.transaction.amount.toString()))}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Balance: {formatCurrency(item.balance)}
                        </div>
                      </div>
                    </div>

                    {item.transaction.adminNotes && (
                      <div className="mt-3 p-2 bg-muted/50 rounded text-sm">
                        <span className="font-medium">Admin Notes: </span>
                        {item.transaction.adminNotes}
                      </div>
                    )}

                    {/* Transaction ID */}
                    <div className="mt-2 text-xs text-muted-foreground">
                      Transaction ID: #{item.transaction.id}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}