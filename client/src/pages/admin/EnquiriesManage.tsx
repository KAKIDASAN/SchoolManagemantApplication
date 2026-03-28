import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Trash2, Search, MessageSquare, Eye } from "lucide-react";
import { toast } from "sonner";

export default function AdminEnquiries() {
  const utils = trpc.useUtils();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const { data: enquiries, isLoading } = trpc.adminEnquiries.list.useQuery(
    statusFilter ? { status: statusFilter } : undefined
  );
  const updateMutation = trpc.adminEnquiries.update.useMutation({
    onSuccess: () => { utils.adminEnquiries.list.invalidate(); toast.success("Enquiry updated"); setDetailOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.adminEnquiries.delete.useMutation({
    onSuccess: () => { utils.adminEnquiries.list.invalidate(); toast.success("Enquiry deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const filteredEnquiries = enquiries?.filter((e) =>
    !searchTerm || e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openDetail = (e: any) => {
    setSelectedEnquiry(e);
    setAdminNotes(e.adminNotes || "");
    setNewStatus(e.status);
    setDetailOpen(true);
  };

  const handleUpdate = () => {
    if (!selectedEnquiry) return;
    updateMutation.mutate({
      id: selectedEnquiry.id,
      status: newStatus as "new" | "responded" | "closed",
      adminNotes: adminNotes || undefined,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this enquiry?")) deleteMutation.mutate({ id });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Enquiries</h1>
          <p className="text-sm text-muted-foreground mt-1">View and manage contact form enquiries</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border rounded-lg bg-white">
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="responded">Responded</option>
            <option value="closed">Closed</option>
          </select>
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search enquiries..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Phone</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Source</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b">
                        {Array.from({ length: 7 }).map((_, j) => (
                          <td key={j} className="p-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>
                        ))}
                      </tr>
                    ))
                  ) : filteredEnquiries?.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" /> No enquiries found
                      </td>
                    </tr>
                  ) : (
                    filteredEnquiries?.map((e) => (
                      <tr key={e.id} className="border-b hover:bg-muted/30">
                        <td className="p-3 font-medium">{e.name}</td>
                        <td className="p-3 text-muted-foreground">{e.email || "-"}</td>
                        <td className="p-3 text-muted-foreground">{e.phone || "-"}</td>
                        <td className="p-3">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{e.source || "website"}</span>
                        </td>
                        <td className="p-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            e.status === "new" ? "bg-blue-50 text-blue-700" :
                            e.status === "responded" ? "bg-green-50 text-green-700" :
                            "bg-gray-100 text-gray-600"
                          }`}>{e.status}</span>
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">
                          {e.createdAt ? new Date(e.createdAt).toLocaleDateString() : "-"}
                        </td>
                        <td className="p-3 text-right">
                          <Button variant="ghost" size="sm" onClick={() => openDetail(e)}><Eye className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(e.id)} className="text-destructive hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detail/Update Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">Enquiry Details</DialogTitle>
          </DialogHeader>
          {selectedEnquiry && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{selectedEnquiry.name}</span></div>
                <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{selectedEnquiry.email || "-"}</span></div>
                <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{selectedEnquiry.phone || "-"}</span></div>
                <div><span className="text-muted-foreground">Source:</span> <span className="font-medium">{selectedEnquiry.source || "website"}</span></div>
              </div>
              {selectedEnquiry.message && (
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Message</label>
                  <p className="text-sm bg-muted/50 rounded-lg p-3">{selectedEnquiry.message}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded-lg">
                  <option value="new">New</option>
                  <option value="responded">Responded</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Admin Notes</label>
                <textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} rows={3}
                  placeholder="Add notes about this enquiry..."
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDetailOpen(false)}>Cancel</Button>
                <Button onClick={handleUpdate} disabled={updateMutation.isPending}>Update Enquiry</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
