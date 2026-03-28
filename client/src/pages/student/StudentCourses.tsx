import { trpc } from "@/lib/trpc";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, IndianRupee, Calendar } from "lucide-react";

export default function StudentCourses() {
  const { data: profile } = trpc.studentDashboard.profile.useQuery();
  const student = profile as any;

  return (
    <StudentLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>

        {student?.courseTitle ? (
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold">{student.courseTitle}</h3>
                  <p className="text-blue-100 mt-1">{student.categoryName || "General"}</p>
                </div>
                <Badge className="bg-white/20 text-white border-0">
                  {student.status === "active" ? "Active" : student.status}
                </Badge>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Duration</p>
                    <p className="font-semibold">{student.courseDuration || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <IndianRupee className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Course Fee</p>
                    <p className="font-semibold">
                      {student.courseFee ? `₹${Number(student.courseFee).toLocaleString()}` : "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Calendar className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Enrolled On</p>
                    <p className="font-semibold">
                      {student.enrollmentDate
                        ? new Date(student.enrollmentDate).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {student.courseDescription && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-gray-700 mb-2">Course Description</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">{student.courseDescription}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-500">No Courses Enrolled</h3>
              <p className="text-gray-400 mt-2">Contact the academy to enroll in a course.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
}
