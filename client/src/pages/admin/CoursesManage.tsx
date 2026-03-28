import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Plus, Pencil, Trash2, Search, BookOpen } from "lucide-react";
import { toast } from "sonner";

type CourseForm = {
  title: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  duration: string;
  fee: string;
  discountFee: string;
  maxStudents: string;
  syllabus: string;
  prerequisites: string;
  isFeatured: boolean;
  isActive: boolean;
};

const emptyForm: CourseForm = {
  title: "", slug: "", categoryId: "", shortDescription: "", description: "",
  duration: "", fee: "", discountFee: "", maxStudents: "30", syllabus: "",
  prerequisites: "", isFeatured: false, isActive: true,
};

export default function AdminCourses() {
  const utils = trpc.useUtils();
  const { data: categories } = trpc.categories.list.useQuery();
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: courses, isLoading } = trpc.adminCourses.list.useQuery(
    selectedCategory ? { categoryId: selectedCategory } : undefined
  );
  const createMutation = trpc.adminCourses.create.useMutation({
    onSuccess: () => { utils.adminCourses.list.invalidate(); toast.success("Course created"); setDialogOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.adminCourses.update.useMutation({
    onSuccess: () => { utils.adminCourses.list.invalidate(); toast.success("Course updated"); setDialogOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.adminCourses.delete.useMutation({
    onSuccess: () => { utils.adminCourses.list.invalidate(); toast.success("Course deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm);

  const filteredCourses = courses?.filter((c) =>
    !searchTerm || c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (c: any) => {
    setEditingId(c.id);
    setForm({
      title: c.title, slug: c.slug, categoryId: String(c.categoryId || ""),
      shortDescription: c.shortDescription || "", description: c.description || "",
      duration: c.duration || "", fee: String(c.fee || ""), discountFee: String(c.discountFee || ""),
      maxStudents: String(c.maxStudents || 30), syllabus: c.syllabus || "",
      prerequisites: c.prerequisites || "", isFeatured: c.isFeatured === 1, isActive: c.isActive === 1,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title,
      slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      categoryId: form.categoryId ? parseInt(form.categoryId) : undefined,
      shortDescription: form.shortDescription || undefined,
      description: form.description || undefined,
      duration: form.duration || undefined,
      fee: form.fee || undefined,
      discountFee: form.discountFee || undefined,
      maxStudents: form.maxStudents ? parseInt(form.maxStudents) : undefined,
      syllabus: form.syllabus || undefined,
      prerequisites: form.prerequisites || undefined,
      isFeatured: form.isFeatured ? 1 : 0,
      isActive: form.isActive ? 1 : 0,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data });
    } else {
      createMutation.mutate(data as any);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this course?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">Courses</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your training courses</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Add Course
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory ?? ""}
            onChange={(e) => setSelectedCategory(e.target.value ? parseInt(e.target.value) : undefined)}
            className="px-3 py-2 text-sm border rounded-lg bg-white"
          >
            <option value="">All Categories</option>
            {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text" placeholder="Search courses..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium text-muted-foreground">Title</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Duration</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Fee</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Featured</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b">
                        {Array.from({ length: 7 }).map((_, j) => (
                          <td key={j} className="p-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>
                        ))}
                      </tr>
                    ))
                  ) : filteredCourses?.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-40" />
                        No courses found
                      </td>
                    </tr>
                  ) : (
                    filteredCourses?.map((course) => {
                      const cat = categories?.find((c) => c.id === course.categoryId);
                      return (
                        <tr key={course.id} className="border-b hover:bg-muted/30">
                          <td className="p-3 font-medium">{course.title}</td>
                          <td className="p-3 text-muted-foreground">{cat?.name || "-"}</td>
                          <td className="p-3 text-muted-foreground">{course.duration || "-"}</td>
                          <td className="p-3">₹{Number(course.fee || 0).toLocaleString("en-IN")}</td>
                          <td className="p-3">
                            {course.isFeatured === 1 ? (
                              <span className="bg-orange-50 text-orange-700 text-xs px-2 py-0.5 rounded-full">Yes</span>
                            ) : <span className="text-muted-foreground text-xs">No</span>}
                          </td>
                          <td className="p-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              course.isActive === 1 ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                            }`}>
                              {course.isActive === 1 ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <Button variant="ghost" size="sm" onClick={() => openEdit(course)}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(course.id)} className="text-destructive hover:text-destructive">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editingId ? "Edit Course" : "Add New Course"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input name="title" value={form.title} onChange={handleChange} required
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Slug</label>
                <input name="slug" value={form.slug} onChange={handleChange} placeholder="auto-generated"
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select name="categoryId" value={form.categoryId} onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border rounded-lg">
                  <option value="">Select category</option>
                  {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Duration</label>
                <input name="duration" value={form.duration} onChange={handleChange} placeholder="e.g. 6 months"
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Short Description</label>
              <input name="shortDescription" value={form.shortDescription} onChange={handleChange}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Full Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Fee (₹)</label>
                <input name="fee" type="number" value={form.fee} onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Discount Fee (₹)</label>
                <input name="discountFee" type="number" value={form.discountFee} onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Max Students</label>
                <input name="maxStudents" type="number" value={form.maxStudents} onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Syllabus (one topic per line)</label>
              <textarea name="syllabus" value={form.syllabus} onChange={handleChange} rows={3}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Prerequisites</label>
              <input name="prerequisites" value={form.prerequisites} onChange={handleChange}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isFeatured" checked={form.isFeatured}
                  onChange={handleChange} className="rounded" /> Featured
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isActive" checked={form.isActive}
                  onChange={handleChange} className="rounded" /> Active
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Update Course" : "Create Course"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
