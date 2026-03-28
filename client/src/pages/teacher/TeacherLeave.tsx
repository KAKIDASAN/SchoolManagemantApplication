import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, CalendarOff, Trash2, Check, X, Clock } from "lucide-react";

export default function TeacherLeave() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ leaveType: "personal" as "sick" | "personal" | "emergency" | "vacation" | "other", startDate: "", endDate: "", reason: "" });

  const utils = trpc.useUtils();
  const { data: leaves } = trpc.teacherDashboard.myLeaves.useQuery();
  const applyMut = trpc.teacherDashboard.applyLeave.useMutation({
    onSuccess: () => { utils.teacherDashboard.myLeaves.invalidate(); setDialogOpen(false); resetForm(); toast.success("Leave application submitted"); },
    onError: (err: any) => toast.error(err.message),
  });
  const deleteMut = trpc.teacherDashboard.deleteLeave.useMutation({
    onSuccess: () => { utils.teacherDashboard.myLeaves.invalidate(); toast.success("Leave request cancelled"); },
  });

  const resetForm = () => setForm({ leaveType: "personal", startDate: "", endDate: "", reason: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate) { toast.error("Start and end dates are required"); return; }
    applyMut.mutate(form);
  };

  const statusIcons: Record<string, React.ReactNode> = {
    pending: <Clock className="h-4 w-4 text-yellow-500" />,
    approved: <Check className="h-4 w-4 text-green-500" />,
    rejected: <X className="h-4 w-4 text-red-500" />,
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    cancelled: "bg-gray-50 text-gray-700 border-gray-200",
  };

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Leave Management</h1>
            <p className="text-sm text-gray-500 mt-1">Apply for leave and track your requests</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" /> Apply Leave</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Apply for Leave</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Leave Type</Label>
                  <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.leaveType} onChange={e => setForm(f => ({ ...f, leaveType: e.target.value as any }))}>
                    <option value="personal">Personal</option>
                    <option value="sick">Sick</option>
                    <option value="emergency">Emergency</option>
                    <option value="vacation">Vacation</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Start Date *</Label><Input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} required /></div>
                  <div><Label>End Date *</Label><Input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} required /></div>
                </div>
                <div><Label>Reason</Label><textarea className="w-full h-24 rounded-md border px-3 py-2 text-sm resize-none" value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="Reason for leave..." /></div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={applyMut.isPending}>
                  Submit Application
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card><CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-gray-800">{leaves?.length || 0}</p>
            <p className="text-xs text-gray-500">Total</p>
          </CardContent></Card>
          <Card><CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-yellow-600">{leaves?.filter((l: any) => l.status === "pending").length || 0}</p>
            <p className="text-xs text-gray-500">Pending</p>
          </CardContent></Card>
          <Card><CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-green-600">{leaves?.filter((l: any) => l.status === "approved").length || 0}</p>
            <p className="text-xs text-gray-500">Approved</p>
          </CardContent></Card>
          <Card><CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-red-600">{leaves?.filter((l: any) => l.status === "rejected").length || 0}</p>
            <p className="text-xs text-gray-500">Rejected</p>
          </CardContent></Card>
        </div>

        <div className="space-y-3">
          {leaves?.map((l: any) => (
            <Card key={l.id} className={`border ${statusColors[l.status] || ""}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {statusIcons[l.status]}
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[l.status]}`}>{l.status}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">{l.leaveType}</span>
                    </div>
                    <p className="font-medium text-gray-800">
                      {new Date(l.startDate).toLocaleDateString()} — {new Date(l.endDate).toLocaleDateString()}
                    </p>
                    {l.reason && <p className="text-sm text-gray-500 mt-1">{l.reason}</p>}
                    {l.approverNotes && <p className="text-sm text-emerald-600 mt-1 italic">Admin note: {l.approverNotes}</p>}
                    <p className="text-xs text-gray-400 mt-2">Applied: {new Date(l.createdAt).toLocaleString()}</p>
                  </div>
                  {l.status === "pending" && (
                    <Button variant="ghost" size="sm" className="text-red-500 shrink-0" onClick={() => { if (confirm("Cancel this leave request?")) deleteMut.mutate({ id: l.id }); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {(!leaves || leaves.length === 0) && (
            <Card><CardContent className="p-8 text-center text-gray-400">
              <CalendarOff className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No leave requests</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
}
