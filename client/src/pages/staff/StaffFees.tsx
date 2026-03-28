import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CreditCard, Search, Loader2, DollarSign, TrendingUp, TrendingDown, IndianRupee } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function StaffFees() {
  const { data: fees, isLoading } = trpc.staffDashboard.myFees.useQuery();
  const { data: summary } = trpc.staffDashboard.feeSummary.useQuery();
  const [search, setSearch] = useState("");

  const filtered = fees?.filter((f: any) =>
    `${f.studentName} ${f.courseName}`.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const statusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-700";
      case "partial": return "bg-amber-100 text-amber-700";
      case "overdue": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-green-600" />
            Fee Details
          </h1>
          <p className="text-muted-foreground text-sm mt-1">View total, pending, and paid fees per student</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700">Total Fees</p>
                  <p className="text-xl font-bold text-green-800">₹{Number(summary?.totalFees || 0).toLocaleString()}</p>
                </div>
                <IndianRupee className="h-7 w-7 text-green-600 opacity-70" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700">Total Paid</p>
                  <p className="text-xl font-bold text-blue-800">₹{Number(summary?.totalPaid || 0).toLocaleString()}</p>
                </div>
                <TrendingUp className="h-7 w-7 text-blue-600 opacity-70" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-700">Pending</p>
                  <p className="text-xl font-bold text-amber-800">₹{Number(summary?.totalPending || 0).toLocaleString()}</p>
                </div>
                <TrendingDown className="h-7 w-7 text-amber-600 opacity-70" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-700">Discount Given</p>
                  <p className="text-xl font-bold text-purple-800">₹{Number(summary?.totalDiscount || 0).toLocaleString()}</p>
                </div>
                <DollarSign className="h-7 w-7 text-purple-600 opacity-70" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by student or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Fees Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <CreditCard className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No fee records found</p>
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
                      <th className="text-right p-3 font-medium">Paid</th>
                      <th className="text-right p-3 font-medium">Pending</th>
                      <th className="text-right p-3 font-medium">Discount</th>
                      <th className="text-center p-3 font-medium">Status</th>
                      <th className="text-left p-3 font-medium">Due Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((fee: any) => (
                      <tr key={fee.id} className="border-b last:border-b-0 hover:bg-muted/30">
                        <td className="p-3 font-medium">{fee.studentName}</td>
                        <td className="p-3 text-muted-foreground">{fee.courseName}</td>
                        <td className="p-3 text-right">₹{Number(fee.totalFee).toLocaleString()}</td>
                        <td className="p-3 text-right text-green-600">₹{Number(fee.paidAmount).toLocaleString()}</td>
                        <td className="p-3 text-right text-amber-600">₹{Number(fee.pendingAmount).toLocaleString()}</td>
                        <td className="p-3 text-right text-purple-600">₹{Number(fee.discount || 0).toLocaleString()}</td>
                        <td className="p-3 text-center">
                          <Badge className={`${statusColor(fee.status)} border-0 text-xs`}>
                            {fee.status}
                          </Badge>
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {fee.dueDate ? new Date(fee.dueDate).toLocaleDateString() : "-"}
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
    </StaffLayout>
  );
}
