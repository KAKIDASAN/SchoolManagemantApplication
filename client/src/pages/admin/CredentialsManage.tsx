import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Edit, Trash2, KeyRound, RotateCcw, Eye, EyeOff } from "lucide-react";

export default function CredentialsManage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetId, setResetId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ username: "", password: "", displayName: "", role: "student" as "admin" | "teacher" | "student", referenceId: undefined as number | undefined });

  const utils = trpc.useUtils();
  const { data: credentials } = trpc.adminCredentials.list.useQuery();
  const { data: teachers } = trpc.adminTeachers.list.useQuery();
  const { data: students } = trpc.adminStudents.list.useQuery();

  const createMut = trpc.adminCredentials.create.useMutation({
    onSuccess: () => { utils.adminCredentials.list.invalidate(); setDialogOpen(false); resetForm(); toast.success("Credential created"); },
    onError: (err) => toast.error(err.message),
  });
  const updateMut = trpc.adminCredentials.update.useMutation({ onSuccess: () => { utils.adminCredentials.list.invalidate(); toast.success("Updated"); } });
  const resetPwMut = trpc.adminCredentials.resetPassword.useMutation({ onSuccess: () => { setResetDialogOpen(false); setNewPassword(""); toast.success("Password reset successfully"); } });
  const deleteMut = trpc.adminCredentials.delete.useMutation({ onSuccess: () => { utils.adminCredentials.list.invalidate(); toast.success("Credential deleted"); } });

  const resetForm = () => { setForm({ username: "", password: "", displayName: "", role: "student", referenceId: undefined }); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password.trim()) { toast.error("Username and password are required"); return; }
    createMut.mutate({ ...form, referenceId: form.referenceId || undefined });
  };

  const referenceOptions = form.role === "teacher" ? (teachers || []).map((t: any) => ({ id: t.id, name: `${t.firstName} ${t.lastName || ""}`.trim() })) :
    form.role === "student" ? (students || []).map((s: any) => ({ id: s.id, name: `${s.firstName} ${s.lastName || ""}`.trim() })) : [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">User Credentials</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage login accounts for all users</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Create Account</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Create Login Account</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Username *</Label><Input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} required /></div>
                <div>
                  <Label>Password *</Label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={6} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div><Label>Display Name</Label><Input value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))} /></div>
                <div>
                  <Label>Role *</Label>
                  <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as any, referenceId: undefined }))}>
                    <option value="admin">Admin</option>
                    <option value="teacher">Teacher / Staff</option>
                    <option value="student">Student</option>
                  </select>
                </div>
                {form.role !== "admin" && (
                  <div>
                    <Label>Link to {form.role === "teacher" ? "Staff" : "Student"} Record</Label>
                    <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.referenceId ?? ""} onChange={e => setForm(f => ({ ...f, referenceId: e.target.value ? Number(e.target.value) : undefined }))}>
                      <option value="">-- Select --</option>
                      {referenceOptions.map((o: any) => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={createMut.isPending}>Create Account</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-medium">Username</th>
                    <th className="text-left p-3 font-medium">Display Name</th>
                    <th className="text-left p-3 font-medium">Role</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Last Login</th>
                    <th className="text-right p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {credentials?.map((c: any) => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="p-3 font-medium font-mono">{c.username}</td>
                      <td className="p-3">{c.displayName || "-"}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          c.role === "admin" ? "bg-purple-50 text-purple-700" :
                          c.role === "teacher" ? "bg-blue-50 text-blue-700" :
                          "bg-green-50 text-green-700"
                        }`}>{c.role}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                          {c.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">{c.lastLoginAt ? new Date(c.lastLoginAt).toLocaleString() : "Never"}</td>
                      <td className="p-3 text-right space-x-1">
                        <Button variant="ghost" size="sm" onClick={() => updateMut.mutate({ id: c.id, isActive: c.isActive ? 0 : 1 })}>
                          {c.isActive ? "Disable" : "Enable"}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => { setResetId(c.id); setResetDialogOpen(true); }}>
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if (confirm("Delete this credential?")) deleteMut.mutate({ id: c.id }); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {(!credentials || credentials.length === 0) && (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">
                      <KeyRound className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      No credentials found
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Reset Password Dialog */}
        <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Reset Password</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); if (resetId && newPassword.length >= 6) resetPwMut.mutate({ id: resetId, newPassword }); else toast.error("Password must be at least 6 characters"); }} className="space-y-4">
              <div><Label>New Password</Label><Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={6} required /></div>
              <Button type="submit" className="w-full" disabled={resetPwMut.isPending}>Reset Password</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
