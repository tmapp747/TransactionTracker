import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Power, RefreshCw, Server } from "lucide-react";

// This will be replaced with actual integrations data
const mockApiIntegrations = [
  { 
    id: "casino-api", 
    name: "Casino API", 
    description: "Integration with the main casino platform for player data and transactions",
    status: "connected",
    apiKey: "sk_casino_*****************************",
    lastSync: "2025-05-12T09:45:00Z"
  },
  { 
    id: "payment-gateway", 
    name: "Payment Gateway", 
    description: "Payment processor for handling deposits and withdrawals",
    status: "disconnected",
    apiKey: "",
    lastSync: null
  },
  { 
    id: "affiliate-platform", 
    name: "Affiliate Platform", 
    description: "Tracking and management for affiliate partnerships and commissions",
    status: "connected",
    apiKey: "aff_platform_************************",
    lastSync: "2025-05-11T14:30:00Z"
  }
];

export default function IntegrationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("api-integrations");
  const isSuperAdmin = user?.role === "super_admin";

  // This will be replaced with actual API calls
  const { data: integrations = mockApiIntegrations, isLoading } = useQuery({
    queryKey: ["/api/integrations"],
    enabled: !!user && isSuperAdmin,
    // This should be uncommented once we have the real API
    // queryFn: () => fetch("/api/integrations").then(res => res.json())
  });

  // Mock mutation for connecting/disconnecting integrations
  const toggleIntegrationMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string, action: 'connect' | 'disconnect' }) => {
      // In a real implementation, this would be an API call
      // await apiRequest("POST", `/api/integrations/${id}/${action}`);
      
      // For demo purposes, just return a success message
      return { success: true, message: `Integration ${action === 'connect' ? 'connected' : 'disconnected'} successfully` };
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data.message,
      });
      // In real implementation, invalidate queries
      // queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update integration",
        variant: "destructive",
      });
    },
  });

  // Mock mutation for refreshing integrations
  const refreshIntegrationMutation = useMutation({
    mutationFn: async (id: string) => {
      // In a real implementation, this would be an API call
      // await apiRequest("POST", `/api/integrations/${id}/refresh`);
      
      // For demo purposes, just return a success message
      return { success: true, message: "Integration refreshed successfully" };
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data.message,
      });
      // In real implementation, invalidate queries
      // queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to refresh integration",
        variant: "destructive",
      });
    },
  });

  // Placeholder for webhook settings
  const webhookSettings = {
    enabled: true,
    url: "https://tmpay.example.com/webhooks/incoming",
    secret: "whsec_*******************************"
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (!isSuperAdmin) {
    return (
      <Layout title="Integrations">
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Server className="h-16 w-16 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-secondary-900 mb-2">Access Restricted</h1>
          <p className="text-secondary-600">
            You need super admin privileges to access the integrations page.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Integrations">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-secondary-900">System Integrations</h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="api-integrations">API Integrations</TabsTrigger>
          <TabsTrigger value="webhook-settings">Webhook Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="api-integrations" className="mt-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {integrations.map((integration) => (
                <Card key={integration.id} className="overflow-hidden">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{integration.name}</CardTitle>
                      <div 
                        className={`px-2 py-1 rounded-full text-xs ${
                          integration.status === 'connected' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-secondary-100 text-secondary-800'
                        }`}
                      >
                        {integration.status === 'connected' ? 'Connected' : 'Disconnected'}
                      </div>
                    </div>
                    <CardDescription>{integration.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {integration.status === 'connected' && (
                        <>
                          <div className="space-y-1">
                            <Label>API Key</Label>
                            <div className="flex">
                              <Input value={integration.apiKey} disabled className="w-full font-mono text-sm" />
                              <Button variant="ghost" size="sm" className="ml-2 text-secondary-500">
                                Show
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label>Last Sync</Label>
                            <div className="text-sm text-secondary-600">{formatDate(integration.lastSync)}</div>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    {integration.status === 'connected' ? (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => refreshIntegrationMutation.mutate(integration.id)}
                          disabled={refreshIntegrationMutation.isPending}
                        >
                          {refreshIntegrationMutation.isPending && integration.id === refreshIntegrationMutation.variables ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <RefreshCw className="h-4 w-4 mr-2" />
                          )}
                          Refresh
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => toggleIntegrationMutation.mutate({ id: integration.id, action: 'disconnect' })}
                          disabled={toggleIntegrationMutation.isPending}
                        >
                          {toggleIntegrationMutation.isPending && integration.id === toggleIntegrationMutation.variables?.id ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Power className="h-4 w-4 mr-2" />
                          )}
                          Disconnect
                        </Button>
                      </>
                    ) : (
                      <Button 
                        size="sm"
                        className="w-full" 
                        onClick={() => toggleIntegrationMutation.mutate({ id: integration.id, action: 'connect' })}
                        disabled={toggleIntegrationMutation.isPending}
                      >
                        {toggleIntegrationMutation.isPending && integration.id === toggleIntegrationMutation.variables?.id ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Power className="h-4 w-4 mr-2" />
                        )}
                        Connect
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="webhook-settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Configuration</CardTitle>
              <CardDescription>
                Configure webhooks to receive real-time updates on events in the TMPay system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Webhooks</Label>
                  <div className="text-sm text-muted-foreground">
                    Receive real-time event notifications via webhooks
                  </div>
                </div>
                <Switch checked={webhookSettings.enabled} />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="webhook-url">Webhook URL</Label>
                <Input id="webhook-url" value={webhookSettings.url} />
                <div className="text-sm text-muted-foreground">
                  This is the URL where TMPay will send webhook events
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="webhook-secret">Webhook Secret</Label>
                <div className="flex">
                  <Input id="webhook-secret" value={webhookSettings.secret} type="password" />
                  <Button variant="outline" className="ml-2">Show</Button>
                </div>
                <div className="text-sm text-muted-foreground">
                  Used to validate webhook signatures to ensure authenticity
                </div>
              </div>
              
              <div className="pt-4 space-y-2">
                <Label>Webhook Events</Label>
                <div className="space-y-2">
                  {['transaction.created', 'transaction.updated', 'user.created', 'user.updated', 'admin_shift.started', 'admin_shift.ended'].map((event) => (
                    <div key={event} className="flex items-center space-x-2">
                      <Switch id={event} checked={true} />
                      <Label htmlFor={event} className="cursor-pointer">{event}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button variant="outline">Test Webhook</Button>
              <Button>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}