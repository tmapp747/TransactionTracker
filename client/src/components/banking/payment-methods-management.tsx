import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { PH_PAYMENT_METHODS_CONFIG, PaymentMethod } from "@shared/ph-payment-methods";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";

export function PaymentMethodsManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === "admin" || user?.role === "loader" || user?.role === "super_admin";
  const [selectedTab, setSelectedTab] = useState<string>("direct");
  const [selectedMethods, setSelectedMethods] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  // Fetch currently enabled payment methods
  const { data: enabledMethods = [], isLoading } = useQuery<string[]>({
    queryKey: ["/api/payment-methods/enabled"],
    enabled: !!user
  });

  // Set initial selected methods based on fetched data
  useEffect(() => {
    if (enabledMethods.length > 0) {
      setSelectedMethods(enabledMethods);
    }
  }, [enabledMethods]);

  // Mutation to update enabled payment methods
  const updateEnabledMethods = useMutation({
    mutationFn: async (methodIds: string[]) => {
      const res = await apiRequest("POST", "/api/payment-methods/update-enabled", {
        enabledMethodIds: methodIds
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment methods updated",
        description: "The enabled payment methods have been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-methods/enabled"] });
      setIsEditing(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update payment methods",
        variant: "destructive",
      });
    }
  });

  // Filter payment methods by type and mode
  const directPayments = PH_PAYMENT_METHODS_CONFIG.filter(method => method.paymentMode === 'direct');
  const banks = PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === 'bank' && method.paymentMode === 'manual');
  const eWallets = PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === 'e-wallet' && method.paymentMode === 'manual');
  const remittances = PH_PAYMENT_METHODS_CONFIG.filter(method => method.type === 'remittance' && method.paymentMode === 'manual');

  // Handle checkbox change
  const handleMethodToggle = (methodId: string) => {
    setSelectedMethods(prev => 
      prev.includes(methodId)
        ? prev.filter(id => id !== methodId)
        : [...prev, methodId]
    );
  };

  // Handle save button click
  const handleSave = () => {
    updateEnabledMethods.mutate(selectedMethods);
  };

  // Handle cancel button click
  const handleCancel = () => {
    setSelectedMethods([...enabledMethods]);
    setIsEditing(false);
  };

  // Render a payment method item
  const renderMethodItem = (method: PaymentMethod) => {
    const isEnabled = selectedMethods.includes(method.id);
    
    return (
      <div key={method.id} className="flex items-center space-x-2 py-2">
        {isAdmin && isEditing ? (
          <Checkbox 
            id={method.id} 
            checked={isEnabled}
            onCheckedChange={() => handleMethodToggle(method.id)}
          />
        ) : (
          <div className={`w-4 h-4 rounded-full ${isEnabled ? 'bg-primary' : 'bg-secondary-200'}`}></div>
        )}
        <label 
          htmlFor={method.id} 
          className={`text-sm font-medium flex-grow ${isEnabled ? 'text-primary-foreground' : 'text-muted-foreground'}`}
        >
          {method.name}
        </label>
      </div>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>
            Loading payment methods...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center p-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>
            {isAdmin 
              ? "Manage which payment methods are available for users"
              : "Currently available payment methods for transactions"}
          </CardDescription>
        </div>
        {isAdmin && (
          <div>
            {isEditing ? (
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSave} disabled={updateEnabledMethods.isPending}>
                  {updateEnabledMethods.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save
                </Button>
              </div>
            ) : (
              <Button size="sm" onClick={() => setIsEditing(true)}>
                Edit Methods
              </Button>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="direct">Direct Online</TabsTrigger>
            <TabsTrigger value="banks">Banks</TabsTrigger>
            <TabsTrigger value="e-wallets">E-Wallets</TabsTrigger>
            <TabsTrigger value="remittances">Remittances</TabsTrigger>
          </TabsList>
          
          <TabsContent value="direct" className="mt-4">
            <div className="space-y-1">
              {directPayments.map(renderMethodItem)}
              {directPayments.length === 0 && (
                <p className="text-sm text-muted-foreground py-2">No direct payment options available</p>
              )}
            </div>
            
            {directPayments.length > 0 && (
              <div className="mt-4 p-4 bg-primary/5 rounded-lg">
                <p className="text-sm font-medium">Direct Online Payments</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Direct online payments allow for immediate transaction processing without manual verification. 
                  These methods may include transaction fees that will be added to the total amount.
                </p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="banks" className="mt-4">
            <div className="space-y-1">
              {banks.map(renderMethodItem)}
              {banks.length === 0 && (
                <p className="text-sm text-muted-foreground py-2">No bank options available</p>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="e-wallets" className="mt-4">
            <div className="space-y-1">
              {eWallets.map(renderMethodItem)}
              {eWallets.length === 0 && (
                <p className="text-sm text-muted-foreground py-2">No e-wallet options available</p>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="remittances" className="mt-4">
            <div className="space-y-1">
              {remittances.map(renderMethodItem)}
              {remittances.length === 0 && (
                <p className="text-sm text-muted-foreground py-2">No remittance options available</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
        
        <Separator className="my-4" />
        
        <div className="text-sm text-muted-foreground">
          <p>
            {isAdmin 
              ? "Users can only use payment methods that are enabled here when making deposits or withdrawals."
              : "You can only use these payment methods when making deposits or withdrawals."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}