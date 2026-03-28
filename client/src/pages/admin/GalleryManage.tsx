import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Plus, Pencil, Trash2, Image, Upload } from "lucide-react";
import { toast } from "sonner";

type GalleryForm = {
  title: string; description: string; category: string;
  imageUrl: string; displayOrder: string; isActive: boolean;
};

const emptyForm: GalleryForm = {
  title: "", description: "", category: "campus",
  imageUrl: "", displayOrder: "0", isActive: true,
};

export default function AdminGallery() {
  const utils = trpc.useUtils();
  const { data: items, isLoading } = trpc.adminGallery.list.useQuery();
  const createMutation = trpc.adminGallery.create.useMutation({
    onSuccess: () => { utils.adminGallery.list.invalidate(); toast.success("Image added"); setDialogOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.adminGallery.update.useMutation({
    onSuccess: () => { utils.adminGallery.list.invalidate(); toast.success("Image updated"); setDialogOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.adminGallery.delete.useMutation({
    onSuccess: () => { utils.adminGallery.list.invalidate(); toast.success("Image deleted"); },
    onError: (e) => toast.error(e.message),
  });
  const uploadMutation = trpc.upload.image.useMutation({
    onSuccess: (data: { url: string }) => {
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
      toast.success("Image uploaded");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<GalleryForm>(emptyForm);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (item: any) => {
    setEditingId(item.id);
    setForm({
      title: item.title, description: item.description || "",
      category: item.category || "campus", imageUrl: item.imageUrl,
      displayOrder: String(item.displayOrder || 0), isActive: item.isActive === 1,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl) { toast.error("Please provide an image URL or upload an image"); return; }
    const data = {
      title: form.title,
      description: form.description || undefined,
      category: form.category || undefined,
      imageUrl: form.imageUrl,
      displayOrder: form.displayOrder ? parseInt(form.displayOrder) : 0,
      isActive: form.isActive ? 1 : 0,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data });
    } else {
      createMutation.mutate(data as any);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this image?")) deleteMutation.mutate({ id });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("File size must be less than 5MB"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadMutation.mutate({
        fileName: file.name,
        contentType: file.type,
        fileData: base64,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">Gallery</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage gallery images</p>
          </div>
          <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Image</Button>
        </div>

        {/* Gallery Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : items?.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Image className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground">No gallery images yet. Add your first image.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items?.map((item) => (
              <div key={item.id} className="group relative bg-white rounded-xl border overflow-hidden shadow-sm">
                <div className="aspect-[4/3] bg-muted">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm truncate">{item.title}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground capitalize">{item.category}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      item.isActive === 1 ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                    }`}>
                      {item.isActive === 1 ? "Active" : "Hidden"}
                    </span>
                  </div>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <Button size="sm" variant="secondary" className="h-7 w-7 p-0" onClick={() => openEdit(item)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="secondary" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editingId ? "Edit Image" : "Add New Image"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select name="category" value={form.category} onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border rounded-lg">
                  <option value="campus">Campus</option>
                  <option value="events">Events</option>
                  <option value="workshops">Workshops</option>
                  <option value="students">Students</option>
                  <option value="placements">Placements</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Display Order</label>
                <input name="displayOrder" type="number" value={form.displayOrder} onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium mb-1">Image *</label>
              <div className="space-y-2">
                <div className="border-2 border-dashed rounded-lg p-4 text-center">
                  {form.imageUrl ? (
                    <div className="space-y-2">
                      <img src={form.imageUrl} alt="Preview" className="max-h-32 mx-auto rounded" />
                      <p className="text-xs text-muted-foreground truncate">{form.imageUrl}</p>
                    </div>
                  ) : (
                    <div className="py-4">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">Upload an image or enter URL below</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="mt-2 text-sm"
                    disabled={uploadMutation.isPending} />
                  {uploadMutation.isPending && <p className="text-xs text-primary mt-1">Uploading...</p>}
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">Or enter image URL directly:</label>
                  <input name="imageUrl" value={form.imageUrl} onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="rounded" />
              Active (visible on website)
            </label>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Update Image" : "Add Image"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
