import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users, Search, Loader2, Mail, Phone, BookOpen, ArrowLeft,
  IndianRupee, CalendarCheck, FileText, TrendingUp, TrendingDown,
  CheckCircle2, XCircle, Clock, User,
} from "lucide-react";
import { useState } from "react";

function StudentDetailView({ studentId, onBack }: { studentId: number; onBack: () => void }) {
  const { data, isLoading } = trpc.staffDashboard.studentDetail.useQuery({ studentId });
  const [activeTab, setActiveTab] = useState<"overview" | "fees" | "attendance" | "leave">("overview");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Student data not found.</p>
        <Button variant="outline" onClick={onBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Students
        </Button>
      </div>
    );
  }

  const { profile, fees, attendance, leaves } = data;
  const tabs = [
    { key: "overview" as const, label: "Overview", icon: User },
    { key: "fees" as const, label: "Fees", icon: IndianRupee },
    { key: "attendance" as const, label: "Attendance", icon: CalendarCheck },
    { key: "leave" as const, label: "Leave", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate">
            {profile.firstName} {profile.lastName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-muted-foreground">
            {profile.courseTitle && (
              <Badge variant="secondary" className="text-xs">
                <BookOpen className="h-3 w-3 mr-1" />
                {profile.courseTitle}
              </Badge>
            )}
            {profile.email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" /> {profile.email}
              </span>
            )}
            {profile.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" /> {profile.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
          <CardContent className="p-3">
            <p className="text-xs text-green-700 font-medium">Total Fee</p>
            <p className="text-lg font-bold text-green-800">₹{Number(fees.totalFee).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
          <CardContent className="p-3">
            <p className="text-xs text-blue-700 font-medium">Paid</p>
            <p className="text-lg font-bold text-blue-800">₹{Number(fees.paidAmount).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
          <CardContent className="p-3">
            <p className="text-xs text-amber-700 font-medium">Pending</p>
            <p className="text-lg font-bold text-amber-800">₹{Number(fees.pendingAmount).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200">
          <CardContent className="p-3">
            <p className="text-xs text-purple-700 font-medium">Attendance</p>
            <p className="text-lg font-bold text-purple-800">{attendance.percentage}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Full Name</span>
                <span className="font-medium">{profile.firstName} {profile.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{profile.email || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium">{profile.phone || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date of Birth</span>
                <span className="font-medium">{profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Address</span>
                <span className="font-medium text-right max-w-[200px]">{profile.address || "-"}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Academic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Course</span>
                <span className="font-medium">{profile.courseTitle || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Enrollment Date</span>
                <span className="font-medium">{profile.enrollmentDate ? new Date(profile.enrollmentDate).toLocaleDateString() : "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="secondary" className="text-xs">{profile.status || "active"}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Classes</span>
                <span className="font-medium">{attendance.totalClasses}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Present</span>
                <span className="font-medium text-green-600">{attendance.presentClasses}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Absent</span>
                <span className="font-medium text-red-600">{attendance.absentClasses}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "fees" && (
        <div className="space-y-4">
          {fees.records.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <IndianRupee className="h-12 w-12 mb-3 opacity-50" />
                <p className="font-medium">No fee records found</p>
                <p className="text-sm">Fee records for this student will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Course</th>
                        <th className="text-right p-3 font-medium">Total Fee</th>
                        <th className="text-right p-3 font-medium">Paid</th>
                        <th className="text-right p-3 font-medium">Pending</th>
                        <th className="text-right p-3 font-medium">Discount</th>
                        <th className="text-center p-3 font-medium">Status</th>
                        <th className="text-left p-3 font-medium">Due Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fees.records.map((fee: any) => (
                        <tr key={fee.id} className="border-b last:border-b-0 hover:bg-muted/30">
                          <td className="p-3 font-medium">{fee.courseName || "-"}</td>
                          <td className="p-3 text-right">₹{Number(fee.totalFee).toLocaleString()}</td>
                          <td className="p-3 text-right text-green-600">₹{Number(fee.paidAmount).toLocaleString()}</td>
                          <td className="p-3 text-right text-amber-600">₹{Number(fee.pendingAmount).toLocaleString()}</td>
                          <td className="p-3 text-right text-purple-600">₹{Number(fee.discount || 0).toLocaleString()}</td>
                          <td className="p-3 text-center">
                            <Badge className={`border-0 text-xs ${
                              fee.status === "paid" ? "bg-green-100 text-green-700" :
                              fee.status === "partial" ? "bg-amber-100 text-amber-700" :
                              fee.status === "overdue" ? "bg-red-100 text-red-700" :
                              "bg-gray-100 text-gray-700"
                            }`}>
                              {fee.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-muted-foreground">
                            {fee.dueDate ? new Date(fee.dueDate).toLocaleDateString() : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "attendance" && (
        <div className="space-y-4">
          {/* Attendance Summary Bar */}
          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-3 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Present</p>
                  <p className="text-lg font-bold text-green-700">{attendance.presentClasses}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-3">
                <XCircle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Absent</p>
                  <p className="text-lg font-bold text-red-700">{attendance.absentClasses}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Percentage</p>
                  <p className="text-lg font-bold text-blue-700">{attendance.percentage}%</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {attendance.records.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CalendarCheck className="h-12 w-12 mb-3 opacity-50" />
                <p className="font-medium">No attendance records found</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Date</th>
                        <th className="text-center p-3 font-medium">Status</th>
                        <th className="text-left p-3 font-medium">Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.records.slice(0, 30).map((record: any, idx: number) => (
                        <tr key={idx} className="border-b last:border-b-0 hover:bg-muted/30">
                          <td className="p-3">{record.date ? new Date(record.date).toLocaleDateString() : "-"}</td>
                          <td className="p-3 text-center">
                            <Badge className={`border-0 text-xs ${
                              record.status === "present" ? "bg-green-100 text-green-700" :
                              record.status === "absent" ? "bg-red-100 text-red-700" :
                              record.status === "late" ? "bg-amber-100 text-amber-700" :
                              "bg-gray-100 text-gray-700"
                            }`}>
                              {record.status === "present" ? "Present" :
                               record.status === "absent" ? "Absent" :
                               record.status === "late" ? "Late" : record.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-muted-foreground">{record.remarks || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "leave" && (
        <div className="space-y-4">
          {leaves.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mb-3 opacity-50" />
                <p className="font-medium">No leave records found</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Type</th>
                        <th className="text-left p-3 font-medium">From</th>
                        <th className="text-left p-3 font-medium">To</th>
                        <th className="text-left p-3 font-medium">Reason</th>
                        <th className="text-center p-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaves.map((leave: any) => (
                        <tr key={leave.id} className="border-b last:border-b-0 hover:bg-muted/30">
                          <td className="p-3 capitalize">{leave.leaveType || "-"}</td>
                          <td className="p-3">{leave.startDate ? new Date(leave.startDate).toLocaleDateString() : "-"}</td>
                          <td className="p-3">{leave.endDate ? new Date(leave.endDate).toLocaleDateString() : "-"}</td>
                          <td className="p-3 text-muted-foreground max-w-[200px] truncate">{leave.reason || "-"}</td>
                          <td className="p-3 text-center">
                            <Badge className={`border-0 text-xs ${
                              leave.status === "approved" ? "bg-green-100 text-green-700" :
                              leave.status === "rejected" ? "bg-red-100 text-red-700" :
                              "bg-amber-100 text-amber-700"
                            }`}>
                              {leave.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function StaffStudents() {
  const { data: students, isLoading } = trpc.staffDashboard.myStudents.useQuery();
  const [search, setSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  const filtered = students?.filter((s: any) =>
    `${s.firstName} ${s.lastName} ${s.email} ${s.phone} ${s.courseTitle}`.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (selectedStudentId !== null) {
    return (
      <StaffLayout>
        <StudentDetailView
          studentId={selectedStudentId}
          onBack={() => setSelectedStudentId(null)}
        />
      </StaffLayout>
    );
  }

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-blue-600" />
              Students
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Select a student to view their fees, attendance, and details</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No students found</p>
              <p className="text-sm">Students assigned to your courses will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((student: any) => (
              <Card
                key={student.id}
                className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group"
                onClick={() => setSelectedStudentId(student.id)}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span className="group-hover:text-primary transition-colors">
                      {student.firstName} {student.lastName}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {student.status || "active"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {student.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" />
                      <span className="truncate">{student.email}</span>
                    </div>
                  )}
                  {student.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{student.phone}</span>
                    </div>
                  )}
                  {student.courseTitle && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{student.courseTitle}</span>
                    </div>
                  )}
                  <p className="text-xs text-primary font-medium pt-1 group-hover:underline">
                    Click to view details →
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          Total: {filtered.length} student{filtered.length !== 1 ? "s" : ""}
        </p>
      </div>
    </StaffLayout>
  );
}
