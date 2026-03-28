import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Plus, ClipboardList, Upload, Trash2, Download, Eye, Star } from "lucide-react";

export default function TeacherAssignments() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submissionsDialog, setSubmissionsDialog] = useState<{ open: boolean; assignmentId: number; title: string }>({ open: false, assignmentId: 0, title: "" });
  const [gradeDialog, setGradeDialog] = useState<{ open: boolean; id: number; maxMarks: number }>({ open: false, id: 0, maxMarks: 100 });
  const [gradeForm, setGradeForm] = useState({ marks: 0, feedback: "" });
  const [form, setForm] = useState({ courseId: 0, title: "", description: "", dueDate: "", maxMarks: 100 });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: courses } = trpc.teacherDashboard.myCourses.useQuery();
  const { data: assignments } = trpc.teacherDashboard.myAssignments.useQuery();
  const { data: submissions } = trpc.teacherDashboard.submissions.useQuery(
    { assignmentId: submissionsDialog.assignmentId },
    { enabled: submissionsDialog.open && submissionsDialog.assignmentId > 0 }
  );

  const createMut = trpc.teacherDashboard.createAssignment.useMutation({
    onSuccess: () => { utils.teacherDashboard.myAssignments.invalidate(); setDialogOpen(false); resetForm(); toast.success("Assignment created"); },
    onError: (err: any) => toast.error(err.message),
  });
  const deleteMut = trpc.teacherDashboard.deleteAssignment.useMutation({
    onSuccess: () => { utils.teacherDashboard.myAssignments.invalidate(); toast.success("Assignment deleted"); },
  });
  const gradeMut = trpc.teacherDashboard.gradeSubmission.useMutation({
    onSuccess: () => { utils.teacherDashboard.submissions.invalidate(); setGradeDialog({ open: false, id: 0, maxMarks: 100 }); setGradeForm({ marks: 0, feedback: "" }); toast.success("Submission graded"); },
  });

  const resetForm = () => { setForm({ courseId: 0, title: "", description: "", dueDate: "", maxMarks: 100 }); setFile(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.courseId) { toast.error("Select a course"); return; }
    if (!form.title.trim()) { toast.error("Title is required"); return; }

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

    createMut.mutate({ ...form, fileUrl, fileName, maxMarks: form.maxMarks || undefined, dueDate: form.dueDate || undefined });
  };

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Assignments</h1>
            <p className="text-sm text-gray-500 mt-1">Create assignments and review student submissions</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" /> New Assignment</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Create Assignment</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Course *</Label>
                  <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.courseId} onChange={e => setForm(f => ({ ...f, courseId: Number(e.target.value) }))}>
                    <option value={0}>Select course</option>
                    {courses?.map((c: any) => <option key={c.courseId} value={c.courseId}>{c.courseTitle}</option>)}
                  </select>
                </div>
                <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required /></div>
                <div><Label>Description</Label><textarea className="w-full h-20 rounded-md border px-3 py-2 text-sm resize-none" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Due Date</Label><Input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} /></div>
                  <div><Label>Max Marks</Label><Input type="number" value={form.maxMarks} onChange={e => setForm(f => ({ ...f, maxMarks: Number(e.target.value) }))} /></div>
                </div>
                <div>
                  <Label>Attach File (optional)</Label>
                  <div className="mt-1 border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-emerald-400 transition-colors" onClick={() => fileRef.current?.click()}>
                    <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">{file ? file.name : "Click to select file"}</p>
                  </div>
                  <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createMut.isPending || uploading}>
                  {uploading ? "Uploading..." : "Create Assignment"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {assignments?.map((a: any) => (
            <Card key={a.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <ClipboardList className="h-4 w-4 text-emerald-600" />
                      <span className="text-xs text-gray-400">{a.courseTitle || `Course #${a.courseId}`}</span>
                      {a.maxMarks && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700">{a.maxMarks} marks</span>}
                    </div>
                    <h3 className="font-semibold text-gray-800">{a.title}</h3>
                    {a.description && <p className="text-sm text-gray-500 mt-1">{a.description}</p>}
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      {a.dueDate && <span>Due: {new Date(a.dueDate).toLocaleDateString()}</span>}
                      <span>Created: {new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => setSubmissionsDialog({ open: true, assignmentId: a.id, title: a.title })}>
                      <Eye className="h-4 w-4 mr-1" /> Submissions
                    </Button>
                    {a.fileUrl && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={a.fileUrl} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4" /></a>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="text-red-500" onClick={() => { if (confirm("Delete this assignment?")) deleteMut.mutate({ id: a.id }); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!assignments || assignments.length === 0) && (
            <Card><CardContent className="p-8 text-center text-gray-400">
              <ClipboardList className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No assignments created yet</p>
            </CardContent></Card>
          )}
        </div>

        {/* Submissions Dialog */}
        <Dialog open={submissionsDialog.open} onOpenChange={(open) => setSubmissionsDialog(s => ({ ...s, open }))}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Submissions: {submissionsDialog.title}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              {submissions?.map((s: any) => (
                <Card key={s.id}>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{s.studentName || `Student #${s.studentId}`}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{new Date(s.submittedAt || s.createdAt).toLocaleString()}</p>
                      {s.notes && <p className="text-xs text-gray-400 mt-1">{s.notes}</p>}
                      {s.marks !== null && s.marks !== undefined && <p className="text-xs font-medium text-emerald-600 mt-1">Grade: {s.marks} marks</p>}
                    </div>
                    <div className="flex gap-1">
                      {s.fileUrl && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={s.fileUrl} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4" /></a>
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => setGradeDialog({ open: true, id: s.id, maxMarks: 100 })}>
                        <Star className="h-4 w-4 mr-1" /> Grade
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {(!submissions || submissions.length === 0) && (
                <p className="text-center text-gray-400 py-4">No submissions yet</p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Grade Dialog */}
        <Dialog open={gradeDialog.open} onOpenChange={(open) => setGradeDialog(g => ({ ...g, open }))}>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Grade Submission</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Marks</Label><Input type="number" value={gradeForm.marks} onChange={e => setGradeForm(f => ({ ...f, marks: Number(e.target.value) }))} /></div>
              <div><Label>Feedback</Label><textarea className="w-full h-20 rounded-md border px-3 py-2 text-sm resize-none" value={gradeForm.feedback} onChange={e => setGradeForm(f => ({ ...f, feedback: e.target.value }))} /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => gradeMut.mutate({ id: gradeDialog.id, marks: gradeForm.marks, feedback: gradeForm.feedback || undefined })} disabled={gradeMut.isPending}>
                Submit Grade
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TeacherLayout>
  );
}
