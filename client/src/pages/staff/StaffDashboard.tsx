import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, CalendarCheck, FileText, CreditCard, Megaphone, Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function StaffDashboard() {
  const { data: profile, isLoading: profileLoading } = trpc.staffDashboard.profile.useQuery();
  const { data: students } = trpc.staffDashboard.myStudents.useQuery();
  const { data: feeSummary } = trpc.staffDashboard.feeSummary.useQuery();
  const { data: leaves } = trpc.staffDashboard.myLeaves.useQuery();
  const { data: announcements } = trpc.staffDashboard.announcements.useQuery();

  const pendingLeaves = leaves?.filter((l: any) => l.status === "pending").length || 0;

  return (
    <StaffLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl p-6 text-white">
          <h1 className="text-2xl font-bold">
            {profileLoading ? (
              <span className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Loading...</span>
            ) : (
              `Welcome, ${profile?.firstName || "Staff"}!`
            )}
          </h1>
          <p className="text-blue-100 mt-1">
            {profile?.designation || "Staff Member"} {profile?.department ? `- ${profile.department}` : ""}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Students</p>
                  <p className="text-2xl font-bold">{students?.length || 0}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Fees</p>
                  <p className="text-2xl font-bold">₹{Number(feeSummary?.totalFees || 0).toLocaleString()}</p>
                </div>
                <CreditCard className="h-8 w-8 text-green-500 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Fees</p>
                  <p className="text-2xl font-bold">₹{Number(feeSummary?.totalPending || 0).toLocaleString()}</p>
                </div>
                <DollarSign className="h-8 w-8 text-amber-500 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">My Pending Leaves</p>
                  <p className="text-2xl font-bold">{pendingLeaves}</p>
                </div>
                <FileText className="h-8 w-8 text-red-500 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link href="/staff/students">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  View Students
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View student details for all assigned classes</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff/fees">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-green-600" />
                  Fee Details
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View total, pending, and paid fees per student</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff/attendance">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CalendarCheck className="h-5 w-5 text-purple-600" />
                  Attendance
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View attendance summary of students</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff/salary">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                  My Salary
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View salary details and download payslip</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff/leave">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-5 w-5 text-orange-600" />
                  Apply Leave
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Apply for leave and view leave status</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff/announcements">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-red-600" />
                  Announcements
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View announcements from admin ({announcements?.length || 0} total)</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </StaffLayout>
  );
}
