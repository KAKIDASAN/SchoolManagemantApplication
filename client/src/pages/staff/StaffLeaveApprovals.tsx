import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClipboardList, Loader2, Check, X, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function StaffLeaveApprovals() {
  const { data: pendingLeaves, isLoading } = trpc.staffDashboard.allLeaves.useQuery();
  const utils = trpc.useUtils();

  const reviewLeave = trpc.staffDashboard.approveLeave.useMutation({
    onSuccess: () => {
      toast.success("Leave reviewed successfully");
      utils.staffDashboard.allLeaves.invalidate();
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-indigo-600" />
            Leave Approvals
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Review and approve/reject leave requests from students</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !pendingLeaves || pendingLeaves.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No pending leave requests</p>
              <p className="text-sm">All leave requests have been reviewed</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {pendingLeaves.map((leave: any) => (
              <Card key={leave.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                        <Calendar className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium">{leave.applicantName || `${leave.applicantType} #${leave.applicantId}`}</p>
                        <p className="text-sm text-muted-foreground capitalize">{leave.leaveType} Leave</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-sm mt-1">{leave.reason}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        size="sm"
                        className="gap-1.5 bg-green-600 hover:bg-green-700"
                        onClick={() => reviewLeave.mutate({ id: leave.id, status: "approved" })}
                        disabled={reviewLeave.isPending}
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="gap-1.5"
                        onClick={() => reviewLeave.mutate({ id: leave.id, status: "rejected" })}
                        disabled={reviewLeave.isPending}
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StaffLayout>
  );
}
