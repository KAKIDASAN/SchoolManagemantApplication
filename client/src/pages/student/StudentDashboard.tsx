import { trpc } from "@/lib/trpc";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, Bell, CheckCircle, Calendar, FileText, ClipboardList, CalendarOff, Camera } from "lucide-react";
import { Link } from "wouter";

export default function StudentDashboard() {
  const { data: profile } = trpc.studentDashboard.profile.useQuery();
  const { data: attendanceData } = trpc.studentDashboard.attendance.useQuery({});
  const { data: notifications } = trpc.studentDashboard.notifications.useQuery();
  const { data: assignments } = trpc.studentDashboard.myAssignments.useQuery();
  const { data: leaves } = trpc.studentDashboard.myLeaves.useQuery();
  const { data: materials } = trpc.studentDashboard.classMaterials.useQuery();

  const student = profile as any;
  const attendanceList = (attendanceData || []) as any[];
  const notifList = (notifications || []) as any[];
  const assignmentList = (assignments || []) as any[];
  const leaveList = (leaves || []) as any[];
  const materialList = (materials || []) as any[];

  const totalClasses = attendanceList.length;
  const presentCount = attendanceList.filter((a) => a.status === "present").length;
  const attendancePercent = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;
  const unreadNotifs = notifList.filter((n) => !n.isRead).length;
  const pendingAssignments = assignmentList.length;
  const pendingLeaves = leaveList.filter((l) => l.status === "pending").length;

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white">
          <h2 className="text-2xl font-bold">
            Welcome back, {student?.firstName || "Student"}!
          </h2>
          <p className="text-blue-100 mt-1">
            {student?.courseTitle
              ? `Enrolled in: ${student.courseTitle}`
              : "Your learning journey continues here."}
          </p>
          {student?.status && (
            <Badge className="mt-3 bg-white/20 text-white border-0">
              Status: {student.status}
            </Badge>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link href="/student/courses">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="p-2 bg-blue-100 rounded-xl w-fit mx-auto mb-2"><BookOpen className="h-5 w-5 text-blue-600" /></div>
                <p className="text-lg font-bold text-gray-900">{student?.courseTitle ? "1" : "0"}</p>
                <p className="text-xs text-gray-500">Course</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/student/attendance">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="p-2 bg-green-100 rounded-xl w-fit mx-auto mb-2"><CheckCircle className="h-5 w-5 text-green-600" /></div>
                <p className="text-lg font-bold text-gray-900">{attendancePercent}%</p>
                <p className="text-xs text-gray-500">Attendance</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/student/assignments">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="p-2 bg-purple-100 rounded-xl w-fit mx-auto mb-2"><ClipboardList className="h-5 w-5 text-purple-600" /></div>
                <p className="text-lg font-bold text-gray-900">{pendingAssignments}</p>
                <p className="text-xs text-gray-500">Assignments</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/student/materials">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="p-2 bg-cyan-100 rounded-xl w-fit mx-auto mb-2"><FileText className="h-5 w-5 text-cyan-600" /></div>
                <p className="text-lg font-bold text-gray-900">{materialList.length}</p>
                <p className="text-xs text-gray-500">Materials</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/student/leave">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="p-2 bg-orange-100 rounded-xl w-fit mx-auto mb-2"><CalendarOff className="h-5 w-5 text-orange-600" /></div>
                <p className="text-lg font-bold text-gray-900">{pendingLeaves}</p>
                <p className="text-xs text-gray-500">Pending Leave</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/student/notifications">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="p-2 bg-red-100 rounded-xl w-fit mx-auto mb-2"><Bell className="h-5 w-5 text-red-600" /></div>
                <p className="text-lg font-bold text-gray-900">{unreadNotifs}</p>
                <p className="text-xs text-gray-500">Notifications</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Course Info & Recent Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">My Course</CardTitle></CardHeader>
            <CardContent>
              {student?.courseTitle ? (
                <div className="space-y-3">
                  <div className="flex justify-between"><span className="text-gray-500">Course</span><span className="font-medium">{student.courseTitle}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Category</span><span className="font-medium">{student.categoryName || "N/A"}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Duration</span><span className="font-medium">{student.courseDuration || "N/A"}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Fee</span><span className="font-medium">{student.courseFee ? `₹${Number(student.courseFee).toLocaleString()}` : "N/A"}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Enrollment Date</span><span className="font-medium">{student.enrollmentDate ? new Date(student.enrollmentDate).toLocaleDateString() : "N/A"}</span></div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No course enrolled yet.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Recent Notifications</CardTitle></CardHeader>
            <CardContent>
              {notifList.length > 0 ? (
                <div className="space-y-3">
                  {notifList.slice(0, 5).map((n: any) => (
                    <div key={n.id} className={`p-3 rounded-lg border ${n.isRead ? "bg-white" : "bg-blue-50 border-blue-200"}`}>
                      <p className="font-medium text-sm">{n.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No notifications yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Attendance */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Recent Attendance</CardTitle></CardHeader>
          <CardContent>
            {attendanceList.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-gray-500">Date</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-500">Status</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-500">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.slice(0, 10).map((a: any) => (
                      <tr key={a.id} className="border-b last:border-0">
                        <td className="py-2 px-3">{new Date(a.date).toLocaleDateString()}</td>
                        <td className="py-2 px-3">
                          <Badge variant={a.status === "present" ? "default" : a.status === "late" ? "secondary" : "destructive"}>{a.status}</Badge>
                        </td>
                        <td className="py-2 px-3 text-gray-500">{a.notes || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No attendance records yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
