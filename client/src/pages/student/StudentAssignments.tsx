import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { ClipboardList, Upload, Download, Send, CheckCircle, Clock } from "lucide-react";

export default function StudentAssignments() {
  const [submitDialog, setSubmitDialog] = useState<{ open: boolean; assignmentId: number; title: string }>({ open: false, assignmentId: 0, title: "" });
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: assignments } = trpc.studentDashboard.myAssignments.useQuery();
  const { data: submissions } = trpc.studentDashboard.mySubmissions.useQuery();
  const submitMut = trpc.studentDashboard.submitAssignment.useMutation({
    onSuccess: () => {
      utils.studentDashboard.mySubmissions.invalidate();
      setSubmitDialog({ open: false, assignmentId: 0, title: "" });
      setNotes(""); setFile(null);
      toast.success("Assignment submitted successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const getSubmission = (assignmentId: number) => submissions?.find((s: any) => s.assignmentId === assignmentId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let fileUrl: string | undefined;
    let fileName: string | undefined;
    if (file) {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        fileUrl = data.url;
        fileName = file.name;
      } catch {
        toast.error("File upload failed");
        setUploading(false);
        return;
      }
      setUploading(false);
    }
    submitMut.mutate({ assignmentId: submitDialog.assignmentId, fileUrl, fileName, notes: notes || undefined });
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assignments</h1>
          <p className="text-sm text-gray-500 mt-1">View assignments and submit your work</p>
        </div>

        <div className="space-y-3">
          {assignments?.map((a: any) => {
            const sub = getSubmission(a.id);
            const isOverdue = a.dueDate && new Date(a.dueDate) < new Date() && !sub;
            return (
              <Card key={a.id} className={`hover:shadow-md transition-shadow ${isOverdue ? "border-red-200" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <ClipboardList className="h-4 w-4 text-blue-600" />
                        <span className="text-xs text-gray-400">{a.courseTitle || `Course #${a.courseId}`}</span>
                        {a.maxMarks && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700">{a.maxMarks} marks</span>}
                        {sub && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Submitted
                          </span>
                        )}
                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">Overdue</span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-800">{a.title}</h3>
                      {a.description && <p className="text-sm text-gray-500 mt-1">{a.description}</p>}
                      <div className="flex gap-4 mt-2 text-xs text-gray-500">
                        {a.dueDate && <span className={isOverdue ? "text-red-500 font-medium" : ""}>Due: {new Date(a.dueDate).toLocaleDateString()}</span>}
                        {a.teacherName && <span>By: {a.teacherName}</span>}
                      </div>
                      {sub?.marks !== null && sub?.marks !== undefined && (
                        <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                          <span className="font-medium text-green-700">Grade: {sub.marks}{a.maxMarks ? `/${a.maxMarks}` : ""}</span>
                          {sub.feedback && <p className="text-xs text-green-600 mt-1">{sub.feedback}</p>}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {a.fileUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={a.fileUrl} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4" /></a>
                        </Button>
                      )}
                      {!sub && (
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => setSubmitDialog({ open: true, assignmentId: a.id, title: a.title })}>
                          <Send className="h-4 w-4 mr-1" /> Submit
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {(!assignments || assignments.length === 0) && (
            <Card><CardContent className="p-8 text-center text-gray-400">
              <ClipboardList className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No assignments yet</p>
            </CardContent></Card>
          )}
        </div>

        {/* Submit Dialog */}
        <Dialog open={submitDialog.open} onOpenChange={(open) => { setSubmitDialog(s => ({ ...s, open })); if (!open) { setNotes(""); setFile(null); } }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Submit: {submitDialog.title}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><Label>Notes (optional)</Label><textarea className="w-full h-20 rounded-md border px-3 py-2 text-sm resize-none" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any notes for your teacher..." /></div>
              <div>
                <Label>Attach File</Label>
                <div className="mt-1 border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 transition-colors" onClick={() => fileRef.current?.click()}>
                  <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">{file ? file.name : "Click to select file"}</p>
                </div>
                <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={submitMut.isPending || uploading}>
                {uploading ? "Uploading..." : "Submit Assignment"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </StudentLayout>
  );
}
