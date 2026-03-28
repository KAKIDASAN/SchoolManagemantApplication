import TeacherLayout from "@/components/TeacherLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Megaphone, Loader2, AlertTriangle, Calendar, Info, PartyPopper } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function TeacherAnnouncementsNew() {
  const { data: announcements, isLoading } = trpc.teacherDashboard.announcements.useQuery();

  const categoryIcon = (cat: string) => {
    switch (cat) {
      case "emergency": return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case "event": return <PartyPopper className="h-5 w-5 text-purple-600" />;
      default: return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  const categoryColor = (cat: string) => {
    switch (cat) {
      case "emergency": return "bg-red-100 text-red-700";
      case "event": return "bg-purple-100 text-purple-700";
      default: return "bg-blue-100 text-blue-700";
    }
  };

  const priorityColor = (p: string) => {
    switch (p) {
      case "high": return "bg-red-100 text-red-700";
      case "medium": return "bg-amber-100 text-amber-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-red-600" />
            Announcements
          </h1>
          <p className="text-muted-foreground text-sm mt-1">View announcements from admin</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !announcements || announcements.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Megaphone className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No announcements</p>
              <p className="text-sm">Announcements from admin will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {announcements.map((a: any) => (
              <Card key={a.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      {categoryIcon(a.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold">{a.title}</h3>
                        <Badge className={`${categoryColor(a.category)} border-0 text-xs`}>
                          {a.category}
                        </Badge>
                        <Badge className={`${priorityColor(a.priority)} border-0 text-xs`}>
                          {a.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{a.content}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(a.createdAt).toLocaleDateString()}
                        {a.audience && <span>| For: {a.audience}</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}
