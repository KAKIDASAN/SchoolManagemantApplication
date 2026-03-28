import TeacherLayout from "@/components/TeacherLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarCheck, Loader2, Users, UserCheck, UserX, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { toast } from "sonner";

export default function TeacherAttendanceNew() {
  const { data: myCourses } = trpc.teacherDashboard.myCourses.useQuery();
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedDate] = useState(() => new Date().toISOString().split("T")[0]);

  const coursesList = (myCourses || []) as any[];

  const { data: attendanceData, isLoading: loadingAttendance } = trpc.teacherDashboard.attendance.useQuery(
    { courseId: Number(selectedCourse), startDate: selectedDate, endDate: selectedDate },
    { enabled: !!selectedCourse }
  );

  const records = (attendanceData || []) as any[];
  const presentStudents = useMemo(() => records.filter((r: any) => r.status === "present"), [records]);
  const absentStudents = useMemo(() => records.filter((r: any) => r.status === "absent"), [records]);

  const markAttendance = trpc.teacherDashboard.markAttendance.useMutation({
    onSuccess: () => {
      toast.success("Attendance marked successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarCheck className="h-6 w-6 text-purple-600" />
            Attendance Management
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Mark attendance and view present/absent students per class
          </p>
        </div>

        {/* Course Selector */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1 w-full sm:w-auto">
                <label className="text-sm font-medium mb-1 block">Select Course</label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a course..." />
                  </SelectTrigger>
                  <SelectContent>
                    {coursesList.map((c: any) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.courseTitle} ({c.studentCount || 0} students)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Date</label>
                <p className="text-sm font-medium px-3 py-2 border rounded-md bg-muted">
                  {new Date(selectedDate).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {!selectedCourse ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">Select a course to view attendance</p>
              <p className="text-sm">Choose a course from the dropdown above</p>
            </CardContent>
          </Card>
        ) : loadingAttendance ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 bg-blue-200 rounded-lg">
                    <Users className="h-5 w-5 text-blue-700" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-700">Total Students</p>
                    <p className="text-2xl font-bold text-blue-800">{records.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 bg-green-200 rounded-lg">
                    <UserCheck className="h-5 w-5 text-green-700" />
                  </div>
                  <div>
                    <p className="text-sm text-green-700">Present</p>
                    <p className="text-2xl font-bold text-green-800">{presentStudents.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border-red-200">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-2 bg-red-200 rounded-lg">
                    <UserX className="h-5 w-5 text-red-700" />
                  </div>
                  <div>
                    <p className="text-sm text-red-700">Absent</p>
                    <p className="text-2xl font-bold text-red-800">{absentStudents.length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Present/Absent Lists */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2 text-green-700">
                    <UserCheck className="h-5 w-5" />
                    Present Students ({presentStudents.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {presentStudents.length > 0 ? (
                    <div className="space-y-2">
                      {presentStudents.map((s: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-green-50 border border-green-100">
                          <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                          <span className="text-sm font-medium">{s.studentName || `Student #${s.studentId}`}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center py-4 text-muted-foreground text-sm">No students marked present</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2 text-red-700">
                    <UserX className="h-5 w-5" />
                    Absent Students ({absentStudents.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {absentStudents.length > 0 ? (
                    <div className="space-y-2">
                      {absentStudents.map((s: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-red-50 border border-red-100">
                          <UserX className="h-4 w-4 text-red-600 shrink-0" />
                          <span className="text-sm font-medium">{s.studentName || `Student #${s.studentId}`}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center py-4 text-muted-foreground text-sm">No students marked absent</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Mark Attendance Section */}
            {records.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <CalendarCheck className="h-12 w-12 mb-3 opacity-50" />
                  <p className="font-medium">No attendance records for today</p>
                  <p className="text-sm mb-4">Attendance hasn't been marked for this course today</p>
                  <Button
                    onClick={() => {
                      toast.info("Use the Mark Attendance feature on the Courses page to mark attendance");
                    }}
                    className="gap-2"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Go to Courses to Mark Attendance
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </TeacherLayout>
  );
}
