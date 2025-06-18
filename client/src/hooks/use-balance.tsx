import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { UserBalance } from "@shared/schema";

interface BalanceAdjustmentData {
  userId: number;
  amount: string;
  reason: string;
  type: 'credit' | 'debit';
}

interface BalanceHistoryItem {
  date: string;
  balance: number;
  transaction: any;
}

export function useBalance(userId?: number) {
  return useQuery<UserBalance, Error>({
    queryKey: ["/api/user-balance", userId ? { userId } : {}],
    enabled: true,
  });
}

export function useBalanceHistory(userId?: number) {
  return useQuery<BalanceHistoryItem[], Error>({
    queryKey: ["/api/balance-history", userId ? { userId } : {}],
    enabled: false, // Only fetch when explicitly requested
  });
}

export function useBalanceAdjustment() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BalanceAdjustmentData) => {
      const response = await apiRequest("POST", "/api/user-balance/adjust", data);
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Balance adjusted successfully",
        description: `Balance ${variables.type === 'credit' ? 'credited' : 'debited'} with ₱${parseFloat(variables.amount).toLocaleString()}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user-balance"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to adjust balance",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useCurrentBalance() {
  const { data: balance, isLoading, error } = useBalance();
  
  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numValue || 0);
  };

  const currentBalance = parseFloat(balance?.currentBalance || "0");
  const pendingDeposits = parseFloat(balance?.pendingDeposits || "0");
  const pendingWithdrawals = parseFloat(balance?.pendingWithdrawals || "0");
  const availableBalance = currentBalance - pendingWithdrawals;

  return {
    balance,
    isLoading,
    error,
    currentBalance,
    pendingDeposits,
    pendingWithdrawals,
    availableBalance,
    formatCurrency,
    formattedCurrentBalance: formatCurrency(currentBalance),
    formattedAvailableBalance: formatCurrency(availableBalance),
  };
}