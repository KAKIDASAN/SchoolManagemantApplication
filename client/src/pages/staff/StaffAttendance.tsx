import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarCheck, Loader2, UserCheck, UserX, Users, Clock } from "lucide-react";
import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";

export default function StaffAttendance() {
  const { data: courses, isLoading: coursesLoading } = trpc.staffDashboard.myCourses.useQuery();
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const courseId = selectedCourse ? parseInt(selectedCourse) : (courses?.[0]?.id || 0);

  const { data: summary, isLoading: summaryLoading } = trpc.staffDashboard.attendanceSummary.useQuery(
    { courseId, date: selectedDate },
    { enabled: courseId > 0 }
  );

  const { data: records } = trpc.staffDashboard.attendance.useQuery(
    { courseId, date: selectedDate },
    { enabled: courseId > 0 }
  );

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarCheck className="h-6 w-6 text-purple-600" />
            Attendance Summary
          </h1>
          <p className="text-muted-foreground text-sm mt-1">View attendance records for students</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Select value={selectedCourse || String(courses?.[0]?.id || "")} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder="Select Course" />
            </SelectTrigger>
            <SelectContent>
              {courses?.map((c: any) => (
                <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full sm:w-48"
          />
        </div>

        {coursesLoading || summaryLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !courseId ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <CalendarCheck className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No courses assigned</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
                <CardContent className="p-4 text-center">
                  <Users className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-blue-800">{summary?.total || 0}</p>
                  <p className="text-xs text-blue-600">Total Students</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
                <CardContent className="p-4 text-center">
                  <UserCheck className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-green-800">{summary?.present || 0}</p>
                  <p className="text-xs text-green-600">Present</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border-red-200">
                <CardContent className="p-4 text-center">
                  <UserX className="h-6 w-6 text-red-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-red-800">{summary?.absent || 0}</p>
                  <p className="text-xs text-red-600">Absent</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
                <CardContent className="p-4 text-center">
                  <Clock className="h-6 w-6 text-amber-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-amber-800">{summary?.late || 0}</p>
                  <p className="text-xs text-amber-600">Late</p>
                </CardContent>
              </Card>
            </div>

            {/* Present Students */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-green-600" />
                    Present Students ({summary?.presentStudents?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {summary?.presentStudents && summary.presentStudents.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {summary.presentStudents.map((name: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-green-50 text-sm">
                          <div className="h-6 w-6 rounded-full bg-green-200 flex items-center justify-center text-xs font-medium text-green-700">
                            {i + 1}
                          </div>
                          <span className="text-green-800">{name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No attendance records for this date</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <UserX className="h-5 w-5 text-red-600" />
                    Absent Students ({summary?.absentStudents?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {summary?.absentStudents && summary.absentStudents.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {summary.absentStudents.map((name: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-red-50 text-sm">
                          <div className="h-6 w-6 rounded-full bg-red-200 flex items-center justify-center text-xs font-medium text-red-700">
                            {i + 1}
                          </div>
                          <span className="text-red-800">{name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No absent students</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Detailed Records */}
            {records && records.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Detailed Attendance Records</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left p-3 font-medium">#</th>
                          <th className="text-left p-3 font-medium">Student</th>
                          <th className="text-center p-3 font-medium">Status</th>
                          <th className="text-left p-3 font-medium">Remarks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((r: any, i: number) => (
                          <tr key={r.id || i} className="border-b last:border-b-0 hover:bg-muted/30">
                            <td className="p-3">{i + 1}</td>
                            <td className="p-3 font-medium">{r.studentName || `Student #${r.studentId}`}</td>
                            <td className="p-3 text-center">
                              <Badge className={`border-0 text-xs ${
                                r.status === "present" ? "bg-green-100 text-green-700" :
                                r.status === "absent" ? "bg-red-100 text-red-700" :
                                "bg-amber-100 text-amber-700"
                              }`}>
                                {r.status}
                              </Badge>
                            </td>
                            <td className="p-3 text-muted-foreground">{r.remarks || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </StaffLayout>
  );
}
