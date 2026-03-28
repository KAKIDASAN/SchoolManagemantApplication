import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Search, Edit, Trash2, UserCog } from "lucide-react";

export default function StaffManage() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", specialization: "", qualification: "", experience: "", department: "", staffType: "teaching" as "teaching" | "technical" | "management", status: "active" as "active" | "inactive" });

  const utils = trpc.useUtils();
  const { data: teachers, isLoading } = trpc.adminTeachers.list.useQuery({ search: search || undefined });
  const createMut = trpc.adminTeachers.create.useMutation({ onSuccess: () => { utils.adminTeachers.list.invalidate(); setDialogOpen(false); resetForm(); toast.success("Staff member added"); } });
  const updateMut = trpc.adminTeachers.update.useMutation({ onSuccess: () => { utils.adminTeachers.list.invalidate(); setDialogOpen(false); resetForm(); toast.success("Staff member updated"); } });
  const deleteMut = trpc.adminTeachers.delete.useMutation({ onSuccess: () => { utils.adminTeachers.list.invalidate(); toast.success("Staff member deleted"); } });

  const resetForm = () => { setForm({ firstName: "", lastName: "", email: "", phone: "", specialization: "", qualification: "", experience: "", department: "", staffType: "teaching", status: "active" }); setEditingId(null); };

  const handleEdit = (t: any) => {
    setEditingId(t.id);
    setForm({ firstName: t.firstName || "", lastName: t.lastName || "", email: t.email || "", phone: t.phone || "", specialization: t.specialization || "", qualification: t.qualification || "", experience: t.experience || "", department: t.department || "", staffType: t.staffType || "teaching", status: t.status || "active" });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) { toast.error("First name is required"); return; }
    if (editingId) { updateMut.mutate({ id: editingId, ...form }); }
    else { createMut.mutate(form); }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">Staff Management</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage teachers and staff members</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Staff</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editingId ? "Edit Staff" : "Add Staff"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>First Name *</Label><Input value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required /></div>
                  <div><Label>Last Name</Label><Input value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
                  <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
                </div>
                <div><Label>Specialization</Label><Input value={form.specialization} onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Qualification</Label><Input value={form.qualification} onChange={e => setForm(f => ({ ...f, qualification: e.target.value }))} /></div>
                  <div><Label>Experience</Label><Input value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Department</Label><Input value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} /></div>
                  <div>
                    <Label>Staff Type</Label>
                    <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.staffType} onChange={e => setForm(f => ({ ...f, staffType: e.target.value as any }))}>
                      <option value="teaching">Teaching</option>
                      <option value="technical">Technical</option>
                      <option value="management">Management</option>
                    </select>
                  </div>
                </div>
                <div>
                  <Label>Status</Label>
                  <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                  {editingId ? "Update Staff" : "Add Staff"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search staff..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-medium">Name</th>
                    <th className="text-left p-3 font-medium">Email</th>
                    <th className="text-left p-3 font-medium">Phone</th>
                    <th className="text-left p-3 font-medium">Type</th>
                    <th className="text-left p-3 font-medium">Specialization</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-right p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers?.map((t: any) => (
                    <tr key={t.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="p-3 font-medium">{t.firstName} {t.lastName}</td>
                      <td className="p-3 text-muted-foreground">{t.email || "-"}</td>
                      <td className="p-3 text-muted-foreground">{t.phone || "-"}</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">{t.staffType || "teaching"}</span></td>
                      <td className="p-3 text-muted-foreground">{t.specialization || "-"}</td>
                      <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-700"}`}>{t.status}</span></td>
                      <td className="p-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(t)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if (confirm("Delete this staff member?")) deleteMut.mutate({ id: t.id }); }}><Trash2 className="h-4 w-4" /></Button>
                      </td>
                    </tr>
                  ))}
                  {(!teachers || teachers.length === 0) && (
                    <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">
                      <UserCog className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      No staff members found
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
