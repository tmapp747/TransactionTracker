import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Rebate, RebatesSummary as RebatesSummaryType, User } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

interface RebatesSummaryProps {
  rebatesData: Array<Rebate & { 
    user?: User; 
    rebatesGiven?: number; 
    rebatesTaken?: number; 
    balance?: number;
  }>;
  users: User[];
  isLoading?: boolean;
}

export function RebatesSummary({ 
  rebatesData, 
  users, 
  isLoading = false 
}: RebatesSummaryProps) {
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  const getAvatarColor = (index: number) => {
    const colors = [
      "bg-primary-100 text-primary-700",
      "bg-success bg-opacity-20 text-success",
      "bg-accent-400 bg-opacity-20 text-accent-600",
      "bg-danger bg-opacity-20 text-danger",
      "bg-secondary-100 text-secondary-700"
    ];
    return colors[index % colors.length];
  };
  
  const formatCurrency = (amount: number = 0) => {
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <Card className="bg-white">
      <CardHeader className="p-4 border-b border-secondary-100">
        <CardTitle className="font-semibold text-lg text-secondary-900">Rebates Summary</CardTitle>
      </CardHeader>
      
      <CardContent className="p-4">
        {/* Quick Overview */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-secondary-50 rounded-lg p-3">
            <div className="text-xs text-secondary-500 mb-1">Total Rebates Given</div>
            {isLoading ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <div className="text-lg font-semibold text-secondary-900">
                {formatCurrency(rebatesData.reduce((sum, data) => sum + (data.rebatesGiven || 0), 0))}
              </div>
            )}
          </div>
          <div className="bg-secondary-50 rounded-lg p-3">
            <div className="text-xs text-secondary-500 mb-1">Total Rebates Taken</div>
            {isLoading ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <div className="text-lg font-semibold text-secondary-900">
                {formatCurrency(rebatesData.reduce((sum, data) => sum + (data.rebatesTaken || 0), 0))}
              </div>
            )}
          </div>
        </div>
        
        {/* Top Agents by Rebates */}
        <div>
          <h3 className="text-sm font-medium text-secondary-700 mb-3">Top Agents by Rebates</h3>
          
          {isLoading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-32 ml-2" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="overflow-hidden rounded-lg border border-secondary-200">
                <table className="min-w-full divide-y divide-secondary-200">
                  <thead className="bg-secondary-50">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Agent</th>
                      <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">Given</th>
                      <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">Taken</th>
                      <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-secondary-200">
                    {rebatesData.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-sm text-secondary-500">
                          No rebate data available
                        </td>
                      </tr>
                    ) : (
                      rebatesData.map((data, index) => {
                        const user = data.user || users.find(u => u.id === data.userId);
                        const userName = user ? user.fullname : `Agent ID: ${data.userId}`;
                        return (
                          <tr key={data.id || index}>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <Avatar className={`h-6 w-6 ${getAvatarColor(index)}`}>
                                  <AvatarFallback className="text-xs">
                                    {getInitials(userName)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="ml-2 text-sm font-medium text-secondary-900">{userName}</div>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-secondary-900">
                              {formatCurrency(data.rebatesGiven || 0)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-secondary-900">
                              {formatCurrency(data.rebatesTaken || 0)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-medium text-success">
                              {formatCurrency(data.balance || 0)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              
              {rebatesData.length > 0 && (
                <div className="mt-3 text-center">
                  <Button variant="link" className="text-primary">
                    View All Rebates
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
