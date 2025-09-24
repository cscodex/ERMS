import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, GraduationCap } from "lucide-react";

export default function AuthPage() {
  const { user, isLoading, loginMutation, registerMutation } = useAuth();
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    password: "",
    teacherCode: "",
    role: "teacher",
  });

  // Redirect if already logged in
  if (user) {
    return <Redirect to="/" />;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginForm);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(registerForm);
  };

  const handleQuickLogin = (email: string, password: string) => {
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5 p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Hero Section */}
        <div className="flex flex-col justify-center space-y-6 px-8">
          <div className="flex items-center space-x-3">
            <GraduationCap className="h-12 w-12 text-primary" />
            <div>
              <h1 className="text-4xl font-bold text-foreground">ERMS</h1>
              <p className="text-lg text-muted-foreground">Examination Record Management System</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">
              Streamline Your Academic Assessment Process
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              A comprehensive platform for managing examinations, grading, and academic records. 
              Designed for teachers, administrators, and students to collaborate efficiently 
              in the academic assessment workflow.
            </p>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="p-4 bg-card rounded-lg border">
                <h3 className="font-medium text-foreground mb-2">Role-Based Access</h3>
                <p className="text-sm text-muted-foreground">
                  Secure dashboards for admins, teachers, class incharges, and students.
                </p>
              </div>
              <div className="p-4 bg-card rounded-lg border">
                <h3 className="font-medium text-foreground mb-2">Workflow Management</h3>
                <p className="text-sm text-muted-foreground">
                  Streamlined exam lifecycle from creation to result publication.
                </p>
              </div>
              <div className="p-4 bg-card rounded-lg border">
                <h3 className="font-medium text-foreground mb-2">Seating Plans</h3>
                <p className="text-sm text-muted-foreground">
                  Visual seating arrangement tools for exam hall management.
                </p>
              </div>
              <div className="p-4 bg-card rounded-lg border">
                <h3 className="font-medium text-foreground mb-2">Real-time Reports</h3>
                <p className="text-sm text-muted-foreground">
                  Comprehensive analytics and performance tracking.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Auth Forms */}
        <div className="flex flex-col justify-center">
          <Card className="w-full max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="text-center">Welcome</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Sign In</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login" className="space-y-4">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                        placeholder="Enter your email"
                        required
                        data-testid="input-email"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        placeholder="Enter your password"
                        required
                        data-testid="input-password"
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox id="remember" />
                      <Label htmlFor="remember" className="text-sm">Remember me</Label>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : null}
                      Sign In
                    </Button>
                  </form>
                  
                  <div className="mt-6">
                    <p className="text-sm text-muted-foreground text-center mb-4">Quick Login (Demo)</p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickLogin("admin@school.test", "AdminPass123!")}
                        disabled={loginMutation.isPending}
                        data-testid="button-quick-admin"
                      >
                        Admin
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickLogin("teacher1@school.test", "TeacherPass123!")}
                        disabled={loginMutation.isPending}
                        data-testid="button-quick-teacher"
                      >
                        Teacher
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickLogin("incharge1@school.test", "InchargePass123!")}
                        disabled={loginMutation.isPending}
                        data-testid="button-quick-incharge"
                      >
                        Incharge
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickLogin("student1@school.test", "StudentPass123!")}
                        disabled={loginMutation.isPending}
                        data-testid="button-quick-student"
                      >
                        Student
                      </Button>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="register" className="space-y-4">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={registerForm.fullName}
                        onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                        placeholder="Enter your full name"
                        required
                        data-testid="input-fullname"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="regEmail">Email</Label>
                      <Input
                        id="regEmail"
                        type="email"
                        value={registerForm.email}
                        onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                        placeholder="Enter your email"
                        required
                        data-testid="input-reg-email"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="teacherCode">Teacher Code</Label>
                      <Input
                        id="teacherCode"
                        value={registerForm.teacherCode}
                        onChange={(e) => setRegisterForm({ ...registerForm, teacherCode: e.target.value })}
                        placeholder="Enter teacher code"
                        required
                        data-testid="input-teacher-code"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="regPassword">Password</Label>
                      <Input
                        id="regPassword"
                        type="password"
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                        placeholder="Create a password"
                        required
                        data-testid="input-reg-password"
                      />
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={registerMutation.isPending}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : null}
                      Register
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
