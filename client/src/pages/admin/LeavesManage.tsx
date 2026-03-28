import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, Check, X, Trash2, MessageSquare } from "lucide-react";

export default function LeavesManage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [notesDialog, setNotesDialog] = useState<{ open: boolean; id: number; action: "approve" | "reject" }>({ open: false, id: 0, action: "approve" });
  const [notes, setNotes] = useState("");

  const utils = trpc.useUtils();
  const { data: leaves } = trpc.adminLeaves.list.useQuery({ status: statusFilter !== "all" ? statusFilter : undefined });
  const approveMut = trpc.adminLeaves.approve.useMutation({ onSuccess: () => { utils.adminLeaves.list.invalidate(); setNotesDialog({ open: false, id: 0, action: "approve" }); setNotes(""); toast.success("Leave approved. Notification sent."); } });
  const rejectMut = trpc.adminLeaves.reject.useMutation({ onSuccess: () => { utils.adminLeaves.list.invalidate(); setNotesDialog({ open: false, id: 0, action: "reject" }); setNotes(""); toast.success("Leave rejected. Notification sent."); } });
  const deleteMut = trpc.adminLeaves.delete.useMutation({ onSuccess: () => { utils.adminLeaves.list.invalidate(); toast.success("Leave request deleted"); } });

  const handleAction = () => {
    if (notesDialog.action === "approve") approveMut.mutate({ id: notesDialog.id, notes });
    else rejectMut.mutate({ id: notesDialog.id, notes });
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
    cancelled: "bg-gray-100 text-gray-700",
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Leave Requests</h1>
          <p className="text-sm text-muted-foreground mt-1">Approve or reject leave requests from students and staff</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "approved", "rejected"].map(s => (
            <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)} className="capitalize">
              {s}
            </Button>
          ))}
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-medium">Applicant</th>
                    <th className="text-left p-3 font-medium">Type</th>
                    <th className="text-left p-3 font-medium">Leave Type</th>
                    <th className="text-left p-3 font-medium">From</th>
                    <th className="text-left p-3 font-medium">To</th>
                    <th className="text-left p-3 font-medium">Reason</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-right p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(leaves as any[])?.map((l: any) => (
                    <tr key={l.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="p-3 font-medium">{l.applicantName || `ID: ${l.applicantId}`}</td>
                      <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${l.applicantType === "teacher" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"}`}>{l.applicantType}</span></td>
                      <td className="p-3 capitalize">{l.leaveType || "-"}</td>
                      <td className="p-3 text-muted-foreground">{l.startDate ? new Date(l.startDate).toLocaleDateString() : "-"}</td>
                      <td className="p-3 text-muted-foreground">{l.endDate ? new Date(l.endDate).toLocaleDateString() : "-"}</td>
                      <td className="p-3 text-muted-foreground max-w-[200px] truncate">{l.reason || "-"}</td>
                      <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[l.status] || "bg-gray-100 text-gray-700"}`}>{l.status}</span></td>
                      <td className="p-3 text-right space-x-1">
                        {l.status === "pending" && (
                          <>
                            <Button variant="ghost" size="sm" className="text-green-600" onClick={() => setNotesDialog({ open: true, id: l.id, action: "approve" })}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setNotesDialog({ open: true, id: l.id, action: "reject" })}>
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if (confirm("Delete this leave request?")) deleteMut.mutate({ id: l.id }); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {(!leaves || (leaves as any[]).length === 0) && (
                    <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">
                      <CalendarCheck className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      No leave requests found
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={notesDialog.open} onOpenChange={(open) => { setNotesDialog(n => ({ ...n, open })); setNotes(""); }}>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>{notesDialog.action === "approve" ? "Approve" : "Reject"} Leave</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Notes (optional)</Label>
                <textarea className="w-full h-24 rounded-md border px-3 py-2 text-sm resize-none" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add a note for the applicant..." />
              </div>
              <Button className="w-full" variant={notesDialog.action === "approve" ? "default" : "destructive"} onClick={handleAction} disabled={approveMut.isPending || rejectMut.isPending}>
                {notesDialog.action === "approve" ? "Approve Leave" : "Reject Leave"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
