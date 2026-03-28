import { trpc } from "@/lib/trpc";
import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Bell, ClipboardCheck, DollarSign, CalendarCheck, FileText, Megaphone, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function TeacherDashboard() {
  const { data: profile } = trpc.teacherDashboard.profile.useQuery();
  const { data: myCourses } = trpc.teacherDashboard.myCourses.useQuery();
  const { data: notifications } = trpc.teacherDashboard.notifications.useQuery();

  const teacher = profile as any;
  const coursesList = (myCourses || []) as any[];
  const notifList = (notifications || []) as any[];
  const unreadNotifs = notifList.filter((n) => !n.isRead).length;

  return (
    <TeacherLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-xl p-6 text-white">
          <h2 className="text-2xl font-bold">
            Welcome, {teacher?.firstName || "Teacher"}!
          </h2>
          <p className="text-emerald-100 mt-1">
            {teacher?.specialization
              ? `Specialization: ${teacher.specialization}`
              : "Manage your courses and students from here."}
          </p>
          {teacher?.qualification && (
            <Badge className="mt-3 bg-white/20 text-white border-0">
              {teacher.qualification}
            </Badge>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-emerald-100 rounded-xl">
                <BookOpen className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Assigned Courses</p>
                <p className="text-lg font-bold">{coursesList.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-lg font-bold">
                  {coursesList.reduce((acc: number, c: any) => acc + (c.studentCount || 0), 0)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-xl">
                <ClipboardCheck className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Courses</p>
                <p className="text-lg font-bold">
                  {coursesList.filter((c: any) => c.courseStatus === "active").length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-xl">
                <Bell className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Unread Notifications</p>
                <p className="text-lg font-bold">{unreadNotifs}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/teacher/salary">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <DollarSign className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">My Salary</p>
                    <p className="text-xs text-muted-foreground">View & download payslip</p>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/teacher/attendance">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <CalendarCheck className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Attendance</p>
                    <p className="text-xs text-muted-foreground">Mark & view attendance</p>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/teacher/leave">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <FileText className="h-5 w-5 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Leave</p>
                    <p className="text-xs text-muted-foreground">Apply for leave</p>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/teacher/announcements">
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Megaphone className="h-5 w-5 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Announcements</p>
                    <p className="text-xs text-muted-foreground">View admin notices</p>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Courses & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">My Courses</CardTitle>
            </CardHeader>
            <CardContent>
              {coursesList.length > 0 ? (
                <div className="space-y-3">
                  {coursesList.map((c: any) => (
                    <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50">
                      <div>
                        <p className="font-medium text-sm">{c.courseTitle}</p>
                        <p className="text-xs text-muted-foreground">{c.categoryName || "General"}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={c.courseStatus === "active" ? "default" : "secondary"}>
                          {c.courseStatus}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{c.studentCount || 0} students</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No courses assigned yet.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              {notifList.length > 0 ? (
                <div className="space-y-3">
                  {notifList.slice(0, 5).map((n: any) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-lg border ${
                        n.isRead ? "bg-background" : "bg-emerald-50 border-emerald-200"
                      }`}
                    >
                      <p className="font-medium text-sm">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No notifications yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </TeacherLayout>
  );
}
