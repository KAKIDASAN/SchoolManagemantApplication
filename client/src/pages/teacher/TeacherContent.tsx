import TeacherLayout from "@/components/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Plus, FileText, Upload, Trash2, Download, BookOpen, ArrowRight } from "lucide-react";

export default function TeacherContent() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [form, setForm] = useState({ courseId: 0, title: "", description: "", contentType: "notes" as "notes" | "ppt" | "pdf" | "video" | "link" | "other", todaysTopic: "", tomorrowsTopic: "" });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: courses } = trpc.teacherDashboard.myCourses.useQuery();
  const { data: contents } = trpc.teacherDashboard.myContent.useQuery();
  const createMut = trpc.teacherDashboard.uploadContent.useMutation({
    onSuccess: () => { utils.teacherDashboard.myContent.invalidate(); setDialogOpen(false); resetForm(); toast.success("Content uploaded successfully"); },
    onError: (err: any) => toast.error(err.message),
  });
  const deleteMut = trpc.teacherDashboard.deleteContent.useMutation({
    onSuccess: () => { utils.teacherDashboard.myContent.invalidate(); toast.success("Content deleted"); },
  });

  const resetForm = () => { setForm({ courseId: 0, title: "", description: "", contentType: "notes", todaysTopic: "", tomorrowsTopic: "" }); setFile(null); };

  const filteredContents = contents?.filter((c: any) => !selectedCourse || c.courseId === Number(selectedCourse));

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

    createMut.mutate({ ...form, fileUrl, fileName });
  };

  const contentTypeColors: Record<string, string> = {
    notes: "bg-blue-50 text-blue-700",
    ppt: "bg-orange-50 text-orange-700",
    pdf: "bg-red-50 text-red-700",
    video: "bg-purple-50 text-purple-700",
    link: "bg-cyan-50 text-cyan-700",
    other: "bg-gray-50 text-gray-700",
  };

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Class Content</h1>
            <p className="text-sm text-gray-500 mt-1">Upload notes, PPTs, and manage daily topics</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" /> Upload Content</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Upload Class Content</DialogTitle></DialogHeader>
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
                <div>
                  <Label>Content Type</Label>
                  <select className="w-full h-10 rounded-md border px-3 text-sm" value={form.contentType} onChange={e => setForm(f => ({ ...f, contentType: e.target.value as any }))}>
                    <option value="notes">Notes</option>
                    <option value="ppt">PPT / Presentation</option>
                    <option value="pdf">PDF</option>
                    <option value="video">Video</option>
                    <option value="link">Link</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Today's Topic</Label><Input value={form.todaysTopic} onChange={e => setForm(f => ({ ...f, todaysTopic: e.target.value }))} placeholder="What was taught today" /></div>
                  <div><Label>Tomorrow's Topic</Label><Input value={form.tomorrowsTopic} onChange={e => setForm(f => ({ ...f, tomorrowsTopic: e.target.value }))} placeholder="What will be taught tomorrow" /></div>
                </div>
                <div>
                  <Label>Attach File (PDF, PPT, Image)</Label>
                  <div className="mt-1 border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-emerald-400 transition-colors" onClick={() => fileRef.current?.click()}>
                    <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">{file ? file.name : "Click to select file"}</p>
                    <p className="text-xs text-gray-400 mt-1">Max 16MB</p>
                  </div>
                  <input ref={fileRef} type="file" className="hidden" accept=".pdf,.ppt,.pptx,.doc,.docx,.png,.jpg,.jpeg" onChange={e => setFile(e.target.files?.[0] || null)} />
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createMut.isPending || uploading}>
                  {uploading ? "Uploading file..." : createMut.isPending ? "Saving..." : "Upload Content"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-2 flex-wrap">
          <select className="h-9 rounded-md border px-3 text-sm" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
            <option value="">All Courses</option>
            {courses?.map((c: any) => <option key={c.courseId} value={c.courseId}>{c.courseTitle}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          {filteredContents?.map((c: any) => (
            <Card key={c.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="h-4 w-4 text-emerald-600" />
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase ${contentTypeColors[c.contentType] || contentTypeColors.other}`}>{c.contentType}</span>
                    </div>
                    <h3 className="font-semibold text-gray-800">{c.title}</h3>
                    {c.description && <p className="text-sm text-gray-500 mt-1">{c.description}</p>}
                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                      {c.todaysTopic && <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> Today: {c.todaysTopic}</span>}
                      {c.tomorrowsTopic && <span className="flex items-center gap-1"><ArrowRight className="h-3 w-3" /> Tomorrow: {c.tomorrowsTopic}</span>}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">{new Date(c.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {c.fileUrl && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={c.fileUrl} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4" /></a>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="text-red-500" onClick={() => { if (confirm("Delete this content?")) deleteMut.mutate({ id: c.id }); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!filteredContents || filteredContents.length === 0) && (
            <Card><CardContent className="p-8 text-center text-gray-400">
              <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No content uploaded yet</p>
              <p className="text-xs mt-1">Upload notes, PPTs, and daily topics for your courses</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
}
