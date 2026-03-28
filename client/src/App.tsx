import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Public pages
import Home from "./pages/Home";
import About from "./pages/About";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminCourses from "./pages/admin/CoursesManage";
import AdminStudents from "./pages/admin/StudentsManage";
import AdminEnquiries from "./pages/admin/EnquiriesManage";
import AdminGallery from "./pages/admin/GalleryManage";
import AdminStaff from "./pages/admin/StaffManage";
import AdminCredentials from "./pages/admin/CredentialsManage";
import AdminLeaves from "./pages/admin/LeavesManage";
import AdminAnnouncements from "./pages/admin/AnnouncementsManage";
import AdminAttendance from "./pages/admin/AttendanceManage";
import AdminSalary from "./pages/admin/SalaryManage";
import AdminFees from "./pages/admin/FeesManage";
import AdminStaffMembers from "./pages/admin/StaffMembersManage";

// Student pages
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentCourses from "./pages/student/StudentCourses";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentNotifications from "./pages/student/StudentNotifications";
import StudentProfile from "./pages/student/StudentProfile";
import StudentProof from "./pages/student/StudentProof";
import StudentMaterials from "./pages/student/StudentMaterials";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentLeave from "./pages/student/StudentLeave";
import StudentAnnouncements from "./pages/student/StudentAnnouncements";
import StudentMyAttendance from "./pages/student/StudentMyAttendance";

// Teacher pages
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherCourses from "./pages/teacher/TeacherCourses";
import TeacherStudents from "./pages/teacher/TeacherStudents";
import TeacherAttendanceNew from "./pages/teacher/TeacherAttendanceNew";
import TeacherNotifications from "./pages/teacher/TeacherNotifications";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import TeacherContent from "./pages/teacher/TeacherContent";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";
import TeacherLeaveNew from "./pages/teacher/TeacherLeaveNew";
import TeacherAnnouncementsNew from "./pages/teacher/TeacherAnnouncementsNew";
import TeacherSalary from "./pages/teacher/TeacherSalary";
import TeacherMyAttendance from "./pages/teacher/TeacherMyAttendance";

// Staff pages
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffStudents from "./pages/staff/StaffStudents";
import StaffFees from "./pages/staff/StaffFees";
import StaffAttendance from "./pages/staff/StaffAttendance";
import StaffSalary from "./pages/staff/StaffSalary";
import StaffLeave from "./pages/staff/StaffLeave";
import StaffLeaveApprovals from "./pages/staff/StaffLeaveApprovals";
import StaffAnnouncements from "./pages/staff/StaffAnnouncements";
import StaffMyAttendance from "./pages/staff/StaffMyAttendance";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/courses" component={Courses} />
      <Route path="/courses/:slug" component={CourseDetail} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/contact" component={Contact} />

      {/* Shared login page */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/login" component={AdminLogin} />

      {/* Admin dashboard routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/courses" component={AdminCourses} />
      <Route path="/admin/students" component={AdminStudents} />
      <Route path="/admin/enquiries" component={AdminEnquiries} />
      <Route path="/admin/gallery" component={AdminGallery} />
      <Route path="/admin/staff" component={AdminStaff} />
      <Route path="/admin/credentials" component={AdminCredentials} />
      <Route path="/admin/leaves" component={AdminLeaves} />
      <Route path="/admin/announcements" component={AdminAnnouncements} />
      <Route path="/admin/attendance" component={AdminAttendance} />
      <Route path="/admin/salary" component={AdminSalary} />
      <Route path="/admin/fees" component={AdminFees} />
      <Route path="/admin/staff-members" component={AdminStaffMembers} />

      {/* Student dashboard routes */}
      <Route path="/student" component={StudentDashboard} />
      <Route path="/student/courses" component={StudentCourses} />
      <Route path="/student/attendance" component={StudentAttendance} />
      <Route path="/student/proof" component={StudentProof} />
      <Route path="/student/materials" component={StudentMaterials} />
      <Route path="/student/assignments" component={StudentAssignments} />
      <Route path="/student/leave" component={StudentLeave} />
      <Route path="/student/announcements" component={StudentAnnouncements} />
      <Route path="/student/my-attendance" component={StudentMyAttendance} />
      <Route path="/student/notifications" component={StudentNotifications} />
      <Route path="/student/profile" component={StudentProfile} />

      {/* Teacher dashboard routes */}
      <Route path="/teacher" component={TeacherDashboard} />
      <Route path="/teacher/courses" component={TeacherCourses} />
      <Route path="/teacher/students" component={TeacherStudents} />
      <Route path="/teacher/attendance" component={TeacherAttendanceNew} />
      <Route path="/teacher/content" component={TeacherContent} />
      <Route path="/teacher/assignments" component={TeacherAssignments} />
      <Route path="/teacher/salary" component={TeacherSalary} />
      <Route path="/teacher/leave" component={TeacherLeaveNew} />
      <Route path="/teacher/announcements" component={TeacherAnnouncementsNew} />
      <Route path="/teacher/my-attendance" component={TeacherMyAttendance} />
      <Route path="/teacher/notifications" component={TeacherNotifications} />
      <Route path="/teacher/profile" component={TeacherProfile} />

      {/* Staff dashboard routes */}
      <Route path="/staff" component={StaffDashboard} />
      <Route path="/staff/students" component={StaffStudents} />
      <Route path="/staff/fees" component={StaffFees} />
      <Route path="/staff/attendance" component={StaffAttendance} />
      <Route path="/staff/salary" component={StaffSalary} />
      <Route path="/staff/leave" component={StaffLeave} />
      <Route path="/staff/leave-approvals" component={StaffLeaveApprovals} />
      <Route path="/staff/announcements" component={StaffAnnouncements} />
      <Route path="/staff/my-attendance" component={StaffMyAttendance} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
