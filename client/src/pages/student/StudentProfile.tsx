import { trpc } from "@/lib/trpc";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Phone, BookOpen, Calendar, MapPin } from "lucide-react";

export default function StudentProfile() {
  const { data: profile } = trpc.studentDashboard.profile.useQuery();
  const student = profile as any;

  if (!student) {
    return (
      <StudentLayout>
        <div className="text-center py-16 text-gray-400">Loading profile...</div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>

        {/* Profile Header */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-8 text-white text-center">
            <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-white/30">
              <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
                {student.firstName?.[0]}{student.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-2xl font-bold">
              {student.firstName} {student.lastName}
            </h3>
            <p className="text-blue-200 mt-1">Student</p>
            <Badge className="mt-2 bg-white/20 text-white border-0">
              {student.status === "active" ? "Active Student" : student.status}
            </Badge>
          </div>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium">{student.email || "Not provided"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium">{student.phone || "Not provided"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Course</p>
                  <p className="font-medium">{student.courseTitle || "Not enrolled"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Enrollment Date</p>
                  <p className="font-medium">
                    {student.enrollmentDate
                      ? new Date(student.enrollmentDate).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>
              {student.guardianName && (
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Guardian</p>
                    <p className="font-medium">{student.guardianName}</p>
                  </div>
                </div>
              )}
              {student.guardianPhone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Guardian Phone</p>
                    <p className="font-medium">{student.guardianPhone}</p>
                  </div>
                </div>
              )}
              {student.address && (
                <div className="flex items-center gap-3 md:col-span-2">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Address</p>
                    <p className="font-medium">{student.address}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
