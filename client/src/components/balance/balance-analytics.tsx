import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  PieChart, 
  BarChart3,
  DollarSign,
  Target,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import { Transaction, UserBalance } from "@shared/schema";
import { format, subDays, startOfDay, endOfDay, parseISO, isAfter } from "date-fns";

interface BalanceAnalyticsProps {
  userId?: number;
}

export function BalanceAnalytics({ userId }: BalanceAnalyticsProps) {
  const { data: balance } = useQuery<UserBalance, Error>({
    queryKey: ["/api/user-balance", userId ? { userId } : {}],
  });

  const { data: transactions = [] } = useQuery<Transaction[], Error>({
    queryKey: ["/api/transactions", userId ? { userId } : {}],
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

  // Calculate analytics data
  const currentBalance = parseFloat(balance?.currentBalance || "0");
  const totalDeposited = parseFloat(balance?.totalDeposited || "0");
  const totalWithdrawn = parseFloat(balance?.totalWithdrawn || "0");
  const pendingDeposits = parseFloat(balance?.pendingDeposits || "0");
  const pendingWithdrawals = parseFloat(balance?.pendingWithdrawals || "0");

  // Weekly activity analysis
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), i);
    return {
      date,
      deposits: transactions
        .filter(t => 
          t.type === "deposit" && 
          t.status === "approved" &&
          isAfter(parseISO(t.processedAt?.toString() || ""), startOfDay(date)) &&
          !isAfter(parseISO(t.processedAt?.toString() || ""), endOfDay(date))
        )
        .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0),
      withdrawals: transactions
        .filter(t => 
          t.type === "withdrawal" && 
          t.status === "approved" &&
          isAfter(parseISO(t.processedAt?.toString() || ""), startOfDay(date)) &&
          !isAfter(parseISO(t.processedAt?.toString() || ""), endOfDay(date))
        )
        .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0)
    };
  }).reverse();

  // Transaction status breakdown
  const approvedTransactions = transactions.filter(t => t.status === "approved").length;
  const pendingTransactions = transactions.filter(t => t.status === "pending").length;
  const rejectedTransactions = transactions.filter(t => t.status === "rejected").length;
  const totalTransactions = transactions.length;

  // Monthly averages
  const thisMonthTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.requestedAt);
    const now = new Date();
    return transactionDate.getMonth() === now.getMonth() && 
           transactionDate.getFullYear() === now.getFullYear();
  });

  const monthlyDeposits = thisMonthTransactions
    .filter(t => t.type === "deposit" && t.status === "approved")
    .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);

  const monthlyWithdrawals = thisMonthTransactions
    .filter(t => t.type === "withdrawal" && t.status === "approved")
    .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);

  // Risk assessment
  const netFlow = totalDeposited - totalWithdrawn;
  const withdrawalRatio = totalDeposited > 0 ? (totalWithdrawn / totalDeposited) * 100 : 0;
  const pendingRatio = currentBalance > 0 ? ((pendingDeposits + pendingWithdrawals) / currentBalance) * 100 : 0;

  const getRiskLevel = () => {
    if (withdrawalRatio > 80) return { level: "High", color: "destructive" };
    if (withdrawalRatio > 60) return { level: "Medium", color: "warning" };
    return { level: "Low", color: "success" };
  };

  const risk = getRiskLevel();

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">Net Flow</p>
                <p className="text-lg font-semibold text-green-600">
                  {formatCurrency(netFlow)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-muted-foreground">Withdrawal Ratio</p>
                <p className="text-lg font-semibold">
                  {withdrawalRatio.toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-xs text-muted-foreground">This Month</p>
                <p className="text-lg font-semibold">
                  {thisMonthTransactions.length} txns
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              {risk.level === "Low" ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              )}
              <div>
                <p className="text-xs text-muted-foreground">Risk Level</p>
                <Badge variant={risk.color as any}>{risk.level}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends">Activity Trends</TabsTrigger>
          <TabsTrigger value="breakdown">Transaction Breakdown</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Weekly Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {last7Days.map((day, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{format(day.date, "EEE, MMM d")}</span>
                      <span className="text-muted-foreground">
                        {formatCurrency(day.deposits - day.withdrawals)}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <div className="flex-1">
                        <div className="text-xs text-green-600 mb-1">
                          Deposits: {formatCurrency(day.deposits)}
                        </div>
                        <Progress 
                          value={day.deposits > 0 ? Math.min((day.deposits / Math.max(...last7Days.map(d => d.deposits))) * 100, 100) : 0} 
                          className="h-2 bg-green-100"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-red-600 mb-1">
                          Withdrawals: {formatCurrency(day.withdrawals)}
                        </div>
                        <Progress 
                          value={day.withdrawals > 0 ? Math.min((day.withdrawals / Math.max(...last7Days.map(d => d.withdrawals))) * 100, 100) : 0} 
                          className="h-2 bg-red-100"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breakdown" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Transaction Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Approved</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{approvedTransactions}</div>
                    <div className="text-xs text-muted-foreground">
                      {totalTransactions > 0 ? ((approvedTransactions / totalTransactions) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Pending</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{pendingTransactions}</div>
                    <div className="text-xs text-muted-foreground">
                      {totalTransactions > 0 ? ((pendingTransactions / totalTransactions) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm">Rejected</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{rejectedTransactions}</div>
                    <div className="text-xs text-muted-foreground">
                      {totalTransactions > 0 ? ((rejectedTransactions / totalTransactions) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>

                <Progress 
                  value={totalTransactions > 0 ? (approvedTransactions / totalTransactions) * 100 : 0} 
                  className="mt-4"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Monthly Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Monthly Deposits</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(monthlyDeposits)}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <TrendingDown className="h-4 w-4 text-red-600" />
                    <span className="text-sm">Monthly Withdrawals</span>
                  </div>
                  <div className="text-2xl font-bold text-red-600">
                    {formatCurrency(monthlyWithdrawals)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">Balance Health</h4>
                <p className="text-sm text-muted-foreground">
                  Your current balance is {formatCurrency(currentBalance)} with {formatCurrency(pendingDeposits + pendingWithdrawals)} in pending transactions.
                </p>
              </div>

              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">Activity Pattern</h4>
                <p className="text-sm text-muted-foreground">
                  You have processed {totalTransactions} transactions with a {((approvedTransactions / Math.max(totalTransactions, 1)) * 100).toFixed(1)}% approval rate.
                </p>
              </div>

              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">Risk Assessment</h4>
                <p className="text-sm text-muted-foreground">
                  Your withdrawal ratio is {withdrawalRatio.toFixed(1)}%, indicating a {risk.level.toLowerCase()} risk profile. 
                  {netFlow > 0 ? " You have a positive net flow." : " Consider monitoring your withdrawal patterns."}
                </p>
              </div>

              {pendingTransactions > 0 && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium mb-2 text-yellow-800">Pending Actions</h4>
                  <p className="text-sm text-yellow-700">
                    You have {pendingTransactions} pending transaction{pendingTransactions > 1 ? 's' : ''} awaiting approval.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}