import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, EyeOff, TrendingUp, TrendingDown, Wallet, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UserBalance } from "@shared/schema";

interface BalanceCardProps {
  userId?: number;
  showActions?: boolean;
  onAdjustBalance?: () => void;
  onViewHistory?: () => void;
}

export function BalanceCard({ 
  userId, 
  showActions = false, 
  onAdjustBalance, 
  onViewHistory 
}: BalanceCardProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);

  const { data: balance, isLoading } = useQuery<UserBalance, Error>({
    queryKey: ["/api/user-balance", userId ? { userId } : {}],
    enabled: true,
  });

  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numValue || 0);
  };

  const formatAmount = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return numValue.toLocaleString('en-PH', { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg">Account Balance</CardTitle>
            <Wallet className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-32"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-20"></div>
                <div className="h-6 bg-muted rounded w-24"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-20"></div>
                <div className="h-6 bg-muted rounded w-24"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentBalance = parseFloat(balance?.currentBalance || "0");
  const pendingDeposits = parseFloat(balance?.pendingDeposits || "0");
  const pendingWithdrawals = parseFloat(balance?.pendingWithdrawals || "0");
  const totalDeposited = parseFloat(balance?.totalDeposited || "0");
  const totalWithdrawn = parseFloat(balance?.totalWithdrawn || "0");

  const availableBalance = currentBalance - pendingWithdrawals;

  return (
    <Card className="gradient-border">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Account Balance
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setBalanceVisible(!balanceVisible)}
            className="h-8 w-8"
          >
            {balanceVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Balance */}
        <div className="text-center p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg">
          <p className="text-sm text-muted-foreground font-medium mb-1">Current Balance</p>
          <h2 className="text-3xl font-bold text-primary">
            {balanceVisible ? formatCurrency(currentBalance) : "••••••••"}
          </h2>
          {pendingDeposits > 0 || pendingWithdrawals > 0 ? (
            <p className="text-xs text-muted-foreground mt-1">
              Available: {balanceVisible ? formatCurrency(availableBalance) : "••••••"}
            </p>
          ) : null}
        </div>

        {/* Pending Transactions */}
        {(pendingDeposits > 0 || pendingWithdrawals > 0) && (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-xs text-green-700 font-medium">Pending Deposits</span>
              </div>
              <p className="text-sm font-semibold text-green-800">
                {balanceVisible ? `₱${formatAmount(pendingDeposits)}` : "••••••"}
              </p>
            </div>

            <div className="text-center p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <TrendingDown className="h-4 w-4 text-orange-600" />
                <span className="text-xs text-orange-700 font-medium">Pending Withdrawals</span>
              </div>
              <p className="text-sm font-semibold text-orange-800">
                {balanceVisible ? `₱${formatAmount(pendingWithdrawals)}` : "••••••"}
              </p>
            </div>
          </div>
        )}

        {/* Total Statistics */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline" className="text-green-600 border-green-300">
                <TrendingUp className="h-3 w-3 mr-1" />
                Total In
              </Badge>
            </div>
            <p className="text-lg font-semibold text-green-700">
              {balanceVisible ? `₱${formatAmount(totalDeposited)}` : "••••••••"}
            </p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline" className="text-red-600 border-red-300">
                <TrendingDown className="h-3 w-3 mr-1" />
                Total Out
              </Badge>
            </div>
            <p className="text-lg font-semibold text-red-700">
              {balanceVisible ? `₱${formatAmount(totalWithdrawn)}` : "••••••••"}
            </p>
          </div>
        </div>

        {/* Admin Actions */}
        {showActions && (
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={onAdjustBalance}
              className="flex-1"
            >
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Adjust Balance
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onViewHistory}
              className="flex-1"
            >
              View History
            </Button>
          </div>
        )}

        {/* Last Updated */}
        {balance?.lastUpdated && (
          <p className="text-xs text-muted-foreground text-center">
            Last updated: {new Date(balance.lastUpdated).toLocaleString('en-PH')}
          </p>
        )}
      </CardContent>
    </Card>
  );
}