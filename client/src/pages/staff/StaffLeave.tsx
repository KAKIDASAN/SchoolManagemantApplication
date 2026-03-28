import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Loader2, Plus, Calendar, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { toast } from "sonner";

export default function StaffLeave() {
  const { data: leaves, isLoading } = trpc.staffDashboard.myLeaves.useQuery();
  const utils = trpc.useUtils();

  const [showForm, setShowForm] = useState(false);
  const [leaveType, setLeaveType] = useState<"sick" | "personal" | "emergency" | "vacation" | "other">("personal");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const applyLeave = trpc.staffDashboard.applyLeave.useMutation({
    onSuccess: () => {
      toast.success("Leave applied successfully");
      utils.staffDashboard.myLeaves.invalidate();
      setShowForm(false);
      setLeaveType("personal");
      setStartDate("");
      setEndDate("");
      setReason("");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const statusColor = (status: string) => {
    switch (status) {
      case "approved": return "bg-green-100 text-green-700";
      case "rejected": return "bg-red-100 text-red-700";
      default: return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-orange-600" />
              Leave Management
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Apply for leave and view leave status</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Apply Leave
          </Button>
        </div>

        {/* Apply Leave Form */}
        {showForm && (
          <Card className="border-blue-200 bg-blue-50/30">
            <CardHeader>
              <CardTitle className="text-base">Apply for Leave</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Leave Type</label>
                  <Select value={leaveType} onValueChange={(v) => setLeaveType(v as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="personal">Personal Leave</SelectItem>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="vacation">Vacation Leave</SelectItem>
                      <SelectItem value="emergency">Emergency Leave</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Start Date</label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">End Date</label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Reason</label>
                <Textarea
                  placeholder="Describe the reason for your leave..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => applyLeave.mutate({ leaveType, startDate, endDate, reason })}
                  disabled={!startDate || !endDate || !reason || applyLeave.isPending}
                >
                  {applyLeave.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Submit Application
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leave Records */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !leaves || leaves.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No leave records</p>
              <p className="text-sm">Your leave applications will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {leaves.map((leave: any) => (
              <Card key={leave.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                        <Calendar className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium capitalize">{leave.leaveType} Leave</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">{leave.reason}</p>
                      </div>
                    </div>
                    <Badge className={`${statusColor(leave.status)} border-0 shrink-0`}>
                      {leave.status}
                    </Badge>
                  </div>
                  {leave.reviewedBy && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Reviewed by: {leave.reviewedBy} {leave.reviewRemarks ? `- "${leave.reviewRemarks}"` : ""}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StaffLayout>
  );
}
