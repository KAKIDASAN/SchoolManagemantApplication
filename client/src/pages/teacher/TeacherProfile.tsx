import { trpc } from "@/lib/trpc";
import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Phone, BookOpen, Award, GraduationCap, Calendar } from "lucide-react";

export default function TeacherProfile() {
  const { data: profile } = trpc.teacherDashboard.profile.useQuery();
  const teacher = profile as any;

  if (!teacher) {
    return (
      <TeacherLayout>
        <div className="text-center py-16 text-gray-400">Loading profile...</div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>

        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 p-8 text-white text-center">
            <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-white/30">
              <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
                {teacher.firstName?.[0]}{teacher.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-2xl font-bold">
              {teacher.firstName} {teacher.lastName}
            </h3>
            <p className="text-emerald-200 mt-1">Teacher</p>
            <Badge className="mt-2 bg-white/20 text-white border-0">
              {teacher.status === "active" ? "Active Faculty" : teacher.status}
            </Badge>
          </div>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium">{teacher.email || "Not provided"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium">{teacher.phone || "Not provided"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Specialization</p>
                  <p className="font-medium">{teacher.specialization || "Not specified"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <GraduationCap className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Qualification</p>
                  <p className="font-medium">{teacher.qualification || "Not specified"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Experience</p>
                  <p className="font-medium">{teacher.experience || "Not specified"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Joined</p>
                  <p className="font-medium">
                    {teacher.joiningDate
                      ? new Date(teacher.joiningDate).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TeacherLayout>
  );
}
