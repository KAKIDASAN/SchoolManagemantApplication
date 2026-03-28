import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { FileText, Download, BookOpen, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StudentMaterials() {
  const [typeFilter, setTypeFilter] = useState("all");
  const { data: materials } = trpc.studentDashboard.classMaterials.useQuery();

  const filtered = materials?.filter((m: any) => typeFilter === "all" || m.contentType === typeFilter);

  const contentTypeColors: Record<string, string> = {
    notes: "bg-blue-50 text-blue-700",
    ppt: "bg-orange-50 text-orange-700",
    pdf: "bg-red-50 text-red-700",
    video: "bg-purple-50 text-purple-700",
    link: "bg-cyan-50 text-cyan-700",
    other: "bg-gray-50 text-gray-700",
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Class Materials</h1>
          <p className="text-sm text-gray-500 mt-1">View notes, PPTs, and other materials from your teachers</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {["all", "notes", "ppt", "pdf", "video"].map(t => (
            <Button key={t} variant={typeFilter === t ? "default" : "outline"} size="sm" onClick={() => setTypeFilter(t)} className="capitalize">
              {t === "all" ? "All" : t}
            </Button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered?.map((m: any) => (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="h-4 w-4 text-blue-600" />
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase ${contentTypeColors[m.contentType] || contentTypeColors.other}`}>{m.contentType}</span>
                      {m.teacherName && <span className="text-xs text-gray-400">by {m.teacherName}</span>}
                    </div>
                    <h3 className="font-semibold text-gray-800">{m.title}</h3>
                    {m.description && <p className="text-sm text-gray-500 mt-1">{m.description}</p>}
                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                      {m.todaysTopic && <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> Today: {m.todaysTopic}</span>}
                      {m.tomorrowsTopic && <span className="flex items-center gap-1"><ArrowRight className="h-3 w-3" /> Tomorrow: {m.tomorrowsTopic}</span>}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">{new Date(m.createdAt).toLocaleString()}</p>
                  </div>
                  {m.fileUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={m.fileUrl} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4 mr-1" /> Download</a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {(!filtered || filtered.length === 0) && (
            <Card><CardContent className="p-8 text-center text-gray-400">
              <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No materials available yet</p>
              <p className="text-xs mt-1">Your teachers will upload notes and materials here</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
