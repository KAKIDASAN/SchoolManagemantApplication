import { trpc } from "@/lib/trpc";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Info, AlertTriangle, CheckCircle } from "lucide-react";

export default function StudentNotifications() {
  const { data: notifications } = trpc.studentDashboard.notifications.useQuery();
  const notifList = (notifications || []) as any[];

  const getIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "warning": return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case "info": return <Info className="h-5 w-5 text-blue-600" />;
      default: return <Bell className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>

        {notifList.length > 0 ? (
          <div className="space-y-3">
            {notifList.map((n: any) => (
              <Card key={n.id} className={!n.isRead ? "border-blue-200 bg-blue-50/50" : ""}>
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="mt-0.5">{getIcon(n.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm">{n.title}</h4>
                      {!n.isRead && <Badge variant="default" className="text-xs">New</Badge>}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(n.createdAt).toLocaleDateString("en-IN", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <Bell className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-500">No Notifications</h3>
              <p className="text-gray-400 mt-2">You're all caught up!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
}
