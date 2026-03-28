import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  FileText,
  ClipboardList,
  CalendarOff,
  Megaphone,
  DollarSign,
  Briefcase,
} from "lucide-react";

const navItems = [
  { path: "/teacher", label: "Dashboard", icon: LayoutDashboard },
  { path: "/teacher/courses", label: "My Courses", icon: BookOpen },
  { path: "/teacher/students", label: "Students", icon: Users },
  { path: "/teacher/attendance", label: "Attendance", icon: ClipboardCheck },
  { path: "/teacher/content", label: "Class Content", icon: FileText },
  { path: "/teacher/assignments", label: "Assignments", icon: ClipboardList },
  { path: "/teacher/my-attendance", label: "My Attendance", icon: Briefcase },
  { path: "/teacher/salary", label: "My Salary", icon: DollarSign },
  { path: "/teacher/leave", label: "Leave", icon: CalendarOff },
  { path: "/teacher/announcements", label: "Announcements", icon: Megaphone },
  { path: "/teacher/notifications", label: "Notifications", icon: Bell },
  { path: "/teacher/profile", label: "Profile", icon: User },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: profile, isLoading } = trpc.teacherDashboard.profile.useQuery();
  const logoutMutation = trpc.adminAuth.logout.useMutation({
    onSuccess: () => setLocation("/admin/login"),
  });

  useEffect(() => {
    if (!isLoading && !profile) {
      setLocation("/admin/login");
    }
  }, [isLoading, profile, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-emerald-700 to-emerald-900 text-white transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-emerald-600">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-yellow-400" />
            <div>
              <h2 className="font-bold text-sm">HI-TECH Academy</h2>
              <p className="text-xs text-emerald-200">Staff Portal</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-emerald-200 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1 mt-2 overflow-y-auto max-h-[calc(100vh-140px)]">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/teacher" && location.startsWith(item.path));
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-white/20 text-white shadow-sm"
                      : "text-emerald-100 hover:bg-white/10 hover:text-white"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {item.label}
                  {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-emerald-600">
          <Link href="/">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-emerald-200 hover:bg-white/10 hover:text-white text-sm cursor-pointer transition-all">
              <BookOpen className="h-4 w-4" />
              View Website
            </div>
          </Link>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600 hover:text-gray-900">
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">Staff Dashboard</h1>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-bold">
                    {(profile as any)?.firstName?.[0] || "T"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-sm font-medium text-gray-700">
                  {(profile as any)?.firstName} {(profile as any)?.lastName}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLocation("/teacher/profile")}>
                <User className="h-4 w-4 mr-2" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => logoutMutation.mutate()} className="text-red-600">
                <LogOut className="h-4 w-4 mr-2" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page content */}
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
