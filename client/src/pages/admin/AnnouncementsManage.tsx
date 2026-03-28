import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Megaphone, AlertTriangle, Calendar, MessageCircle } from "lucide-react";

export default function AnnouncementsManage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [form, setForm] = useState({
    title: "", content: "",
    category: "general" as "emergency" | "event" | "general",
    priority: "medium" as "high" | "medium" | "low",
    targetAudience: "all" as "all" | "students" | "staff" | "admin",
  });

  const utils = trpc.useUtils();
  const { data: announcements } = trpc.adminAnnouncements.list.useQuery({ category: categoryFilter !== "all" ? categoryFilter : undefined });
  const createMut = trpc.adminAnnouncements.create.useMutation({ onSuccess: () => { utils.adminAnnouncements.list.invalidate(); setDialogOpen(false); resetForm(); toast.success("Announcement published & notifications sent"); } });
  const updateMut = trpc.adminAnnouncements.update.useMutation({ onSuccess: () => { utils.adminAnnouncements.list.invalidate(); setDialogOpen(false); resetForm(); toast.success("Announcement updated"); } });
  const deleteMut = trpc.adminAnnouncements.delete.useMutation({ onSuccess: () => { utils.adminAnnouncements.list.invalidate(); toast.success("Announcement deleted"); } });

  const resetForm = () => { setForm({ title: "", content: "", category: "general", priority: "medium", targetAudience: "all" }); setEditingId(null); };

  const handleEdit = (a: any) => {
    setEditingId(a.id);
    setForm({ title: a.title || "", content: a.content || "", category: a.category || "general", priority: a.priority || "medium", targetAudience: a.targetAudience || "all" });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    if (editingId) updateMut.mutate({ id: editingId, ...form });
    else createMut.mutate(form);
  };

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
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">Announcements</h1>
            <p className="text-sm text-muted-foreground mt-1">Send emergency alerts, event notices, and general announcements</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> New Announcement</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>{editingId ? "Edit Announcement" : "New Announcement"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required /></div>
                <div><Label>Content</Label><textarea className="w-full h-32 rounded-md border px-3 py-2 text-sm resize-none" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Announcement details..." /></div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Category</Label>
                    <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as any }))}>
                      <option value="general">General</option>
                      <option value="emergency">Emergency</option>
                      <option value="event">Event / Function</option>
                    </select>
                  </div>
                  <div>
                    <Label>Priority</Label>
                    <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as any }))}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <Label>Audience</Label>
                    <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.targetAudience} onChange={e => setForm(f => ({ ...f, targetAudience: e.target.value as any }))}>
                      <option value="all">Everyone</option>
                      <option value="students">Students Only</option>
                      <option value="staff">Staff Only</option>
                    </select>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                  {editingId ? "Update Announcement" : "Publish Announcement"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-2 flex-wrap">
          {["all", "emergency", "event", "general"].map(c => (
            <Button key={c} variant={categoryFilter === c ? "default" : "outline"} size="sm" onClick={() => setCategoryFilter(c)} className="capitalize">
              {c === "all" ? "All" : c}
            </Button>
          ))}
        </div>

        <div className="space-y-4">
          {announcements?.map((a: any) => (
            <Card key={a.id} className={`border ${categoryColors[a.category] || ""}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {categoryIcons[a.category]}
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColors[a.category]}`}>{a.category}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${a.priority === "high" ? "bg-red-100 text-red-700" : a.priority === "medium" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>{a.priority}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">{a.targetAudience}</span>
                    </div>
                    <h3 className="font-semibold text-foreground">{a.title}</h3>
                    {a.content && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.content}</p>}
                    <p className="text-xs text-muted-foreground mt-2">{new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(a)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if (confirm("Delete this announcement?")) deleteMut.mutate({ id: a.id }); }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!announcements || announcements.length === 0) && (
            <Card><CardContent className="p-8 text-center text-muted-foreground">
              <Megaphone className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
              No announcements found
            </CardContent></Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
