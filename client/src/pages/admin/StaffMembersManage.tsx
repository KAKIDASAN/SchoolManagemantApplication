import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UsersRound, Loader2, Plus, Trash2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { toast } from "sonner";

export default function StaffMembersManage() {
  const { data: staffMembers, isLoading } = trpc.adminStaffMembers.list.useQuery();
  const utils = trpc.useUtils();

  const [showForm, setShowForm] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const [staffType, setStaffType] = useState<"technical" | "management" | "administrative" | "support">("administrative");

  const createStaff = trpc.adminStaffMembers.create.useMutation({
    onSuccess: () => {
      toast.success("Staff member added");
      utils.adminStaffMembers.list.invalidate();
      setShowForm(false);
      resetForm();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteStaff = trpc.adminStaffMembers.delete.useMutation({
    onSuccess: () => {
      toast.success("Staff member removed");
      utils.adminStaffMembers.list.invalidate();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const resetForm = () => {
    setFirstName(""); setLastName(""); setEmail(""); setPhone("");
    setDepartment(""); setDesignation(""); setStaffType("administrative");
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <UsersRound className="h-6 w-6 text-indigo-600" />
              Staff Members
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Manage non-teaching staff members</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Staff Member
          </Button>
        </div>

        {/* Create Form */}
        {showForm && (
          <Card className="border-indigo-200 bg-indigo-50/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">New Staff Member</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">First Name *</label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Last Name *</label>
                  <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Staff Type</label>
                  <Select value={staffType} onValueChange={(v) => setStaffType(v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="management">Management</SelectItem>
                      <SelectItem value="administrative">Administrative</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Email</label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" type="email" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Phone</label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Department</label>
                  <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Administration" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Designation</label>
                  <Input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="Office Manager" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    createStaff.mutate({
                      firstName,
                      lastName,
                      email: email || undefined,
                      phone: phone || undefined,
                      department: department || undefined,
                      designation: designation || undefined,
                      staffType,
                    })
                  }
                  disabled={!firstName || !lastName || createStaff.isPending}
                >
                  {createStaff.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Add Staff Member
                </Button>
                <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Staff List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !staffMembers || staffMembers.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <UsersRound className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No staff members</p>
              <p className="text-sm">Click "Add Staff Member" to create one</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium">Name</th>
                      <th className="text-left p-3 font-medium">Type</th>
                      <th className="text-left p-3 font-medium">Department</th>
                      <th className="text-left p-3 font-medium">Designation</th>
                      <th className="text-left p-3 font-medium">Email</th>
                      <th className="text-left p-3 font-medium">Phone</th>
                      <th className="text-center p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffMembers.map((s: any) => (
                      <tr key={s.id} className="border-b hover:bg-muted/30">
                        <td className="p-3 font-medium">{s.firstName} {s.lastName}</td>
                        <td className="p-3">
                          <Badge variant="outline" className="capitalize">{s.staffType}</Badge>
                        </td>
                        <td className="p-3">{s.department || "-"}</td>
                        <td className="p-3">{s.designation || "-"}</td>
                        <td className="p-3">{s.email || "-"}</td>
                        <td className="p-3">{s.phone || "-"}</td>
                        <td className="p-3 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => { if (confirm("Delete this staff member?")) deleteStaff.mutate({ id: s.id }); }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
