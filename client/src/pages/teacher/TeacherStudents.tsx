import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Search, Mail, Phone } from "lucide-react";

export default function TeacherStudents() {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const { data: myCourses } = trpc.teacherDashboard.myCourses.useQuery();
  const { data: myStudents } = trpc.teacherDashboard.myStudents.useQuery();

  const coursesList = (myCourses || []) as any[];
  const studentsList = (myStudents || []) as any[];

  const filtered = useMemo(() => {
    return studentsList.filter((s: any) => {
      const matchSearch =
        !search ||
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase());
      const matchCourse = courseFilter === "all" || String(s.courseId) === courseFilter;
      return matchSearch && matchCourse;
    });
  }, [studentsList, search, courseFilter]);

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">My Students</h2>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={courseFilter} onValueChange={setCourseFilter}>
            <SelectTrigger className="w-full sm:w-[220px]">
              <SelectValue placeholder="Filter by course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {coursesList.map((c: any) => (
                <SelectItem key={c.courseId} value={String(c.courseId)}>
                  {c.courseTitle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Students List */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((s: any) => (
              <Card key={s.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm flex-shrink-0">
                      {s.firstName?.[0]}{s.lastName?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate">
                        {s.firstName} {s.lastName}
                      </h4>
                      <p className="text-xs text-gray-500 truncate">{s.courseName || "No course"}</p>
                      <div className="mt-2 space-y-1">
                        {s.email && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Mail className="h-3 w-3" />
                            <span className="truncate">{s.email}</span>
                          </div>
                        )}
                        {s.phone && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Phone className="h-3 w-3" />
                            <span>{s.phone}</span>
                          </div>
                        )}
                      </div>
                      <Badge
                        variant={s.status === "active" ? "default" : "secondary"}
                        className="mt-2 text-xs"
                      >
                        {s.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-500">No Students Found</h3>
              <p className="text-gray-400 mt-2">
                {search || courseFilter !== "all"
                  ? "Try adjusting your search or filter."
                  : "No students are enrolled in your courses yet."}
              </p>
            </CardContent>
          </Card>
        )}

        <p className="text-sm text-gray-400">
          Showing {filtered.length} of {studentsList.length} students
        </p>
      </div>
    </TeacherLayout>
  );
}
