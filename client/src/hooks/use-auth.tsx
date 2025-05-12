import { createContext, ReactNode, useContext, useState } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { insertUserSchema, User as SelectUser, InsertUser } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// Hierarchy response from API
export type HierarchyVerifyResponse = {
  verified: boolean;
  hierarchy: {
    hierarchy: Array<{
      id: number;
      clientId: string;
      username: string;
      parentClientId: string | null;
    }>;
    user: {
      id: number;
      clientId: string;
      username: string;
      parentClientId: string | null;
    };
  };
  manager: {
    role: string;
    username: string;
    displayName: string;
  };
  possibleRoles: string[];
  hierarchyPath: string;
  isDuplicate: boolean;
};

type AuthContextType = {
  user: SelectUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<SelectUser, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<SelectUser, Error, RegisterData>;
  verifyHierarchyMutation: UseMutationResult<HierarchyVerifyResponse, Error, {
    username: string;
    isAgent: boolean;
    managerRole?: string;
  }>;
  hierarchyData: HierarchyVerifyResponse | null;
};

type LoginData = Pick<InsertUser, "username" | "password">;

// Extended InsertUser type with confirmPassword for registration
export const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export type RegisterData = z.infer<typeof registerSchema>;

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [hierarchyData, setHierarchyData] = useState<HierarchyVerifyResponse | null>(null);
  
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<SelectUser | undefined, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Login failed");
      }
      
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
      
      if (!user.isApproved && user.role !== 'admin' && user.role !== 'super_admin' && user.role !== 'loader') {
        toast({
          title: "Login successful - Pending Approval",
          description: `Welcome, ${user.fullname}. Your account is pending approval. You can update your profile and banking information, but transactions are limited until approval.`,
        });
      } else {
        toast({
          title: "Login successful",
          description: `Welcome back, ${user.fullname}!`,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid username or password",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterData) => {
      // First, store hierarchy info if available
      if (hierarchyData) {
        const hierarchyInfo = {
          casinoClientId: hierarchyData.hierarchy.user.clientId,
          isAgent: credentials.role !== "player",
          parentClientId: hierarchyData.hierarchy.user.parentClientId,
          hierarchyPath: hierarchyData.hierarchyPath,
          managerUsername: hierarchyData.manager.username,
          managerRole: hierarchyData.manager.role
        };
        
        // Include hierarchy info with registration
        const dataWithHierarchy = {
          ...credentials,
          hierarchyInfo
        };
        
        const res = await apiRequest("POST", "/api/register", dataWithHierarchy);
        
        if (!res.ok) {
          const errorData = await res.json();
          
          // Special handling for upline registration errors
          if (errorData.error === "upline_not_registered" || errorData.error === "upline_not_approved") {
            throw new Error(errorData.message);
          }
          
          throw new Error(errorData.message || "Registration failed");
        }
        
        return await res.json();
      } else {
        throw new Error("Hierarchy verification required before registration");
      }
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
      setHierarchyData(null); // Clear hierarchy data after successful registration
      
      if (!user.isApproved && user.role !== 'admin' && user.role !== 'super_admin' && user.role !== 'loader') {
        toast({
          title: "Registration successful - Awaiting Approval",
          description: `Welcome to TMPay, ${user.fullname}! Your account is pending approval from an administrator. You can update your profile and banking information, but transactions are limited until approval.`,
        });
      } else {
        toast({
          title: "Registration successful",
          description: `Welcome to TMPay, ${user.fullname}!`,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message || "Please check your information and try again",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Hierarchy verification mutation
  const verifyHierarchyMutation = useMutation({
    mutationFn: async (data: { username: string; isAgent: boolean; managerRole?: string }) => {
      const res = await apiRequest("POST", "/api/verify-hierarchy", data);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Hierarchy verification failed");
      }
      
      return await res.json() as HierarchyVerifyResponse;
    },
    onSuccess: (data: HierarchyVerifyResponse) => {
      setHierarchyData(data);
      toast({
        title: "Verification successful",
        description: `User verified with ${data.manager.displayName}`,
      });
    },
    onError: (error: Error) => {
      setHierarchyData(null);
      toast({
        title: "Verification failed",
        description: error.message || "Could not verify user in our network",
        variant: "destructive",
      });
    },
  });
  
  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        verifyHierarchyMutation,
        hierarchyData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}