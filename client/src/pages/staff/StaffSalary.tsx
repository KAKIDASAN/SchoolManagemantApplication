import StaffLayout from "@/components/StaffLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Loader2, Download, FileText, IndianRupee, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function generatePayslipPDF(record: any, profile: any) {
  // Generate a simple text-based payslip and trigger download
  const month = MONTHS[(record.month || 1) - 1];
  const year = record.year || new Date().getFullYear();
  
  const lines = [
    "═══════════════════════════════════════════════════",
    "              HI-TECH ACADEMY",
    "              SALARY PAYSLIP",
    "═══════════════════════════════════════════════════",
    "",
    `Employee Name  : ${profile?.firstName || "Staff"} ${profile?.lastName || ""}`,
    `Designation    : ${profile?.designation || "Staff"}`,
    `Department     : ${profile?.department || "General"}`,
    `Pay Period     : ${month} ${year}`,
    `Payment Date   : ${record.paymentDate || "Pending"}`,
    `Status         : ${(record.status || "draft").toUpperCase()}`,
    "",
    "───────────────────────────────────────────────────",
    "  EARNINGS",
    "───────────────────────────────────────────────────",
    `  Basic Salary       : ₹ ${Number(record.basicSalary || 0).toLocaleString()}`,
    `  HRA                : ₹ ${Number(record.hra || 0).toLocaleString()}`,
    `  DA                 : ₹ ${Number(record.da || 0).toLocaleString()}`,
    `  TA                 : ₹ ${Number(record.ta || 0).toLocaleString()}`,
    `  Other Allowances   : ₹ ${Number(record.otherAllowances || 0).toLocaleString()}`,
    "",
    `  GROSS SALARY       : ₹ ${(
      Number(record.basicSalary || 0) + Number(record.hra || 0) + Number(record.da || 0) +
      Number(record.ta || 0) + Number(record.otherAllowances || 0)
    ).toLocaleString()}`,
    "",
    "───────────────────────────────────────────────────",
    "  DEDUCTIONS",
    "───────────────────────────────────────────────────",
    `  PF                 : ₹ ${Number(record.pf || 0).toLocaleString()}`,
    `  Tax                : ₹ ${Number(record.tax || 0).toLocaleString()}`,
    `  Other Deductions   : ₹ ${Number(record.otherDeductions || 0).toLocaleString()}`,
    "",
    `  TOTAL DEDUCTIONS   : ₹ ${(
      Number(record.pf || 0) + Number(record.tax || 0) + Number(record.otherDeductions || 0)
    ).toLocaleString()}`,
    "",
    "═══════════════════════════════════════════════════",
    `  NET SALARY         : ₹ ${Number(record.netSalary || 0).toLocaleString()}`,
    "═══════════════════════════════════════════════════",
    "",
    `Generated on: ${new Date().toLocaleDateString()}`,
    "This is a computer-generated payslip.",
  ];

  const content = lines.join("\n");
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Payslip_${month}_${year}_${profile?.firstName || "Staff"}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function StaffSalary() {
  const { data: salaryRecords, isLoading } = trpc.salaryManagement.mySalary.useQuery();
  const { data: profile } = trpc.staffDashboard.profile.useQuery();

  const statusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-700";
      case "processed": return "bg-blue-100 text-blue-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const latestSalary = salaryRecords?.[0];
  const totalEarned = salaryRecords?.filter((s: any) => s.status === "paid")
    .reduce((sum: number, s: any) => sum + Number(s.netSalary || 0), 0) || 0;

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-emerald-600" />
            My Salary
          </h1>
          <p className="text-muted-foreground text-sm mt-1">View salary details and download payslip</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border-emerald-200">
            <CardContent className="p-4">
              <p className="text-sm text-emerald-700">Latest Net Salary</p>
              <p className="text-2xl font-bold text-emerald-800">
                ₹{Number(latestSalary?.netSalary || 0).toLocaleString()}
              </p>
              <p className="text-xs text-emerald-600 mt-1">
                {latestSalary ? `${MONTHS[(latestSalary.month || 1) - 1]} ${latestSalary.year}` : "No records"}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
            <CardContent className="p-4">
              <p className="text-sm text-blue-700">Total Earned (YTD)</p>
              <p className="text-2xl font-bold text-blue-800">₹{totalEarned.toLocaleString()}</p>
              <p className="text-xs text-blue-600 mt-1">{salaryRecords?.filter((s: any) => s.status === "paid").length || 0} months paid</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200">
            <CardContent className="p-4">
              <p className="text-sm text-purple-700">Total Records</p>
              <p className="text-2xl font-bold text-purple-800">{salaryRecords?.length || 0}</p>
              <p className="text-xs text-purple-600 mt-1">Salary slips available</p>
            </CardContent>
          </Card>
        </div>

        {/* Salary Records */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !salaryRecords || salaryRecords.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No salary records found</p>
              <p className="text-sm">Your salary records will appear here once processed by admin</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {salaryRecords.map((record: any) => (
              <Card key={record.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-semibold">{MONTHS[(record.month || 1) - 1]} {record.year}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={`${statusColor(record.status)} border-0 text-xs`}>
                            {record.status}
                          </Badge>
                          {record.paymentDate && (
                            <span className="text-xs text-muted-foreground">
                              Paid: {new Date(record.paymentDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Net Salary</p>
                        <p className="text-lg font-bold text-emerald-700">₹{Number(record.netSalary).toLocaleString()}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => generatePayslipPDF(record, profile)}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Payslip
                      </Button>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div className="p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">Basic</p>
                      <p className="font-medium">₹{Number(record.basicSalary).toLocaleString()}</p>
                    </div>
                    <div className="p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">HRA</p>
                      <p className="font-medium">₹{Number(record.hra || 0).toLocaleString()}</p>
                    </div>
                    <div className="p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">PF Deduction</p>
                      <p className="font-medium text-red-600">-₹{Number(record.pf || 0).toLocaleString()}</p>
                    </div>
                    <div className="p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">Tax</p>
                      <p className="font-medium text-red-600">-₹{Number(record.tax || 0).toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StaffLayout>
  );
}
