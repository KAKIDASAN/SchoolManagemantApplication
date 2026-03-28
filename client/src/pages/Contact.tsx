import PublicLayout from "@/components/PublicLayout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
  const { data: courses } = trpc.publicCourses.list.useQuery();
  const submitEnquiry = trpc.publicEnquiry.submit.useMutation();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    courseId: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      await submitEnquiry.mutateAsync({
        name: form.name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        courseId: form.courseId ? parseInt(form.courseId) : undefined,
        message: form.message || undefined,
        source: "website",
      });
      setSubmitted(true);
      toast.success("Enquiry submitted successfully!");
    } catch {
      toast.error("Failed to submit enquiry. Please try again.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const contactStructuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "HI-TECH Academy",
    "description": "Leading IT training institute offering 50+ courses with placement assistance",
    "telephone": "+91-9876543210",
    "email": "info@hitechacademy.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Tech Park, Main Road",
      "addressLocality": "City",
      "postalCode": "600001",
      "addressCountry": "IN",
    },
    "openingHours": "Mo-Sa 09:00-18:00",
    "url": "https://hitechacademy.org/contact",
  };

  return (
    <PublicLayout>
      <SEOHead
        title="Contact HI-TECH Academy - Enquire About Courses | Admissions Open"
        description="Contact HI-TECH Academy for course enquiries, admissions, and career counseling. Visit us at our campus or call +91 9876543210. Submit your enquiry online and our team will respond within 24 hours."
        canonical="https://hitechacademy.org/contact"
        structuredData={contactStructuredData}
      />
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 to-primary/10 py-16 lg:py-20">
        <div className="container text-center">
          <h1 className="font-heading text-3xl lg:text-4xl font-bold text-foreground mb-4">Contact Us</h1>
          <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Have questions? We would love to hear from you. Send us a message and we will respond as soon as possible.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="space-y-6">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Get In Touch</h2>

              {[
                { icon: MapPin, title: "Address", desc: "123 Tech Park, Main Road, City - 600001" },
                { icon: Phone, title: "Phone", desc: "+91 9876543210" },
                { icon: Mail, title: "Email", desc: "info@hitechacademy.com" },
                { icon: Clock, title: "Working Hours", desc: "Mon - Sat: 9:00 AM - 6:00 PM" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4 p-4 bg-white rounded-xl border">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Enquiry Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border shadow-sm p-6 lg:p-8">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-6">Send Us an Enquiry</h2>

                {submitted ? (
                  <div className="text-center py-12">
                    <CheckCircle2 className="h-16 w-16 text-brand-green mx-auto mb-4" />
                    <h3 className="font-heading text-xl font-semibold text-foreground mb-2">Thank You!</h3>
                    <p className="text-muted-foreground mb-6">
                      Your enquiry has been submitted successfully. We will get back to you soon.
                    </p>
                    <Button onClick={() => { setSubmitted(false); setForm({ name: "", email: "", phone: "", courseId: "", message: "" }); }}>
                      Submit Another Enquiry
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">
                          Full Name <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          placeholder="Enter your name"
                          className="w-full px-3 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="Enter your email"
                          className="w-full px-3 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
                        <input
                          type="tel"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="Enter your phone number"
                          className="w-full px-3 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Interested Course</label>
                        <select
                          name="courseId"
                          value={form.courseId}
                          onChange={handleChange}
                          className="w-full px-3 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                          <option value="">Select a course</option>
                          {courses?.map((c) => (
                            <option key={c.id} value={c.id}>{c.title}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">Message</label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Tell us about your enquiry..."
                        className="w-full px-3 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold shadow-md"
                      disabled={submitEnquiry.isPending}
                    >
                      {submitEnquiry.isPending ? (
                        "Submitting..."
                      ) : (
                        <>
                          <Send className="mr-2 h-4 w-4" /> Submit Enquiry
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
