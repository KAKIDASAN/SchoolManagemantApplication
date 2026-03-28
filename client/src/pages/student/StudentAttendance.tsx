import { trpc } from "@/lib/trpc";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, Clock, Calendar } from "lucide-react";

export default function StudentAttendance() {
  const { data: attendanceData } = trpc.studentDashboard.attendance.useQuery({});
  const attendanceList = (attendanceData || []) as any[];

  const total = attendanceList.length;
  const present = attendanceList.filter((a) => a.status === "present").length;
  const absent = attendanceList.filter((a) => a.status === "absent").length;
  const late = attendanceList.filter((a) => a.status === "late").length;
  const percent = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <StudentLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-2xl font-bold">{total}</p>
              <p className="text-xs text-gray-500">Total Classes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <p className="text-2xl font-bold text-green-600">{present}</p>
              <p className="text-xs text-gray-500">Present</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <XCircle className="h-8 w-8 mx-auto mb-2 text-red-600" />
              <p className="text-2xl font-bold text-red-600">{absent}</p>
              <p className="text-xs text-gray-500">Absent</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Clock className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
              <p className="text-2xl font-bold text-yellow-600">{late}</p>
              <p className="text-xs text-gray-500">Late</p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Percentage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Overall Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Progress value={percent} className="flex-1 h-4" />
              <span
                className={`text-2xl font-bold ${
                  percent >= 75 ? "text-green-600" : percent >= 50 ? "text-yellow-600" : "text-red-600"
                }`}
              >
                {percent}%
              </span>
            </div>
            {percent < 75 && (
              <p className="text-sm text-red-500 mt-2">
                Your attendance is below 75%. Please attend classes regularly.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Attendance Records */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Attendance History</CardTitle>
          </CardHeader>
          <CardContent>
            {attendanceList.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">#</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.map((a: any, idx: number) => (
                      <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-400">{idx + 1}</td>
                        <td className="py-3 px-4 font-medium">
                          {new Date(a.date).toLocaleDateString("en-IN", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={
                              a.status === "present"
                                ? "default"
                                : a.status === "late"
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {a.status === "present" && <CheckCircle className="h-3 w-3 mr-1" />}
                            {a.status === "absent" && <XCircle className="h-3 w-3 mr-1" />}
                            {a.status === "late" && <Clock className="h-3 w-3 mr-1" />}
                            {a.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-gray-500">{a.notes || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No attendance records found.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
