import PublicLayout from "@/components/PublicLayout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useParams, Link } from "wouter";
import { BookOpen, Clock, IndianRupee, Users, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useMemo } from "react";

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: course, isLoading } = trpc.publicCourses.bySlug.useQuery({ slug: slug || "" });
  const { data: categories } = trpc.categories.list.useQuery();

  // All hooks MUST be called before any early return to satisfy Rules of Hooks
  const category = useMemo(
    () => categories?.find((c) => c.id === course?.categoryId),
    [categories, course?.categoryId]
  );

  const courseStructuredData = useMemo(() => {
    if (!course) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": course.title,
      "description": course.shortDescription || course.description || "",
      "provider": {
        "@type": "Organization",
        "name": "HI-TECH Academy",
        "url": "https://hitechacademy.org",
      },
      "timeRequired": course.duration || undefined,
      ...(course.fee ? {
        "offers": {
          "@type": "Offer",
          "price": course.discountFee || course.fee,
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock",
        },
      } : {}),
    };
  }, [course]);

  // Early returns AFTER all hooks
  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container py-20">
          <div className="max-w-3xl mx-auto animate-pulse">
            <div className="h-8 bg-muted rounded w-1/2 mb-4" />
            <div className="h-64 bg-muted rounded-xl mb-6" />
            <div className="space-y-3">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-5/6" />
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!course) {
    return (
      <PublicLayout>
        <div className="container py-20 text-center">
          <BookOpen className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="font-heading text-xl font-semibold text-foreground mb-2">Course Not Found</h2>
          <p className="text-muted-foreground mb-6">The course you are looking for does not exist.</p>
          <Link href="/courses">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Courses
            </Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <SEOHead
        title={`${course.title} - Course Details | HI-TECH Academy`}
        description={`${course.shortDescription || course.title} - Duration: ${course.duration || "Flexible"}. Fee: ₹${Number(course.fee).toLocaleString("en-IN")}. Enroll at HI-TECH Academy for industry-focused training with placement assistance.`}
        canonical={`https://hitechacademy.org/courses/${course.slug}`}
        structuredData={courseStructuredData}
      />
      {/* Breadcrumb */}
      <div className="bg-muted/50 border-b">
        <div className="container py-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href="/courses" className="hover:text-primary">Courses</Link>
          <span>/</span>
          <span className="text-foreground font-medium">{course.title}</span>
        </div>
      </div>

      <section className="py-12 lg:py-16">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                {category && (
                  <span className="inline-block bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full mb-3">
                    {category.name}
                  </span>
                )}
                <h1 className="font-heading text-2xl lg:text-3xl font-bold text-foreground mb-3">{course.title}</h1>
                <p className="text-muted-foreground leading-relaxed">{course.shortDescription}</p>
              </div>

              {/* Course Image */}
              <div className="h-64 lg:h-80 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center mb-8 overflow-hidden">
                {course.image ? (
                  <img src={course.image} alt={course.title} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <BookOpen className="h-20 w-20 text-primary/30" />
                )}
              </div>

              {/* Description */}
              <div className="mb-8">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Course Description</h2>
                <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
                  {course.description?.split("\n").map((p, i) => (
                    <p key={i} className="mb-3">{p}</p>
                  )) || <p>Detailed course description will be available soon.</p>}
                </div>
              </div>

              {/* Syllabus */}
              {course.syllabus && (
                <div className="mb-8">
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Syllabus</h2>
                  <div className="space-y-2">
                    {course.syllabus.split("\n").filter(Boolean).map((item, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-brand-green mt-0.5 shrink-0" />
                        <span className="text-sm text-muted-foreground">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prerequisites */}
              {course.prerequisites && (
                <div className="mb-8">
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Prerequisites</h2>
                  <p className="text-sm text-muted-foreground">{course.prerequisites}</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div>
              <div className="bg-white rounded-xl border shadow-sm p-6 sticky top-24">
                <h3 className="font-heading font-semibold text-lg text-foreground mb-4">Course Details</h3>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4" /> Duration
                    </span>
                    <span className="text-sm font-semibold text-foreground">{course.duration || "N/A"}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <IndianRupee className="h-4 w-4" /> Fee
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {course.discountFee ? (
                        <>
                          <span className="line-through text-muted-foreground mr-2">
                            ₹{Number(course.fee).toLocaleString("en-IN")}
                          </span>
                          ₹{Number(course.discountFee).toLocaleString("en-IN")}
                        </>
                      ) : (
                        <>₹{Number(course.fee).toLocaleString("en-IN")}</>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" /> Max Students
                    </span>
                    <span className="text-sm font-semibold text-foreground">{course.maxStudents || 30}</span>
                  </div>
                  {category && (
                    <div className="flex items-center justify-between py-2 border-b">
                      <span className="text-sm text-muted-foreground flex items-center gap-2">
                        <BookOpen className="h-4 w-4" /> Category
                      </span>
                      <span className="text-sm font-semibold text-foreground">{category.name}</span>
                    </div>
                  )}
                </div>

                <Link href="/contact">
                  <Button className="w-full bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold shadow-md">
                    Enquire About This Course
                  </Button>
                </Link>

                <Link href="/courses">
                  <Button variant="outline" className="w-full mt-3">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Courses
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
