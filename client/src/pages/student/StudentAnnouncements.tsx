import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Megaphone, AlertTriangle, Calendar, MessageCircle } from "lucide-react";

export default function StudentAnnouncements() {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { data: announcements } = trpc.studentDashboard.announcements.useQuery();

  const filtered = announcements?.filter((a: any) => categoryFilter === "all" || a.category === categoryFilter);

  const categoryIcons: Record<string, React.ReactNode> = {
    emergency: <AlertTriangle className="h-4 w-4 text-red-500" />,
    event: <Calendar className="h-4 w-4 text-blue-500" />,
    general: <MessageCircle className="h-4 w-4 text-gray-500" />,
  };

  const categoryColors: Record<string, string> = {
    emergency: "bg-red-50 text-red-700 border-red-200",
    event: "bg-blue-50 text-blue-700 border-blue-200",
    general: "bg-gray-50 text-gray-700 border-gray-200",
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Announcements</h1>
          <p className="text-sm text-gray-500 mt-1">Stay updated with the latest announcements</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {["all", "emergency", "event", "general"].map(c => (
            <Button key={c} variant={categoryFilter === c ? "default" : "outline"} size="sm" onClick={() => setCategoryFilter(c)} className="capitalize">
              {c === "all" ? "All" : c}
            </Button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered?.map((a: any) => (
            <Card key={a.id} className={`border ${categoryColors[a.category] || ""}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  {categoryIcons[a.category]}
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColors[a.category]}`}>{a.category}</span>
                  {a.priority === "high" && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">Urgent</span>}
                </div>
                <h3 className="font-semibold text-gray-800">{a.title}</h3>
                {a.content && <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">{a.content}</p>}
                <p className="text-xs text-gray-400 mt-3">{new Date(a.createdAt).toLocaleString()}</p>
              </CardContent>
            </Card>
          ))}
          {(!filtered || filtered.length === 0) && (
            <Card><CardContent className="p-8 text-center text-gray-400">
              <Megaphone className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No announcements</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
