import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Plus, Camera, Upload, Image, Trash2, CheckCircle, Clock, XCircle } from "lucide-react";

export default function StudentProof() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], description: "" });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: proofs } = trpc.studentDashboard.myProofs.useQuery();
  const uploadMut = trpc.studentDashboard.uploadProof.useMutation({
    onSuccess: () => { utils.studentDashboard.myProofs.invalidate(); setDialogOpen(false); resetForm(); toast.success("Proof uploaded successfully"); },
    onError: (err: any) => toast.error(err.message),
  });

  const resetForm = () => { setForm({ date: new Date().toISOString().split("T")[0], description: "" }); setFile(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { toast.error("Please select an image"); return; }
    if (!form.date) { toast.error("Date is required"); return; }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      uploadMut.mutate({ imageUrl: data.url, date: form.date, description: form.description || undefined });
    } catch {
      toast.error("Image upload failed");
    }
    setUploading(false);
  };

  const statusIcons: Record<string, React.ReactNode> = {
    pending: <Clock className="h-4 w-4 text-yellow-500" />,
    verified: <CheckCircle className="h-4 w-4 text-green-500" />,
    rejected: <XCircle className="h-4 w-4 text-red-500" />,
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-700",
    verified: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Attendance Proof</h1>
            <p className="text-sm text-gray-500 mt-1">Upload proof of attendance (image/photo)</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700"><Plus className="h-4 w-4 mr-2" /> Upload Proof</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Upload Attendance Proof</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Date *</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required /></div>
                <div><Label>Description</Label><textarea className="w-full h-16 rounded-md border px-3 py-2 text-sm resize-none" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional note..." /></div>
                <div>
                  <Label>Photo / Image *</Label>
                  <div className="mt-1 border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 transition-colors" onClick={() => fileRef.current?.click()}>
                    {file ? (
                      <div>
                        <Image className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                        <p className="text-sm text-gray-700 font-medium">{file.name}</p>
                        <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    ) : (
                      <div>
                        <Camera className="h-10 w-10 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">Click to select image</p>
                        <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 16MB</p>
                      </div>
                    )}
                  </div>
                  <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={uploadMut.isPending || uploading}>
                  {uploading ? "Uploading..." : "Submit Proof"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {proofs?.map((p: any) => (
            <Card key={p.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <div className="aspect-video bg-gray-100 relative">
                <img src={p.imageUrl} alt="Attendance proof" className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${statusColors[p.status] || statusColors.pending}`}>
                    {statusIcons[p.status]}
                    {p.status}
                  </span>
                </div>
              </div>
              <CardContent className="p-3">
                <p className="font-medium text-sm text-gray-800">{new Date(p.date).toLocaleDateString()}</p>
                {p.description && <p className="text-xs text-gray-500 mt-1">{p.description}</p>}
                <p className="text-xs text-gray-400 mt-1">Uploaded: {new Date(p.createdAt).toLocaleString()}</p>
              </CardContent>
            </Card>
          ))}
          {(!proofs || proofs.length === 0) && (
            <Card className="col-span-full"><CardContent className="p-8 text-center text-gray-400">
              <Camera className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No attendance proofs uploaded yet</p>
              <p className="text-xs mt-1">Upload photos as proof of your attendance</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
