import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { CalendarCheck, Users, UserCog } from "lucide-react";

export default function AttendanceManage() {
  const [viewType, setViewType] = useState<"students" | "staff">("students");
  const [dateFilter, setDateFilter] = useState(() => new Date().toISOString().split("T")[0]);
  const [courseFilter, setCourseFilter] = useState("all");

  const { data: courses } = trpc.adminCourses.list.useQuery();
  const { data: studentAttendance } = trpc.adminAttendance.studentRecords.useQuery({ date: dateFilter, courseId: courseFilter !== "all" ? Number(courseFilter) : undefined });
  const { data: staffAttendance } = trpc.adminAttendance.staffRecords.useQuery({ date: dateFilter });

  const records = viewType === "students" ? studentAttendance : staffAttendance;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Attendance Records</h1>
          <p className="text-sm text-muted-foreground mt-1">View attendance records for students and staff</p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-2">
            <Button variant={viewType === "students" ? "default" : "outline"} size="sm" onClick={() => setViewType("students")}>
              <Users className="h-4 w-4 mr-1" /> Students
            </Button>
            <Button variant={viewType === "staff" ? "default" : "outline"} size="sm" onClick={() => setViewType("staff")}>
              <UserCog className="h-4 w-4 mr-1" /> Staff
            </Button>
          </div>
          <Input type="date" className="w-auto" value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
          {viewType === "students" && (
            <select className="h-9 rounded-md border px-3 text-sm" value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
              <option value="all">All Courses</option>
              {courses?.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
                <CalendarCheck className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Present</p>
                <p className="text-xl font-bold text-green-600">{(records as any[])?.filter((r: any) => r.status === "present").length || 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-50 flex items-center justify-center">
                <CalendarCheck className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Absent</p>
                <p className="text-xl font-bold text-red-600">{(records as any[])?.filter((r: any) => r.status === "absent").length || 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-50 flex items-center justify-center">
                <CalendarCheck className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Late</p>
                <p className="text-xl font-bold text-yellow-600">{(records as any[])?.filter((r: any) => r.status === "late").length || 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-medium">Name</th>
                    {viewType === "students" && <th className="text-left p-3 font-medium">Course</th>}
                    {viewType === "staff" && <th className="text-left p-3 font-medium">Department</th>}
                    <th className="text-left p-3 font-medium">Date</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {(records as any[])?.map((r: any, i: number) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="p-3 font-medium">{r.name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "-"}</td>
                      {viewType === "students" && <td className="p-3 text-muted-foreground">{r.courseTitle || "-"}</td>}
                      {viewType === "staff" && <td className="p-3 text-muted-foreground">{r.department || "-"}</td>}
                      <td className="p-3 text-muted-foreground">{r.date ? new Date(r.date).toLocaleDateString() : dateFilter}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          r.status === "present" ? "bg-green-50 text-green-700" :
                          r.status === "absent" ? "bg-red-50 text-red-700" :
                          r.status === "late" ? "bg-yellow-50 text-yellow-700" :
                          "bg-gray-100 text-gray-700"
                        }`}>{r.status}</span>
                      </td>
                      <td className="p-3 text-muted-foreground max-w-[200px] truncate">{r.notes || "-"}</td>
                    </tr>
                  ))}
                  {(!records || (records as any[]).length === 0) && (
                    <tr><td colSpan={viewType === "students" ? 5 : 5} className="p-8 text-center text-muted-foreground">
                      <CalendarCheck className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      No attendance records for this date
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
