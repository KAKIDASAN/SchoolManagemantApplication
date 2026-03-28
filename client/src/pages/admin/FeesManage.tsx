import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Loader2, Plus, Users, IndianRupee, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { toast } from "sonner";

export default function FeesManage() {
  const { data: fees, isLoading } = trpc.feeManagement.list.useQuery();
  const { data: summary } = trpc.feeManagement.summary.useQuery();
  const utils = trpc.useUtils();

  const [showForm, setShowForm] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [totalFee, setTotalFee] = useState("");
  const [discount, setDiscount] = useState("0");
  const [paidAmount, setPaidAmount] = useState("0");
  const [dueDate, setDueDate] = useState("");

  const pendingAmount = useMemo(() => {
    return String(Number(totalFee || 0) - Number(discount || 0) - Number(paidAmount || 0));
  }, [totalFee, discount, paidAmount]);

  const [showPayment, setShowPayment] = useState<number | null>(null);
  const [payStudentId, setPayStudentId] = useState<number>(0);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "bank_transfer" | "upi" | "card" | "cheque" | "other">("cash");

  const createFee = trpc.feeManagement.create.useMutation({
    onSuccess: () => {
      toast.success("Fee record created");
      utils.feeManagement.list.invalidate();
      utils.feeManagement.summary.invalidate();
      setShowForm(false);
      setStudentId(""); setCourseId(""); setTotalFee(""); setDiscount("0"); setPaidAmount("0"); setDueDate("");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const recordPayment = trpc.feeManagement.recordPayment.useMutation({
    onSuccess: () => {
      toast.success("Payment recorded");
      utils.feeManagement.list.invalidate();
      utils.feeManagement.summary.invalidate();
      setShowPayment(null);
      setPaymentAmount("");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteFee = trpc.feeManagement.delete.useMutation({
    onSuccess: () => {
      toast.success("Record deleted");
      utils.feeManagement.list.invalidate();
      utils.feeManagement.summary.invalidate();
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-purple-600" />
              Fee Management
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Manage student fee records and payments</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Fee Record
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
                <p className="text-xl font-bold">{(fees || []).length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <IndianRupee className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Collected</p>
                <p className="text-xl font-bold text-green-600">₹{Number(summary?.totalPaid || 0).toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <IndianRupee className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pending</p>
                <p className="text-xl font-bold text-red-600">₹{Number(summary?.totalPending || 0).toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Form */}
        {showForm && (
          <Card className="border-purple-200 bg-purple-50/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">New Fee Record</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Student ID</label>
                  <Input value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="e.g., 1" type="number" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Course ID</label>
                  <Input value={courseId} onChange={(e) => setCourseId(e.target.value)} placeholder="e.g., 1" type="number" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Due Date</label>
                  <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Total Fee (₹)</label>
                  <Input value={totalFee} onChange={(e) => setTotalFee(e.target.value)} placeholder="50000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Discount (₹)</label>
                  <Input value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Initial Paid (₹)</label>
                  <Input value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} placeholder="0" />
                </div>
              </div>
              <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-semibold inline-block">
                Pending Amount: ₹{Number(pendingAmount).toLocaleString()}
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    createFee.mutate({
                      studentId: Number(studentId),
                      courseId: Number(courseId),
                      totalFee,
                      discount,
                      paidAmount,
                      pendingAmount,
                      dueDate: dueDate || undefined,
                    })
                  }
                  disabled={!studentId || !courseId || !totalFee || createFee.isPending}
                >
                  {createFee.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Create Record
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Records Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !fees || fees.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <CreditCard className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No fee records</p>
              <p className="text-sm">Click "Add Fee Record" to create one</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium">Student</th>
                      <th className="text-left p-3 font-medium">Course</th>
                      <th className="text-right p-3 font-medium">Total Fee</th>
                      <th className="text-right p-3 font-medium">Discount</th>
                      <th className="text-right p-3 font-medium">Paid</th>
                      <th className="text-right p-3 font-medium">Pending</th>
                      <th className="text-center p-3 font-medium">Status</th>
                      <th className="text-left p-3 font-medium">Due Date</th>
                      <th className="text-center p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fees.map((f: any) => (
                      <tr key={f.id} className="border-b hover:bg-muted/30">
                        <td className="p-3">{f.studentName || `Student #${f.studentId}`}</td>
                        <td className="p-3">{f.courseName || `Course #${f.courseId}`}</td>
                        <td className="p-3 text-right">₹{Number(f.totalFee).toLocaleString()}</td>
                        <td className="p-3 text-right text-blue-600">₹{Number(f.discount || 0).toLocaleString()}</td>
                        <td className="p-3 text-right text-green-600">₹{Number(f.paidAmount).toLocaleString()}</td>
                        <td className="p-3 text-right text-red-600 font-semibold">₹{Number(f.pendingAmount).toLocaleString()}</td>
                        <td className="p-3 text-center">
                          <Badge className={
                            f.status === "paid" ? "bg-green-100 text-green-700 border-0" :
                            f.status === "partial" ? "bg-amber-100 text-amber-700 border-0" :
                            f.status === "overdue" ? "bg-red-100 text-red-700 border-0" :
                            "bg-gray-100 text-gray-700 border-0"
                          }>
                            {f.status}
                          </Badge>
                        </td>
                        <td className="p-3">{f.dueDate ? new Date(f.dueDate).toLocaleDateString() : "-"}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {f.status !== "paid" && (
                              showPayment === f.id ? (
                                <div className="flex items-center gap-2">
                                  <Input
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                    placeholder="Amount"
                                    className="w-24 h-8"
                                  />
                                  <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)}>
                                    <SelectTrigger className="w-24 h-8">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="cash">Cash</SelectItem>
                                      <SelectItem value="upi">UPI</SelectItem>
                                      <SelectItem value="bank_transfer">Bank</SelectItem>
                                      <SelectItem value="card">Card</SelectItem>
                                      <SelectItem value="cheque">Cheque</SelectItem>
                                      <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Button
                                    size="sm"
                                    onClick={() => recordPayment.mutate({
                                      studentFeeId: f.id,
                                      studentId: f.studentId,
                                      amount: paymentAmount,
                                      paymentMethod,
                                    })}
                                    disabled={!paymentAmount || recordPayment.isPending}
                                  >
                                    {recordPayment.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Pay"}
                                  </Button>
                                  <Button size="sm" variant="ghost" onClick={() => setShowPayment(null)}>X</Button>
                                </div>
                              ) : (
                                <Button variant="outline" size="sm" onClick={() => { setShowPayment(f.id); setPayStudentId(f.studentId); }}>
                                  Record Payment
                                </Button>
                              )
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => { if (confirm("Delete this fee record?")) deleteFee.mutate({ id: f.id }); }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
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
