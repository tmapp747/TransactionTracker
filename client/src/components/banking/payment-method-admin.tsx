import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { PH_PAYMENT_METHODS_CONFIG, getAllPaymentOptions, PaymentMethod } from "@shared/ph-payment-methods";
import { apiRequest } from "@/lib/queryClient";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, Save, RefreshCw } from "lucide-react";

export function PaymentMethodAdmin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("banks");
  const [isSaving, setIsSaving] = useState(false);

  // Check if user has permission to modify payment methods
  const canModify = user && ["owner", "admin", "loader"].includes(user.role);

  // Fetch currently enabled payment methods
  const { data: enabledMethods = [], isLoading } = useQuery({
    queryKey: ["/api/payment-methods/enabled"],
    enabled: !!user,
  });

  // State to track enabled/disabled state
  const [enabledMethodsState, setEnabledMethodsState] = useState<string[]>(enabledMethods);

  // Update state when data loads
  if (enabledMethods.length > 0 && enabledMethodsState.length === 0) {
    setEnabledMethodsState(enabledMethods);
  }

  // Toggle payment method
  const togglePaymentMethod = (methodId: string) => {
    if (!canModify) return;
    
    setEnabledMethodsState(current => {
      if (current.includes(methodId)) {
        return current.filter(id => id !== methodId);
      } else {
        return [...current, methodId];
      }
    });
  };

  // Save changes mutation
  const saveMutation = useMutation({
    mutationFn: async (enabledIds: string[]) => {
      setIsSaving(true);
      const response = await apiRequest("POST", "/api/payment-methods/update-enabled", {
        enabledMethodIds: enabledIds
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment methods updated",
        description: "Available payment methods have been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-methods/enabled"] });
      setIsSaving(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message || "Failed to update payment methods",
        variant: "destructive",
      });
      setIsSaving(false);
    },
  });

  // Save changes
  const saveChanges = () => {
    saveMutation.mutate(enabledMethodsState);
  };

  // Filter payment methods by type
  const bankMethods = PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === 'bank');
  const eWalletMethods = PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === 'e-wallet');
  const remittanceMethods = PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === 'remittance');

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-6 w-[300px]" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="h-4 w-[400px]" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    );
  }

  // Render payment method item
  const renderPaymentMethod = (method: PaymentMethod) => (
    <div key={method.id} className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex items-center gap-3">
        <div className="font-medium">{method.name}</div>
        <Badge variant="outline">{method.type}</Badge>
      </div>
      <Switch
        checked={enabledMethodsState.includes(method.id)}
        onCheckedChange={() => togglePaymentMethod(method.id)}
        disabled={!canModify || isSaving}
      />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Method Administration</CardTitle>
        <CardDescription>
          Enable or disable payment methods available to users for deposits
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="banks">Banks</TabsTrigger>
            <TabsTrigger value="ewallets">E-Wallets</TabsTrigger>
            <TabsTrigger value="remittance">Remittance</TabsTrigger>
          </TabsList>
          
          <TabsContent value="banks" className="mt-4">
            <div className="space-y-1">
              {bankMethods.map(renderPaymentMethod)}
            </div>
          </TabsContent>
          
          <TabsContent value="ewallets" className="mt-4">
            <div className="space-y-1">
              {eWalletMethods.map(renderPaymentMethod)}
            </div>
          </TabsContent>
          
          <TabsContent value="remittance" className="mt-4">
            <div className="space-y-1">
              {remittanceMethods.map(renderPaymentMethod)}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setEnabledMethodsState(enabledMethods)}
          disabled={isSaving}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Reset
        </Button>
        <Button 
          onClick={saveChanges}
          disabled={!canModify || isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}