import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Phone, Mail, GraduationCap, Shield, LogIn, Eye, EyeOff, Loader2, AlertCircle, Users, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
  { label: "Courses", path: "/courses" },
  { label: "Gallery", path: "/gallery" },
  { label: "Contact", path: "/contact" },
];

function LoginModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("student");

  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: (data) => {
      const role = data.admin?.role || "admin";
      onOpenChange(false);
      switch (role) {
        case "teacher":
          navigate("/teacher");
          break;
        case "staff":
          navigate("/staff");
          break;
        case "student":
          navigate("/student");
          break;
        default:
          navigate("/admin");
          break;
      }
    },
    onError: (err) => {
      setError(err.message || "Invalid username or password");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim()) {
      setError("Username is required");
      return;
    }
    if (!password.trim()) {
      setError("Password is required");
      return;
    }
    loginMutation.mutate({ username: username.trim(), password });
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setUsername("");
    setPassword("");
    setError("");
  };

  const tabLabel = activeTab === "student" ? "Student" : activeTab === "staff" ? "Staff" : "Teacher";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] p-0 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-primary to-primary/80 px-6 pt-6 pb-4 text-white">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-white">HI-TECH Academy</DialogTitle>
                <DialogDescription className="text-white/80 text-xs">
                  Sign in to access your dashboard
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="px-6 pb-6 pt-4">
          {/* Role Tabs */}
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="w-full grid grid-cols-3 h-11 mb-4">
              <TabsTrigger value="student" className="gap-1.5 text-xs sm:text-sm">
                <Users className="h-4 w-4" />
                Student
              </TabsTrigger>
              <TabsTrigger value="staff" className="gap-1.5 text-xs sm:text-sm">
                <BookOpen className="h-4 w-4" />
                Staff
              </TabsTrigger>
              <TabsTrigger value="teacher" className="gap-1.5 text-xs sm:text-sm">
                <GraduationCap className="h-4 w-4" />
                Teacher
              </TabsTrigger>
            </TabsList>

            <TabsContent value="student">
              <p className="text-xs text-muted-foreground mb-3 text-center">
                Access your courses, assignments, and attendance
              </p>
            </TabsContent>
            <TabsContent value="staff">
              <p className="text-xs text-muted-foreground mb-3 text-center">
                Manage students, fees, attendance, and leave
              </p>
            </TabsContent>
            <TabsContent value="teacher">
              <p className="text-xs text-muted-foreground mb-3 text-center">
                Manage courses, content, and student attendance
              </p>
            </TabsContent>
          </Tabs>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Username */}
            <div className="space-y-1.5">
              <Label htmlFor="modal-username" className="text-sm font-medium">
                Username
              </Label>
              <Input
                id="modal-username"
                type="text"
                placeholder={`Enter your ${tabLabel.toLowerCase()} username`}
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                className="h-10"
                autoComplete="username"
                disabled={loginMutation.isPending}
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="modal-password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="modal-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className="pr-10 h-10"
                  autoComplete="current-password"
                  disabled={loginMutation.isPending}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-10 bg-primary hover:bg-primary/90 font-semibold shadow-md"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In as {tabLabel}
                </>
              )}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-4 p-2.5 rounded-lg bg-muted/50 border border-muted">
            <p className="text-[10px] font-semibold text-muted-foreground mb-1">Demo Credentials:</p>
            <div className="grid grid-cols-3 gap-2 text-[11px] text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Student</p>
                <p>rahul.student</p>
                <p>student123</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Staff</p>
                <p>staff1</p>
                <p>staff123</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Teacher</p>
                <p>rajesh.teacher</p>
                <p>teacher123</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function PublicNavbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full">
        {/* Top bar */}
        <div className="bg-primary text-primary-foreground">
          <div className="container flex items-center justify-between py-1.5 text-xs sm:text-sm">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Phone className="h-3 w-3" />
                +91 9876543210
              </span>
              <span className="hidden sm:flex items-center gap-1.5">
                <Mail className="h-3 w-3" />
                info@hitechacademy.com
              </span>
            </div>
            <div className="flex items-center gap-3">
              {/* Login button in top bar */}
              <button
                onClick={() => setLoginOpen(true)}
                className="flex items-center gap-1.5 text-primary-foreground/80 hover:text-primary-foreground transition-colors"
              >
                <LogIn className="h-3 w-3" />
                <span>Login</span>
              </button>
              {/* Admin link */}
              <Link href="/admin/login" className="flex items-center gap-1.5 text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                <Shield className="h-3 w-3" />
                <span>Admin Panel</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <nav className="bg-white/95 backdrop-blur-md border-b shadow-sm">
          <div className="container flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="leading-tight">
                <span className="font-heading font-bold text-lg text-primary block leading-none">HI-TECH</span>
                <span className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">Academy</span>
              </div>
            </Link>

            {/* Desktop links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
                    location === link.path
                      ? "text-primary bg-primary/5"
                      : "text-foreground/70 hover:text-primary hover:bg-primary/5"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-2">
              {/* Login button */}
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-green-600/30 text-green-700 hover:bg-green-50 hover:border-green-600/50"
                onClick={() => setLoginOpen(true)}
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Button>
              {/* Admin Dashboard button */}
              <Link href="/admin/login">
                <Button variant="outline" size="sm" className="gap-1.5 border-primary/30 text-primary hover:bg-primary/5">
                  <Shield className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Button>
              </Link>
              <Link href="/contact">
                <Button className="bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold shadow-md">
                  Enquire Now
                </Button>
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              className="lg:hidden p-2 rounded-md hover:bg-muted"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {mobileOpen && (
            <div className="lg:hidden border-t bg-white pb-4">
              <div className="container flex flex-col gap-1 pt-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    href={link.path}
                    className={`px-3 py-2.5 rounded-md text-sm font-medium ${
                      location === link.path
                        ? "text-primary bg-primary/5"
                        : "text-foreground/70 hover:text-primary"
                    }`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                {/* Login button in mobile menu */}
                <button
                  className="px-3 py-2.5 rounded-md text-sm font-medium text-green-700 bg-green-50 flex items-center gap-2 text-left"
                  onClick={() => { setMobileOpen(false); setLoginOpen(true); }}
                >
                  <LogIn className="h-4 w-4" />
                  Student / Staff Login
                </button>
                <Link
                  href="/admin/login"
                  className="px-3 py-2.5 rounded-md text-sm font-medium text-primary bg-primary/5 flex items-center gap-2"
                  onClick={() => setMobileOpen(false)}
                >
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
                <Link href="/contact" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full mt-2 bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold">
                    Enquire Now
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Login Modal */}
      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  );
}
