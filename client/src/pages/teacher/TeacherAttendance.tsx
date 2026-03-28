import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ClipboardCheck, CheckCircle, XCircle, Clock, Save } from "lucide-react";

export default function TeacherAttendance() {
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<number, "present" | "absent" | "late">>({});

  const { data: myCourses } = trpc.teacherDashboard.myCourses.useQuery();
  const coursesList = (myCourses || []) as any[];

  const courseId = selectedCourse ? Number(selectedCourse) : 0;

  const { data: courseStudents } = trpc.teacherDashboard.courseStudents.useQuery(
    { courseId },
    { enabled: courseId > 0 }
  );

  const { data: existingAttendance } = trpc.teacherDashboard.attendance.useQuery(
    { courseId, startDate: attendanceDate, endDate: attendanceDate },
    { enabled: courseId > 0 }
  );

  const studentsList = (courseStudents || []) as any[];
  const existingList = (existingAttendance || []) as any[];

  // Pre-fill from existing attendance
  useMemo(() => {
    const map: Record<number, "present" | "absent" | "late"> = {};
    existingList.forEach((a: any) => {
      map[a.studentId] = a.status;
    });
    if (Object.keys(map).length > 0) {
      setAttendanceMap(map);
    }
  }, [existingList]);

  const markMutation = trpc.teacherDashboard.markAttendance.useMutation({
    onSuccess: () => {
      toast.success("Attendance saved!");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save attendance");
    },
  });

  const handleMarkAll = (status: "present" | "absent" | "late") => {
    const map: Record<number, "present" | "absent" | "late"> = {};
    studentsList.forEach((s: any) => {
      map[s.id] = status;
    });
    setAttendanceMap(map);
  };

  const handleSave = async () => {
    if (!courseId || !attendanceDate) {
      toast.error("Select a course and date first");
      return;
    }
    const entries = Object.entries(attendanceMap);
    if (entries.length === 0) {
      toast.error("Mark attendance for at least one student");
      return;
    }

    for (const [studentId, status] of entries) {
      await markMutation.mutateAsync({
        studentId: Number(studentId),
        courseId,
        date: attendanceDate,
        status,
      });
    }
    toast.success("All attendance records saved!");
  };

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Mark Attendance</h2>

        {/* Controls */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="w-full sm:w-[280px]">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {coursesList.map((c: any) => (
                    <SelectItem key={c.courseId} value={String(c.courseId)}>
                      {c.courseTitle}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm"
              />

              {studentsList.length > 0 && (
                <div className="flex gap-2 ml-auto">
                  <Button variant="outline" size="sm" onClick={() => handleMarkAll("present")}>
                    <CheckCircle className="h-4 w-4 mr-1 text-green-600" /> All Present
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleMarkAll("absent")}>
                    <XCircle className="h-4 w-4 mr-1 text-red-600" /> All Absent
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Student Attendance List */}
        {courseId > 0 && studentsList.length > 0 ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">
                Students ({studentsList.length})
              </CardTitle>
              <Button onClick={handleSave} disabled={markMutation.isPending}>
                <Save className="h-4 w-4 mr-2" />
                {markMutation.isPending ? "Saving..." : "Save Attendance"}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">#</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Student</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-500">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentsList.map((s: any, idx: number) => (
                      <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-400">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                              {s.firstName?.[0]}{s.lastName?.[0]}
                            </div>
                            <span className="font-medium">{s.firstName} {s.lastName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-500">{s.email || "-"}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setAttendanceMap((m) => ({ ...m, [s.id]: "present" }))}
                              className={`p-1.5 rounded-lg transition-all ${
                                attendanceMap[s.id] === "present"
                                  ? "bg-green-100 text-green-700 ring-2 ring-green-500"
                                  : "bg-gray-100 text-gray-400 hover:bg-green-50"
                              }`}
                              title="Present"
                            >
                              <CheckCircle className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => setAttendanceMap((m) => ({ ...m, [s.id]: "absent" }))}
                              className={`p-1.5 rounded-lg transition-all ${
                                attendanceMap[s.id] === "absent"
                                  ? "bg-red-100 text-red-700 ring-2 ring-red-500"
                                  : "bg-gray-100 text-gray-400 hover:bg-red-50"
                              }`}
                              title="Absent"
                            >
                              <XCircle className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => setAttendanceMap((m) => ({ ...m, [s.id]: "late" }))}
                              className={`p-1.5 rounded-lg transition-all ${
                                attendanceMap[s.id] === "late"
                                  ? "bg-yellow-100 text-yellow-700 ring-2 ring-yellow-500"
                                  : "bg-gray-100 text-gray-400 hover:bg-yellow-50"
                              }`}
                              title="Late"
                            >
                              <Clock className="h-5 w-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : courseId > 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <ClipboardCheck className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-500">No Students Found</h3>
              <p className="text-gray-400 mt-2">No students are enrolled in this course yet.</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <ClipboardCheck className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-500">Select a Course</h3>
              <p className="text-gray-400 mt-2">Choose a course above to mark attendance.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </TeacherLayout>
  );
}
