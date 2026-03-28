import { trpc } from "@/lib/trpc";
import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, Users, IndianRupee } from "lucide-react";

export default function TeacherCourses() {
  const { data: myCourses } = trpc.teacherDashboard.myCourses.useQuery();
  const coursesList = (myCourses || []) as any[];

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>

        {coursesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coursesList.map((c: any) => (
              <Card key={c.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 p-4 text-white">
                  <div className="flex items-start justify-between">
                    <h3 className="font-bold text-lg">{c.courseTitle}</h3>
                    <Badge className="bg-white/20 text-white border-0">
                      {c.courseStatus}
                    </Badge>
                  </div>
                  <p className="text-emerald-100 text-sm mt-1">{c.categoryName || "General"}</p>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>Duration: {c.courseDuration || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <IndianRupee className="h-4 w-4 text-gray-400" />
                    <span>Fee: {c.courseFee ? `₹${Number(c.courseFee).toLocaleString()}` : "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span>{c.studentCount || 0} students enrolled</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-500">No Courses Assigned</h3>
              <p className="text-gray-400 mt-2">Contact the admin to get courses assigned.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </TeacherLayout>
  );
}
