import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth, registerSchema, HierarchyVerifyResponse } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  CheckCircle2,
  AlertCircle,
  Loader2, 
  CreditCard, 
  UserCheck,
  Network,
  ChevronRight,
  ChevronLeft,
  Key,
  Copy
} from "lucide-react";
import { Logo } from "@/components/ui/logo";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<string>("login");
  const { user, loginMutation, registerMutation, verifyHierarchyMutation, hierarchyData } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [registrationStep, setRegistrationStep] = useState<"info" | "verify" | "complete">("info");
  const [credentialsModalOpen, setCredentialsModalOpen] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  // Login form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onLoginSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  // Sample credentials data
  const sampleCredentials = [
    {
      role: "Admin",
      username: "admin",
      password: "password",
      description: "System administrator with full access"
    },
    {
      role: "Test User",
      username: "testuser",
      password: "testpass123",
      description: "Player account for testing"
    }
  ];

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${type} copied to clipboard`,
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const fillCredentials = (username: string, password: string) => {
    loginForm.setValue("username", username);
    loginForm.setValue("password", password);
    setCredentialsModalOpen(false);
    toast({
      title: "Credentials filled",
      description: "Login form has been populated with the selected credentials",
    });
  };

  // Registration form
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      fullname: "",
      email: "",
      contactNumber: "",
      teamName: "",
      role: "player",
    },
  });
  
  // Update the role field when hierarchyData changes
  useEffect(() => {
    if (hierarchyData && hierarchyData.success) {
      // Set the suggested role from the API
      registerForm.setValue("role", hierarchyData.suggested_role);
    }
  }, [hierarchyData, registerForm]);

  // Verify user hierarchy first, then proceed to registration
  const onVerifyHierarchy = () => {
    const { username, role } = registerForm.getValues();
    
    if (!username) {
      toast({
        title: "Username required",
        description: "Please enter a username to verify",
        variant: "destructive"
      });
      return;
    }
    
    // Call the hierarchy verification endpoint
    verifyHierarchyMutation.mutate({
      username,
      isAgent: role !== "player"
    }, {
      onSuccess: () => {
        setRegistrationStep("complete");
      }
    });
  };

  const onRegisterSubmit = (data: RegisterFormValues) => {
    if (registrationStep === "info") {
      setRegistrationStep("verify");
    } else if (registrationStep === "complete") {
      registerMutation.mutate(data);
    }
  };
  
  const getRegisterContent = () => {
    if (registrationStep === "info") {
      // Step 1: Collect basic user info
      return (
        <Form {...registerForm}>
          <form
            onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={registerForm.control}
                name="fullname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="Casino username (required)" {...field} className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90" />
                    </FormControl>
                    <FormDescription>
                      Your casino system username
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={registerForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="Enter your email" 
                        {...field} 
                        className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="contactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your contact number" 
                        {...field} 
                        className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={registerForm.control}
                name="teamName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Optional: Enter your team name" 
                        {...field} 
                        value={field.value || ""}
                        className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-11 bg-slate-900/80 border-slate-600/50 text-white focus:border-blue-500/50 focus:bg-slate-900/90">
                          <SelectValue placeholder="Select your role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="player">Player</SelectItem>
                        <SelectItem value="agent">Agent</SelectItem>
                        <SelectItem value="area_manager">Area Manager</SelectItem>
                        <SelectItem value="city_manager">City Manager</SelectItem>
                        <SelectItem value="regional_manager">Regional Manager</SelectItem>
                        <SelectItem value="country_manager">Country Manager</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select your role in the hierarchy
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={registerForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Create a password"
                        {...field}
                        className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Confirm your password"
                        {...field}
                        className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <Button
              type="submit"
              className="w-full h-11"
              disabled={registerMutation.isPending}
            >
              Continue to Verification <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </form>
        </Form>
      );
    } else if (registrationStep === "verify") {
      // Step 2: Verify user exists in casino system
      return (
        <div className="space-y-4">
          <Alert className="glass-card border-yellow-400/30 bg-yellow-950/20">
            <AlertCircle className="h-4 w-4 text-yellow-400" />
            <AlertTitle className="text-yellow-300">Verification Required</AlertTitle>
            <AlertDescription className="text-yellow-200">
              Before you can register, we need to verify your account with our casino system.
              This ensures you're part of our network.
            </AlertDescription>
          </Alert>
          
          <div className="p-4 border border-slate-600 rounded-md glass-card">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="font-medium">Username:</p>
                <p className="text-lg">{registerForm.getValues("username")}</p>
              </div>
              <div>
                <p className="font-medium">Role:</p>
                <p className="text-lg capitalize">{registerForm.getValues("role")}</p>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              This will check if you are in our network under one of our managers: Bossmarc747, Teammarc, or Marcthepogi
            </p>
          </div>
          
          <div className="flex space-x-2">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => setRegistrationStep("info")}
              className="flex-1 h-11"
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            
            <Button 
              type="button" 
              onClick={onVerifyHierarchy}
              className="flex-1 h-11"
              disabled={verifyHierarchyMutation.isPending}
            >
              {verifyHierarchyMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Verify Account
                </>
              )}
            </Button>
          </div>
        </div>
      );
    } else {
      // Step 3: Show verification result and allow registration
      return (
        <div className="space-y-4">
          {hierarchyData && (
            <>
              <Alert className="glass-card border-green-400/30 bg-green-950/20">
                <CheckCircle2 className="h-4 w-4 text-green-400" />
                <AlertTitle className="text-green-300">Verification Successful!</AlertTitle>
                <AlertDescription className="text-green-200">
                  Your account has been verified in the system.
                </AlertDescription>
              </Alert>
              
              <div className="p-4 border border-slate-600 rounded-md glass-card">
                <div className="mb-3">
                  <h4 className="font-medium text-sm text-muted-foreground">Manager Level:</h4>
                  <p className="text-sm">{hierarchyData.role_level}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground">Available Roles:</h4>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {hierarchyData.valid_roles.map(role => (
                      <span key={role} className="px-2 py-1 bg-primary-900/50 text-primary-300 rounded text-xs border border-primary-600/30">
                        {role.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <Form {...registerForm}>
                <form
                  onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                  className="space-y-4"
                >
                  <Button
                    type="submit"
                    className="w-full h-11"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      "Complete Registration"
                    )}
                  </Button>
                </form>
              </Form>
            </>
          )}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-purple-900 to-slate-900 p-4">
      <div className="w-full max-w-md">
        {/* Logo and header - centered at the top */}
        <div className="flex flex-col items-center justify-center mb-4">
          <div className="mb-2">
            <Logo height={60} width={180} />
          </div>
          <p className="text-white mt-1 text-center max-w-xs text-lg font-medium neon-text">
            Transaction Management System
          </p>
        </div>
        
        {/* Main card */}
        <Card className="w-full shadow-xl border border-slate-600/30 glass-card bg-slate-900/60">
          <CardContent className="bg-transparent">
            <Tabs defaultValue="login" value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-900/60 border-slate-600/50">
                <TabsTrigger value="login" className="text-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=inactive]:text-slate-300">Login</TabsTrigger>
                <TabsTrigger value="register" className="text-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=inactive]:text-slate-300">Register</TabsTrigger>
              </TabsList>
            
              <TabsContent value="login" className="mt-0">
                <Form {...loginForm}>
                  <form
                    onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your username" 
                              {...field} 
                              className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Enter your password"
                              {...field}
                              className="h-11 bg-slate-900/80 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500/50 focus:bg-slate-900/90"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-2 mt-2">
                      <Button
                        type="submit"
                        className="flex-1 h-11"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          "Sign in"
                        )}
                      </Button>
                      
                      <Dialog open={credentialsModalOpen} onOpenChange={setCredentialsModalOpen}>
                        <DialogTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            className="h-11 px-3 bg-slate-900/80 border-slate-600/50 text-white hover:bg-slate-900/90"
                            disabled={loginMutation.isPending}
                          >
                            <Key className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <Key className="h-5 w-5" />
                              Sample Credentials
                            </DialogTitle>
                            <DialogDescription>
                              Use these test accounts to explore the TMPay system features
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-4 mt-4">
                            {sampleCredentials.map((cred, index) => (
                              <div key={index} className="border rounded-lg p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-sm">{cred.role}</h4>
                                  <Button
                                    size="sm"
                                    onClick={() => fillCredentials(cred.username, cred.password)}
                                    className="h-8"
                                  >
                                    Use Account
                                  </Button>
                                </div>
                                
                                <p className="text-xs text-muted-foreground">
                                  {cred.description}
                                </p>
                                
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-muted-foreground">Username:</span>
                                    <div className="flex items-center gap-1">
                                      <code className="text-xs bg-muted px-2 py-1 rounded">{cred.username}</code>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => copyToClipboard(cred.username, "Username")}
                                        className="h-6 w-6 p-0"
                                      >
                                        <Copy className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-muted-foreground">Password:</span>
                                    <div className="flex items-center gap-1">
                                      <code className="text-xs bg-muted px-2 py-1 rounded">{cred.password}</code>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => copyToClipboard(cred.password, "Password")}
                                        className="h-6 w-6 p-0"
                                      >
                                        <Copy className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs text-blue-700">
                              <strong>Note:</strong> These are test accounts for development and demonstration purposes. 
                              In production, use your actual casino system credentials.
                            </p>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </form>
                </Form>
                
                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    Don't have an account?{" "}
                    <Button
                      variant="link"
                      className="p-0 h-auto"
                      onClick={() => setActiveTab("register")}
                    >
                      Register here
                    </Button>
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="register" className="mt-0">
                {registrationStep === "info" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-medium">Create your account</h3>
                    <p className="text-sm text-muted-foreground">
                      Please provide your information to get started
                    </p>
                  </div>
                )}
                
                {registrationStep === "verify" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-medium">Verify your account</h3>
                    <p className="text-sm text-muted-foreground">
                      Let's verify your membership in the network
                    </p>
                  </div>
                )}
                
                {registrationStep === "complete" && (
                  <div className="mb-4">
                    <h3 className="text-lg font-medium">Complete registration</h3>
                    <p className="text-sm text-muted-foreground">
                      You're almost there!
                    </p>
                  </div>
                )}
                
                {getRegisterContent()}
                
                {registrationStep === "info" && (
                  <div className="mt-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      Already have an account?{" "}
                      <Button
                        variant="link"
                        className="p-0 h-auto"
                        onClick={() => setActiveTab("login")}
                      >
                        Login here
                      </Button>
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-primary-800/70">
            © {new Date().getFullYear()} TMPay. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}