import PublicLayout from "@/components/PublicLayout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import {
  GraduationCap, Users, BookOpen, Award, ArrowRight,
  Monitor, Wrench, Building2, Film, Scissors, Cpu,
  CheckCircle2, Clock, IndianRupee,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Monitor, Wrench, Building2, Film, Scissors, Cpu,
};

const stats = [
  { value: "26+", label: "Years Experience", icon: Award },
  { value: "10000+", label: "Students Trained", icon: Users },
  { value: "50+", label: "Courses Offered", icon: BookOpen },
  { value: "95%", label: "Placement Rate", icon: GraduationCap },
];

const highlights = [
  { title: "Good Infrastructure", desc: "State-of-the-art labs and classrooms" },
  { title: "Well Qualified Staff", desc: "Industry expert trainers" },
  { title: "100% Placement Assistance", desc: "Career support and guidance" },
];

export default function Home() {
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: featuredCourses } = trpc.publicCourses.featured.useQuery();

  const homeStructuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "HI-TECH Academy",
    "url": "https://hitechacademy.org",
    "description": "Leading IT training institute in India with 26+ years of experience. 50+ job-oriented courses with 95% placement assistance.",
    "foundingDate": "1999",
    "areaServed": { "@type": "Country", "name": "India" },
    "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.7", "reviewCount": "850" },
  };

  return (
    <PublicLayout>
      <SEOHead
        title="HI-TECH Academy - Best IT Training Institute | Computer Courses with 95% Placement"
        description="HI-TECH Academy is India's leading IT training institute with 26+ years of experience. 50+ job-oriented courses in Computer Science, Animation, Web Development, Data Science, CAD/CAM with 95% placement assistance. Enroll today!"
        canonical="https://hitechacademy.org/"
        structuredData={homeStructuredData}
      />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-[oklch(0.32_0.16_280)] to-[oklch(0.25_0.12_270)] overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-brand-orange blur-3xl" />
          <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-brand-gold blur-3xl" />
        </div>
        <div className="container relative py-20 lg:py-28">
          <div className="max-w-2xl">
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
              "Build Your Future with{" "}
              <span className="text-brand-orange">Industry-Focused Training</span>{" "}
              and Assured Placement"
            </h1>
            <p className="text-gray-200 text-base lg:text-lg leading-relaxed mb-8 max-w-xl">
              Our mission is to provide high-quality, affordable, and career-focused training in Computer Science, Animation, Digital Marketing, Cloud Computing, and Networking.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/courses">
                <Button size="lg" className="bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold shadow-lg">
                  Explore Courses <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent">
                  Enquire Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Bar */}
      <section className="bg-brand-orange/10 border-b">
        <div className="container py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {highlights.map((h) => (
              <div key={h.title} className="flex items-center gap-3 px-4">
                <CheckCircle2 className="h-8 w-8 text-brand-orange shrink-0" />
                <div>
                  <p className="font-heading font-semibold text-sm uppercase tracking-wide text-foreground">{h.title}</p>
                  <p className="text-xs text-muted-foreground">{h.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Section + Stats */}
      <section className="py-16 lg:py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-foreground mb-3">
              Why Choose <span className="text-primary">HI-TECH Academy?</span>
            </h2>
            <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Hi-Tech Academy is one of the leading IT training institutes with 26+ years of experience in delivering job-oriented courses. Our expert trainers, practical classes, and industry-based curriculum help students develop real technical skills.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-6 text-center border border-primary/10"
              >
                <stat.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                <p className="font-heading text-2xl lg:text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Course Categories */}
      <section className="py-16 lg:py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-foreground mb-3">Our Course Categories</h2>
            <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
            <p className="text-muted-foreground">Explore our wide range of industry-focused training programs</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories?.map((cat) => {
              const IconComp = iconMap[cat.icon || "Monitor"] || Monitor;
              return (
                <Link key={cat.id} href={`/courses?category=${cat.id}`}>
                  <div className="group bg-white rounded-xl p-6 border shadow-sm hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                      <IconComp className="h-6 w-6 text-primary group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="font-heading font-semibold text-foreground mb-1">{cat.name}</h3>
                    <p className="text-sm text-muted-foreground">{cat.description}</p>
                    <span className="inline-flex items-center gap-1 text-sm text-primary font-medium mt-3 group-hover:gap-2 transition-all">
                      View Courses <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 lg:py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-foreground mb-3">Featured Courses</h2>
            <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
            <p className="text-muted-foreground">Our most popular and in-demand training programs</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredCourses?.map((course) => {
              const category = categories?.find((c) => c.id === course.categoryId);
              return (
                <Link key={course.id} href={`/courses/${course.slug}`}>
                  <div className="group bg-white rounded-xl border shadow-sm hover:shadow-lg transition-all overflow-hidden cursor-pointer h-full flex flex-col">
                    <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center relative">
                      {course.image ? (
                        <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="h-12 w-12 text-primary/40" />
                      )}
                      <span className="absolute top-3 left-3 bg-brand-orange text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                        Featured
                      </span>
                      {category && (
                        <span className="absolute top-3 right-3 bg-white/90 text-foreground text-[10px] font-medium px-2 py-0.5 rounded">
                          {category.name}
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-heading font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mb-3 flex-1">{course.shortDescription}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {course.duration}
                        </span>
                        <span className="flex items-center gap-0.5 font-semibold text-foreground">
                          <IndianRupee className="h-3.5 w-3.5" />
                          {Number(course.fee).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link href="/courses">
              <Button variant="outline" size="lg" className="font-semibold">
                View All Courses <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary to-[oklch(0.32_0.16_280)] py-16">
        <div className="container text-center">
          <h2 className="font-heading text-2xl lg:text-3xl font-bold text-white mb-4">
            Ready to Start Your Career Journey?
          </h2>
          <p className="text-gray-200 max-w-xl mx-auto mb-8">
            Join thousands of students who have transformed their careers with HI-TECH Academy.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact">
              <Button size="lg" className="bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold shadow-lg">
                Enquire Now
              </Button>
            </Link>
            <Link href="/courses">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent">
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
