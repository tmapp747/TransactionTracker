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
      <Card className="neon-container">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg text-yellow-300">Account Balance</CardTitle>
            <Wallet className="h-5 w-5 text-yellow-300" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-8 glass-card rounded w-32"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-4 bg-white/20 rounded w-20"></div>
                <div className="h-6 bg-white/20 rounded w-24"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-white/20 rounded w-20"></div>
                <div className="h-6 bg-white/20 rounded w-24"></div>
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
    <Card className="glass-card">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2 text-yellow-300">
            <Wallet className="h-5 w-5 text-yellow-300" />
            Account Balance
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setBalanceVisible(!balanceVisible)}
            className="h-8 w-8 hover:bg-white/10"
          >
            {balanceVisible ? <EyeOff className="h-4 w-4 text-yellow-300" /> : <Eye className="h-4 w-4 text-yellow-300" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Balance */}
        <div className="text-center p-4 enhanced-glass-card rounded-lg">
          <p className="text-sm text-yellow-300 font-medium mb-1">Current Balance</p>
          <h2 className="text-3xl font-bold text-white neon-text-green">
            {balanceVisible ? formatCurrency(currentBalance) : "••••••••"}
          </h2>
          {pendingDeposits > 0 || pendingWithdrawals > 0 ? (
            <p className="text-xs text-white/70 mt-1">
              Available: {balanceVisible ? formatCurrency(availableBalance) : "••••••"}
            </p>
          ) : null}
        </div>

        {/* Pending Transactions */}
        {(pendingDeposits > 0 || pendingWithdrawals > 0) && (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 enhanced-glass-card rounded-lg border border-green-400/30">
              <div className="flex items-center justify-center gap-1 mb-1">
                <TrendingUp className="h-4 w-4 text-green-400" />
                <span className="text-xs text-green-400 font-medium">Pending Deposits</span>
              </div>
              <p className="text-sm font-semibold text-white">
                {balanceVisible ? `₱${formatAmount(pendingDeposits)}` : "••••••"}
              </p>
            </div>

            <div className="text-center p-3 enhanced-glass-card rounded-lg border border-orange-400/30">
              <div className="flex items-center justify-center gap-1 mb-1">
                <TrendingDown className="h-4 w-4 text-orange-400" />
                <span className="text-xs text-orange-400 font-medium">Pending Withdrawals</span>
              </div>
              <p className="text-sm font-semibold text-white">
                {balanceVisible ? `₱${formatAmount(pendingWithdrawals)}` : "••••••"}
              </p>
            </div>
          </div>
        )}

        {/* Total Statistics */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/20">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline" className="text-green-400 border-green-400 bg-green-400/20">
                <TrendingUp className="h-3 w-3 mr-1" />
                Total In
              </Badge>
            </div>
            <p className="text-lg font-semibold text-white">
              {balanceVisible ? `₱${formatAmount(totalDeposited)}` : "••••••••"}
            </p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline" className="text-red-400 border-red-400 bg-red-400/20">
                <TrendingDown className="h-3 w-3 mr-1" />
                Total Out
              </Badge>
            </div>
            <p className="text-lg font-semibold text-white">
              {balanceVisible ? `₱${formatAmount(totalWithdrawn)}` : "••••••••"}
            </p>
          </div>
        </div>

        {/* Admin Actions */}
        {showActions && (
          <div className="flex gap-2 pt-4 border-t border-white/20">
            <Button
              variant="outline"
              size="sm"
              onClick={onAdjustBalance}
              className="flex-1 btn-blue"
            >
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Adjust Balance
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onViewHistory}
              className="flex-1 btn-green"
            >
              View History
            </Button>
          </div>
        )}

        {/* Last Updated */}
        {balance?.lastUpdated && (
          <p className="text-xs text-white/70 text-center">
            Last updated: {new Date(balance.lastUpdated).toLocaleString('en-PH')}
          </p>
        )}
      </CardContent>
    </Card>
  );
}