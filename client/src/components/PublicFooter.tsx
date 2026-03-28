import { Link } from "wouter";
import { GraduationCap, Phone, Mail, MapPin } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-[oklch(0.18_0.02_280)] text-gray-300">
      <div className="container py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="leading-tight">
                <span className="font-heading font-bold text-lg text-white block leading-none">HI-TECH</span>
                <span className="text-[10px] font-medium tracking-widest text-gray-400 uppercase">Academy</span>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Industry-focused training institute with 26+ years of experience in delivering job-oriented courses and assured placement assistance.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { label: "Home", path: "/" },
                { label: "About Us", path: "/about" },
                { label: "Courses", path: "/courses" },
                { label: "Gallery", path: "/gallery" },
                { label: "Contact Us", path: "/contact" },
                { label: "Admin Dashboard", path: "/admin/login" },
              ].map((link) => (
                <li key={link.path}>
                  <Link href={link.path} className="text-sm text-gray-400 hover:text-brand-orange transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Courses */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-4">Popular Courses</h3>
            <ul className="space-y-2.5">
              {[
                "Full Stack Web Development",
                "Python Programming",
                "Data Science & ML",
                "3D Animation & VFX",
                "Embedded Systems",
              ].map((course) => (
                <li key={course}>
                  <Link href="/courses" className="text-sm text-gray-400 hover:text-brand-orange transition-colors">
                    {course}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-4">Contact Info</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-brand-orange" />
                123 Tech Park, Main Road, City - 600001
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Phone className="h-4 w-4 shrink-0 text-brand-orange" />
                +91 9876543210
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Mail className="h-4 w-4 shrink-0 text-brand-orange" />
                info@hitechacademy.com
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>&copy; {new Date().getFullYear()} HI-TECH Academy. All rights reserved.</span>
          <span>Designed with care for quality education</span>
        </div>
      </div>
    </footer>
  );
}
