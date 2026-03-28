# HI-TECH Academy - Project TODO

## Database & Backend
- [x] Database schema (course_categories, courses, students, enquiries, gallery, payments, notifications, site_settings)
- [x] Seed data (categories, sample courses, admin user, sample enquiries, sample students)
- [x] tRPC routers for public API (courses, categories, gallery, enquiries, site settings)
- [x] tRPC routers for admin API (course CRUD, student CRUD, enquiry management, gallery CRUD, dashboard stats)
- [x] File upload support via S3 storage

## Public Website
- [x] Global layout (Navbar + Footer)
- [x] Home page (hero banner, highlights, why choose section, stats, course categories, featured courses, CTA)
- [x] About page (mission, vision, team, history)
- [x] Courses page (listing with category filter, search)
- [x] Course Detail page (full info, syllabus, enquiry CTA)
- [x] Gallery page (image grid with lightbox)
- [x] Contact page (enquiry form, contact info, map placeholder)

## Admin Dashboard
- [x] Admin authentication & role-based access
- [x] Dashboard overview (stats cards, enquiry trend chart, course distribution chart, recent tables)
- [x] Course management (CRUD with search, filter, image upload)
- [x] Student management (CRUD with search, course enrollment)
- [x] Enquiry management (view, status update, admin notes)
- [x] Gallery management (upload, edit, delete, reorder)

## Quality & Polish
- [x] Responsive design (mobile-first)
- [x] Professional color scheme and typography
- [x] Vitest tests for API endpoints (30 tests passing)
- [x] Final verification and checkpoint

## Unified All-in-One Preview
- [x] Ensure all public pages (Home, About, Courses, CourseDetail, Gallery, Contact) are accessible from single URL
- [x] Ensure admin dashboard (Dashboard, Courses, Students, Enquiries, Gallery) is accessible from /admin routes
- [x] Add seamless navigation between public site and admin dashboard
- [x] Verify all pages load correctly in single preview

## SEO Audit & Optimization
- [x] Crawl all website pages and analyze on-page SEO
- [x] Analyze technical SEO (speed, mobile, URL structure, sitemap, robots.txt)
- [x] Research competitors and keyword strategy
- [x] Implement critical SEO fixes (meta tags, structured data, sitemap, robots.txt)
- [x] Compile comprehensive SEO audit report

## Bug Fixes
- [x] Fix React hooks ordering error in CourseDetail component ("Rendered more hooks than during the previous render")

## Admin Login System
- [x] Create backend admin login endpoint with password hashing (bcrypt)
- [x] Create admin credentials seeding (default admin user)
- [x] Build dedicated admin login page with masked password input
- [x] Protect all /admin routes - redirect to login if not authenticated
- [x] Show error message for invalid credentials
- [x] Add session handling (JWT cookie) so admin stays logged in
- [x] Prevent direct URL access to admin panel without login
- [x] Add logout functionality from admin dashboard
- [x] Account lockout after 5 failed login attempts
- [x] Password show/hide toggle on login form

## Role-Based Access Control (RBAC) - Student & Teacher Dashboards
- [x] Add 'role' field to admin_credentials table (admin/student/teacher)
- [x] Add teachers table to database schema
- [x] Update login endpoint to return role and route accordingly
- [x] Update login page to route users to correct dashboard based on role
- [x] Seed sample teacher and student credentials
- [x] Build Student Dashboard layout with sidebar navigation
- [x] Student Dashboard: My Courses page (view enrolled courses)
- [x] Student Dashboard: My Profile page (view/edit profile)
- [x] Student Dashboard: Notifications page
- [x] Student Dashboard: Attendance page
- [x] Build Teacher Dashboard layout with sidebar navigation
- [x] Teacher Dashboard: My Courses page (view assigned courses)
- [x] Teacher Dashboard: Students page (view students in assigned courses)
- [x] Teacher Dashboard: My Profile page
- [x] Teacher Dashboard: Attendance page
- [x] Protect /student/* routes for student role only
- [x] Protect /teacher/* routes for teacher role only
- [x] Protect /admin/* routes for admin role only
- [x] Update App.tsx with all new routes
- [x] Write tests for RBAC login and role routing

## Bug Fixes - RBAC
- [x] Fix login redirect: read role from data.admin.role instead of data.role
- [x] Fix AdminLayout: redirect teacher/student users to their own dashboards
- [x] Fix field name mismatch: courseTitle vs courseName in student pages

## Full School/College Management System Upgrade

### Database Schema Updates
- [x] Add leave_requests table (for students and staff)
- [x] Add announcements table (emergency, events, general)
- [x] Add class_content table (PPTs, notes, daily topics)
- [x] Add assignments table (teacher gives, student submits)
- [x] Add assignment_submissions table
- [x] Add attendance_proofs table (student image uploads)
- [x] Add staff_attendance table
- [x] Enhance notifications table for leave/announcement notifications
- [x] Run migrations (pnpm db:push)

### Backend API (tRPC Routers)
- [x] Leave management routers (apply, approve/reject, list)
- [x] Announcement routers (create, list by category, mark read)
- [x] Class content routers (upload, list by course, daily topics)
- [x] Assignment routers (create, list, submit, view submissions)
- [x] Attendance proof upload router
- [x] Staff attendance router
- [x] Admin user management router (create/manage credentials)
- [x] Enhanced notification router (leave notifications, WhatsApp mock)
- [x] File upload router (images, PDFs, PPTs via REST /api/upload)

### Admin Dashboard
- [x] Admin: User management page (manage all student & staff credentials)
- [x] Admin: Leave approval page (approve/reject leave requests)
- [x] Admin: Attendance overview page (student + staff attendance)
- [x] Admin: Announcements management page (create/edit/delete)
- [x] Admin: Content monitoring page (view uploaded notes, PPTs, assignments)
- [x] Admin: Update sidebar navigation with new menu items

### Staff/Teacher Dashboard
- [x] Staff: Upload class content page (PPT, Notes with file upload)
- [x] Staff: Daily topics page (today's topic + tomorrow's topic)
- [x] Staff: Assignments page (create assignments, view submissions)
- [x] Staff: Leave application page (apply for leave)
- [x] Staff: Notifications page (leave status, announcements)
- [x] Staff: Update sidebar navigation with new menu items

### Student Dashboard
- [x] Student: Attendance proof upload page (image upload)
- [x] Student: Assignment submission page (view + submit)
- [x] Student: Leave application page (apply in advance)
- [x] Student: Class materials page (view notes, PPTs, assignments)
- [x] Student: Announcements page (view by category)
- [x] Student: Notifications page (leave status, announcements)
- [x] Student: Update sidebar navigation with new menu items

### Authentication Updates
- [x] Separate Admin Login (admin only)
- [x] Common Login page for Students and Staff (tabbed login with Admin/Teacher/Student)
- [x] Update login routing logic

### Notification System
- [x] In-app notification system for leave approvals
- [x] Mock WhatsApp notification integration (in-app notification on leave approve/reject)
- [x] Announcement notification broadcast

### Testing & Polish
- [x] Write vitest tests for new API endpoints (30 new tests, 72 total passing)
- [x] Responsive design verification
- [x] Final checkpoint

## Public Navbar Login Button
- [x] Add "Login" button next to "Admin Panel" on public website navbar
- [x] Create login modal/dialog with role tabs (Student, Teacher/Staff)
- [x] Connect login modal to existing authentication API
- [x] Redirect to correct dashboard after successful login from modal

## Admin Login Page Cleanup
- [x] Remove Teacher and Student tabs from /admin/login page (admin-only login)
- [x] Update demo credentials section to show only admin credentials
- [x] Block non-admin roles from logging in via admin panel
- [x] Add note directing students/staff to use main website Login button

## Bug Fix - Admin Login Error
- [x] Fix "Invalid username or password" error on /admin/login page (reset password hash in database)

## Bug Fix - Teacher/Student Login Error
- [x] Reset all teacher and student password hashes in database

## Staff & Teacher Dashboard System (Major Upgrade)

### Database Schema
- [x] Add salary_records table (monthly salary records for staff and teachers)
- [x] Add student_fees table (student fee records - total, paid, pending)
- [x] Add fee_payments table (individual fee payment transactions)
- [x] Add staff_members table (separate from teachers - office/admin staff)
- [x] Update admin_credentials to support 'staff' role type
- [x] Add staffType column to staff_members
- [x] Run migrations

### Backend API
- [x] Salary management routers (view salary, generate payslip, download PDF)
- [x] Fee management routers (view fees by student/class, payment tracking)
- [x] Enhanced attendance routers (present/absent count per class, student names)
- [x] Staff-specific routers (view students, fees, attendance summary)
- [x] PDF payslip generation endpoint
- [x] Admin salary management (set/update salaries, generate payslips)
- [x] Admin fee management (set fees, record payments)

### Staff Dashboard UI
- [x] Staff: View student details for assigned classes
- [x] Staff: View fees details (total, pending, paid per student)
- [x] Staff: View attendance summary of students
- [x] Staff: View leave details and status
- [x] Staff: View announcements
- [x] Staff: View own salary details
- [x] Staff: Download salary payslip PDF
- [x] Staff: Apply for leave
- [x] Staff: Leave approvals page
- [x] Staff: Sidebar navigation with all features

### Teacher Dashboard UI
- [x] Teacher: View own salary details
- [x] Teacher: Download salary payslip PDF
- [x] Teacher: Enhanced attendance (present/absent count, student names per class)
- [x] Teacher: Apply for leave
- [x] Teacher: View announcements
- [x] Teacher: Sidebar navigation update with Salary link

### Login & Auth
- [x] Separate Staff login tab in login modal (3 tabs: Student, Staff, Teacher)
- [x] Role-based access control (staff vs teacher vs student vs admin)
- [x] Admin: Create/manage staff credentials
- [x] Staff login redirect to /staff dashboard

### Admin Management
- [x] Admin: Salary management page (set salaries, generate payslips)
- [x] Admin: Fee management page (set fees, record payments, view reports)
- [x] Admin: Staff member management page
- [x] Admin: Sidebar updated with Salary, Fees, Staff Members links

### Reports & PDF
- [x] PDF payslip generation with salary breakdown
- [x] Salary summary cards (latest net, YTD total)
- [x] Fee summary cards (total, paid, pending, discount)

### Testing
- [x] All 72 existing tests passing
- [x] Verified staff login flow in browser
- [x] Verified teacher salary page in browser
- [x] Verified admin dashboard with new pages

## Staff Dashboard Redesign - Student-Centric View
- [x] Remove separate "Fees" menu from Staff sidebar
- [x] Redesign StaffStudents page: clicking a student shows their full details (fees, attendance, pending info)
- [x] Add student detail panel/view with tabs for Overview, Fees, Attendance, Leave
- [x] Add studentDetail backend endpoint to staffDashboard router
- [x] Summary cards showing Total Fee, Paid, Pending, Attendance % for selected student

## Separate Attendance for Staff, Teacher, Student
- [x] Staff: Add "My Attendance" page showing personal attendance records, percentage, history
- [x] Teacher: Add "My Attendance" page showing personal attendance records, percentage, history
- [x] Student: Add "My Attendance" page showing personal attendance records, percentage, history
- [x] Backend: Add personal attendance endpoints for each role
- [x] Update sidebar navigation for all three dashboards with "My Attendance" link

## Bug Fix - Admin Staff Members Page SQL Error
- [x] Fix salary_records SQL query failing due to column name mismatches with teachers/staff_members tables

## GitHub Push
- [ ] Push application code to KAKIDASAN/SchoolManagemantApplication repository
