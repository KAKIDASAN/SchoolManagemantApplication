import PublicLayout from "@/components/PublicLayout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Link, useSearch } from "wouter";
import { BookOpen, Clock, IndianRupee, ArrowRight, Search } from "lucide-react";
import { useState, useMemo } from "react";

export default function Courses() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const categoryParam = params.get("category");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    categoryParam ? parseInt(categoryParam) : undefined
  );
  const [searchTerm, setSearchTerm] = useState("");

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: courses, isLoading } = trpc.publicCourses.list.useQuery(
    selectedCategory ? { categoryId: selectedCategory } : undefined
  );

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    if (!searchTerm) return courses;
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [courses, searchTerm]);

  const coursesStructuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "HI-TECH Academy Courses",
    "description": "Browse 50+ industry-focused training courses at HI-TECH Academy",
    "numberOfItems": filteredCourses.length,
    "itemListElement": filteredCourses.slice(0, 10).map((c, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "Course",
        "name": c.title,
        "description": c.shortDescription || "",
        "provider": { "@type": "Organization", "name": "HI-TECH Academy" },
        "url": `https://hitechacademy.org/courses/${c.slug}`,
      },
    })),
  };

  return (
    <PublicLayout>
      <SEOHead
        title="Courses - HI-TECH Academy | 50+ IT, Animation, Engineering Training Programs"
        description="Explore 50+ job-oriented courses at HI-TECH Academy: Computer Science, Web Development, Data Science, 3D Animation, Mechanical CAD/CAM, Civil Engineering, and more. Industry-expert trainers with 95% placement."
        canonical="https://hitechacademy.org/courses"
        structuredData={coursesStructuredData}
      />
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 to-primary/10 py-16 lg:py-20">
        <div className="container text-center">
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-foreground mb-4">Our Courses</h1>
          <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore our comprehensive range of industry-focused training programs designed to build your career.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={!selectedCategory ? "default" : "outline"}
                onClick={() => setSelectedCategory(undefined)}
              >
                All Courses
              </Button>
              {categories?.map((cat) => (
                <Button
                  key={cat.id}
                  size="sm"
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          {/* Course Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border p-4 animate-pulse">
                  <div className="h-40 bg-muted rounded-lg mb-4" />
                  <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-4 bg-muted rounded w-full mb-4" />
                  <div className="h-8 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <p className="text-muted-foreground">No courses found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const category = categories?.find((c) => c.id === course.categoryId);
                return (
                  <Link key={course.id} href={`/courses/${course.slug}`}>
                    <div className="group bg-white rounded-xl border shadow-sm hover:shadow-lg transition-all overflow-hidden cursor-pointer h-full flex flex-col">
                      <div className="h-44 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center relative">
                        {course.image ? (
                          <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <BookOpen className="h-14 w-14 text-primary/30" />
                        )}
                        {course.isFeatured === 1 && (
                          <span className="absolute top-3 left-3 bg-brand-orange text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                            Featured
                          </span>
                        )}
                        {category && (
                          <span className="absolute top-3 right-3 bg-white/90 text-foreground text-[10px] font-medium px-2 py-0.5 rounded">
                            {category.name}
                          </span>
                        )}
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-heading font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-2">{course.shortDescription}</p>
                        <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-3">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" /> {course.duration}
                          </span>
                          <span className="flex items-center gap-0.5 font-semibold text-foreground">
                            <IndianRupee className="h-4 w-4" />
                            {Number(course.fee).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-sm text-primary font-medium mt-3 group-hover:gap-2 transition-all">
                          View Details <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
