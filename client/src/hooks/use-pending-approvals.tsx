import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

export function usePendingApprovals() {
  const { user } = useAuth();
  const isAdminOrLoader = user?.role === "admin" || user?.role === "loader" || user?.role === "super_admin";
  
  const { data: pendingUsers = [], isLoading, isError } = useQuery<User[]>({
    queryKey: ['/api/users', { approved: 'pending' }],
    queryFn: async () => {
      if (!isAdminOrLoader) return [];
      
      const res = await apiRequest('GET', '/api/users?approved=pending');
      return await res.json();
    },
    enabled: !!isAdminOrLoader,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
  
  return {
    pendingCount: pendingUsers.length,
    isLoading,
    isError
  };
}