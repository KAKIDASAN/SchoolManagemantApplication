import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Users, BookOpen, MessageSquare, TrendingUp, UserCog, CalendarCheck, Megaphone } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["oklch(0.37 0.18 290)", "oklch(0.7 0.19 55)", "oklch(0.65 0.18 155)", "oklch(0.55 0.15 250)", "oklch(0.82 0.14 85)", "#94a3b8"];

export default function AdminDashboard() {
  const { data: stats } = trpc.dashboard.stats.useQuery();
  const { data: enquiryTrend } = trpc.dashboard.enquiryTrend.useQuery();
  const { data: courseDistribution } = trpc.dashboard.courseDistribution.useQuery();
  const { data: recentEnquiries } = trpc.dashboard.recentEnquiries.useQuery();
  const { data: recentStudents } = trpc.dashboard.recentStudents.useQuery();

  const statCards = [
    { title: "Total Students", value: stats?.totalStudents ?? 0, icon: Users, color: "text-blue-600 bg-blue-50" },
    { title: "Active Courses", value: stats?.activeCourses ?? 0, icon: BookOpen, color: "text-purple-600 bg-purple-50" },
    { title: "Total Staff", value: stats?.totalTeachers ?? 0, icon: UserCog, color: "text-teal-600 bg-teal-50" },
    { title: "Pending Leaves", value: stats?.pendingLeaves ?? 0, icon: CalendarCheck, color: "text-red-600 bg-red-50" },
    { title: "Announcements", value: stats?.activeAnnouncements ?? 0, icon: Megaphone, color: "text-amber-600 bg-amber-50" },
    { title: "Total Enquiries", value: stats?.totalEnquiries ?? 0, icon: MessageSquare, color: "text-orange-600 bg-orange-50" },
    { title: "New Enquiries", value: stats?.newEnquiries ?? 0, icon: TrendingUp, color: "text-green-600 bg-green-50" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome to HI-TECH Academy Admin Panel</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <Card key={card.title}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{card.value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${card.color}`}>
                    <card.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Enquiry Trend (Last 6 Months)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={enquiryTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="oklch(0.37 0.18 290)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Course Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={courseDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    dataKey="count"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {(courseDistribution || []).map((_: any, index: number) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Recent Enquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-2 font-medium text-muted-foreground">Name</th>
                      <th className="pb-2 font-medium text-muted-foreground">Email</th>
                      <th className="pb-2 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEnquiries?.map((e) => (
                      <tr key={e.id} className="border-b last:border-0">
                        <td className="py-2.5 font-medium">{e.name}</td>
                        <td className="py-2.5 text-muted-foreground">{e.email || "-"}</td>
                        <td className="py-2.5">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                            e.status === "new" ? "bg-blue-50 text-blue-700" :
                            e.status === "responded" ? "bg-green-50 text-green-700" :
                            "bg-gray-100 text-gray-700"
                          }`}>
                            {e.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {(!recentEnquiries || recentEnquiries.length === 0) && (
                      <tr><td colSpan={3} className="py-4 text-center text-muted-foreground">No enquiries yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-heading">Recent Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-2 font-medium text-muted-foreground">Name</th>
                      <th className="pb-2 font-medium text-muted-foreground">Email</th>
                      <th className="pb-2 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentStudents?.map((s) => (
                      <tr key={s.id} className="border-b last:border-0">
                        <td className="py-2.5 font-medium">{s.firstName} {s.lastName}</td>
                        <td className="py-2.5 text-muted-foreground">{s.email || "-"}</td>
                        <td className="py-2.5">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                            s.status === "active" ? "bg-green-50 text-green-700" :
                            s.status === "completed" ? "bg-blue-50 text-blue-700" :
                            "bg-gray-100 text-gray-700"
                          }`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {(!recentStudents || recentStudents.length === 0) && (
                      <tr><td colSpan={3} className="py-4 text-center text-muted-foreground">No students yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
