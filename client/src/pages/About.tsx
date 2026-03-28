import PublicLayout from "@/components/PublicLayout";
import SEOHead from "@/components/SEOHead";
import { Award, Users, BookOpen, GraduationCap, Target, Eye, Heart, Star } from "lucide-react";

const values = [
  { icon: Target, title: "Mission", desc: "To provide high-quality, affordable, and career-focused training that equips learners with practical skills to build successful career paths." },
  { icon: Eye, title: "Vision", desc: "To be the most trusted and innovative training institute, empowering every student to achieve their career goals through technology education." },
  { icon: Heart, title: "Values", desc: "Quality education, student-first approach, industry relevance, continuous innovation, and commitment to excellence in everything we do." },
];

const milestones = [
  { year: "2000", event: "Founded with a vision to provide quality IT education" },
  { year: "2005", event: "Expanded to include Mechanical and Civil courses" },
  { year: "2010", event: "Crossed 5000+ students milestone" },
  { year: "2015", event: "Added Animation, Fashion Design, and EEE/ECE departments" },
  { year: "2020", event: "Launched online learning platform" },
  { year: "2024", event: "10000+ students trained with 95% placement record" },
];

const team = [
  { name: "Dr. Rajesh Kumar", role: "Director & Founder", desc: "26+ years in IT education and training" },
  { name: "Prof. Anitha S", role: "Head of Academics", desc: "Expert in curriculum design and pedagogy" },
  { name: "Mr. Suresh M", role: "Placement Officer", desc: "Strong industry connections for student placements" },
  { name: "Ms. Divya R", role: "Student Counselor", desc: "Dedicated to student welfare and career guidance" },
];

export default function About() {
  return (
    <PublicLayout>
      <SEOHead
        title="About HI-TECH Academy - 26+ Years of Excellence in IT Training"
        description="Learn about HI-TECH Academy's 26+ year journey in IT education. Founded in 1999, we have trained 10,000+ students with a 95% placement rate. Meet our expert faculty and discover our mission, vision, and values."
        canonical="https://hitechacademy.org/about"
      />
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 to-primary/10 py-16 lg:py-20">
        <div className="container text-center">
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-foreground mb-4">About HI-TECH Academy</h1>
          <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Established in 2000, HI-TECH Academy has been at the forefront of technical education, providing industry-focused training to thousands of students across multiple disciplines.
          </p>
        </div>
      </section>

      {/* Mission / Vision / Values */}
      <section className="py-16 lg:py-20">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((v) => (
              <div key={v.title} className="bg-white rounded-xl p-6 border shadow-sm text-center">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <v.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary py-14">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { icon: Award, value: "26+", label: "Years Experience" },
              { icon: Users, value: "10000+", label: "Students Trained" },
              { icon: BookOpen, value: "50+", label: "Courses Offered" },
              { icon: GraduationCap, value: "95%", label: "Placement Rate" },
            ].map((s) => (
              <div key={s.label}>
                <s.icon className="h-8 w-8 text-brand-orange mx-auto mb-2" />
                <p className="font-heading text-3xl font-bold text-white">{s.value}</p>
                <p className="text-sm text-gray-200 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 lg:py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-foreground mb-3">Our Journey</h2>
            <div className="w-12 h-1 bg-brand-orange mx-auto rounded-full" />
          </div>
          <div className="max-w-2xl mx-auto space-y-0">
            {milestones.map((m, i) => (
              <div key={m.year} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {m.year.slice(2)}
                  </div>
                  {i < milestones.length - 1 && <div className="w-0.5 flex-1 bg-primary/20 my-1" />}
                </div>
                <div className="pb-8">
                  <p className="font-heading font-semibold text-foreground">{m.year}</p>
                  <p className="text-sm text-muted-foreground">{m.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 lg:py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl lg:text-3xl font-bold text-foreground mb-3">Our Leadership Team</h2>
            <div className="w-12 h-1 bg-brand-orange mx-auto rounded-full" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((t) => (
              <div key={t.name} className="bg-white rounded-xl p-6 border shadow-sm text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Star className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">{t.name}</h3>
                <p className="text-sm text-primary font-medium">{t.role}</p>
                <p className="text-xs text-muted-foreground mt-2">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
