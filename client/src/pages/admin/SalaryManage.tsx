import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Loader2, Plus, Users, Calendar, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { toast } from "sonner";

export default function SalaryManage() {
  const { data: records, isLoading } = trpc.salaryManagement.list.useQuery();
  const { data: teachers } = trpc.salaryManagement.teachersList.useQuery();
  const { data: staffList } = trpc.salaryManagement.staffList.useQuery();
  const utils = trpc.useUtils();

  const [showForm, setShowForm] = useState(false);
  const [employeeType, setEmployeeType] = useState<"teacher" | "staff">("teacher");
  const [employeeId, setEmployeeId] = useState("");
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear().toString());
  const [month, setMonth] = useState((now.getMonth() + 1).toString());
  const [basicSalary, setBasicSalary] = useState("");
  const [hra, setHra] = useState("0");
  const [da, setDa] = useState("0");
  const [ta, setTa] = useState("0");
  const [pf, setPf] = useState("0");
  const [tax, setTax] = useState("0");
  const [otherDeductions, setOtherDeductions] = useState("0");
  const [otherAllowances, setOtherAllowances] = useState("0");
  const [status, setStatus] = useState<"draft" | "processed" | "paid">("draft");

  const netSalary = useMemo(() => {
    const gross = Number(basicSalary || 0) + Number(hra || 0) + Number(da || 0) + Number(ta || 0) + Number(otherAllowances || 0);
    const ded = Number(pf || 0) + Number(tax || 0) + Number(otherDeductions || 0);
    return (gross - ded).toString();
  }, [basicSalary, hra, da, ta, otherAllowances, pf, tax, otherDeductions]);

  const createSalary = trpc.salaryManagement.create.useMutation({
    onSuccess: () => {
      toast.success("Salary record created");
      utils.salaryManagement.list.invalidate();
      setShowForm(false);
      resetForm();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateSalary = trpc.salaryManagement.update.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      utils.salaryManagement.list.invalidate();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteSalary = trpc.salaryManagement.delete.useMutation({
    onSuccess: () => {
      toast.success("Record deleted");
      utils.salaryManagement.list.invalidate();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const resetForm = () => {
    setEmployeeId("");
    setBasicSalary("");
    setHra("0");
    setDa("0");
    setTa("0");
    setPf("0");
    setTax("0");
    setOtherDeductions("0");
    setOtherAllowances("0");
    setStatus("draft");
  };

  const [filterMonth, setFilterMonth] = useState("");
  const filteredRecords = useMemo(() => {
    if (!records) return [];
    if (!filterMonth) return records;
    const [fy, fm] = filterMonth.split("-");
    return records.filter((r: any) => r.year === Number(fy) && r.month === Number(fm));
  }, [records, filterMonth]);

  const totalPaid = useMemo(() => {
    return filteredRecords
      .filter((r: any) => r.status === "paid")
      .reduce((sum: number, r: any) => sum + Number(r.netSalary || 0), 0);
  }, [filteredRecords]);

  const totalPending = useMemo(() => {
    return filteredRecords
      .filter((r: any) => r.status !== "paid")
      .reduce((sum: number, r: any) => sum + Number(r.netSalary || 0), 0);
  }, [filteredRecords]);

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-green-600" />
              Salary Management
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Manage staff and teacher salary records</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Salary Record
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Records</p>
                <p className="text-xl font-bold">{filteredRecords.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Paid</p>
                <p className="text-xl font-bold text-green-600">₹{totalPaid.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pending</p>
                <p className="text-xl font-bold text-amber-600">₹{totalPending.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-3">
          <Input
            type="month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="w-48"
          />
          {filterMonth && (
            <Button variant="ghost" size="sm" onClick={() => setFilterMonth("")}>Clear</Button>
          )}
        </div>

        {/* Create Form */}
        {showForm && (
          <Card className="border-green-200 bg-green-50/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">New Salary Record</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Employee Type</label>
                  <Select value={employeeType} onValueChange={(v) => setEmployeeType(v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Employee</label>
                  <Select value={employeeId} onValueChange={setEmployeeId}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>
                      {employeeType === "teacher"
                        ? (teachers || []).map((t: any) => (
                            <SelectItem key={t.id} value={String(t.id)}>{t.firstName} {t.lastName}</SelectItem>
                          ))
                        : (staffList || []).map((s: any) => (
                            <SelectItem key={s.id} value={String(s.id)}>{s.firstName} {s.lastName}</SelectItem>
                          ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Year</label>
                  <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Month</label>
                  <Select value={month} onValueChange={setMonth}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {monthNames.map((m, i) => (
                        <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Basic Salary (₹)</label>
                  <Input value={basicSalary} onChange={(e) => setBasicSalary(e.target.value)} placeholder="25000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">HRA (₹)</label>
                  <Input value={hra} onChange={(e) => setHra(e.target.value)} placeholder="5000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">DA (₹)</label>
                  <Input value={da} onChange={(e) => setDa(e.target.value)} placeholder="3000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">TA (₹)</label>
                  <Input value={ta} onChange={(e) => setTa(e.target.value)} placeholder="2000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Other Allowances (₹)</label>
                  <Input value={otherAllowances} onChange={(e) => setOtherAllowances(e.target.value)} placeholder="0" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">PF (₹)</label>
                  <Input value={pf} onChange={(e) => setPf(e.target.value)} placeholder="2000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Tax (₹)</label>
                  <Input value={tax} onChange={(e) => setTax(e.target.value)} placeholder="1000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Other Deductions (₹)</label>
                  <Input value={otherDeductions} onChange={(e) => setOtherDeductions(e.target.value)} placeholder="0" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-semibold">
                  Net Salary: ₹{Number(netSalary).toLocaleString()}
                </div>
                <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="processed">Processed</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    createSalary.mutate({
                      employeeType,
                      employeeId: Number(employeeId),
                      year: Number(year),
                      month: Number(month),
                      basicSalary,
                      hra,
                      da,
                      ta,
                      otherAllowances,
                      pf,
                      tax,
                      otherDeductions,
                      netSalary,
                      status,
                    })
                  }
                  disabled={!employeeId || !basicSalary || createSalary.isPending}
                >
                  {createSalary.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Create Record
                </Button>
                <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Records Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !filteredRecords || filteredRecords.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <DollarSign className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No salary records</p>
              <p className="text-sm">Click "Add Salary Record" to create one</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium">Employee</th>
                      <th className="text-left p-3 font-medium">Type</th>
                      <th className="text-left p-3 font-medium">Period</th>
                      <th className="text-right p-3 font-medium">Basic</th>
                      <th className="text-right p-3 font-medium">Allowances</th>
                      <th className="text-right p-3 font-medium">Deductions</th>
                      <th className="text-right p-3 font-medium">Net Salary</th>
                      <th className="text-center p-3 font-medium">Status</th>
                      <th className="text-center p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((r: any) => {
                      const allowances = Number(r.hra || 0) + Number(r.da || 0) + Number(r.ta || 0) + Number(r.otherAllowances || 0);
                      const deductions = Number(r.pf || 0) + Number(r.tax || 0) + Number(r.otherDeductions || 0);
                      return (
                        <tr key={r.id} className="border-b hover:bg-muted/30">
                          <td className="p-3 font-medium">{r.employeeName || `ID: ${r.employeeId}`}</td>
                          <td className="p-3 capitalize">{r.employeeType}</td>
                          <td className="p-3">{monthNames[(r.month || 1) - 1]} {r.year}</td>
                          <td className="p-3 text-right">₹{Number(r.basicSalary).toLocaleString()}</td>
                          <td className="p-3 text-right text-green-600">₹{allowances.toLocaleString()}</td>
                          <td className="p-3 text-right text-red-600">₹{deductions.toLocaleString()}</td>
                          <td className="p-3 text-right font-semibold">₹{Number(r.netSalary).toLocaleString()}</td>
                          <td className="p-3 text-center">
                            <Badge className={
                              r.status === "paid" ? "bg-green-100 text-green-700 border-0" :
                              r.status === "processed" ? "bg-blue-100 text-blue-700 border-0" :
                              "bg-gray-100 text-gray-700 border-0"
                            }>
                              {r.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              {r.status !== "paid" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateSalary.mutate({ id: r.id, status: "paid", paymentDate: new Date().toISOString() })}
                                  disabled={updateSalary.isPending}
                                >
                                  Mark Paid
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => { if (confirm("Delete this record?")) deleteSalary.mutate({ id: r.id }); }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
