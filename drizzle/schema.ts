import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, tinyint, longtext, date } from "drizzle-orm/mysql-core";

// ─── Users (Auth / Admin) ────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Course Categories ───────────────────────────────────────────────
export const courseCategories = mysqlTable("course_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  displayOrder: int("displayOrder").default(0),
  isActive: tinyint("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CourseCategory = typeof courseCategories.$inferSelect;

// ─── Courses ─────────────────────────────────────────────────────────
export const courses = mysqlTable("courses", {
  id: int("id").autoincrement().primaryKey(),
  categoryId: int("categoryId"),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull(),
  shortDescription: text("shortDescription"),
  description: longtext("description"),
  duration: varchar("duration", { length: 100 }),
  fee: decimal("fee", { precision: 10, scale: 2 }),
  discountFee: decimal("discountFee", { precision: 10, scale: 2 }),
  image: varchar("image", { length: 500 }),
  syllabus: longtext("syllabus"),
  prerequisites: text("prerequisites"),
  maxStudents: int("maxStudents").default(30),
  isFeatured: tinyint("isFeatured").default(0),
  isActive: tinyint("isActive").default(1),
  displayOrder: int("displayOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Course = typeof courses.$inferSelect;

// ─── Students ────────────────────────────────────────────────────────
export const students = mysqlTable("students", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  dateOfBirth: date("dateOfBirth"),
  gender: varchar("gender", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  courseId: int("courseId"),
  enrollmentDate: date("enrollmentDate"),
  status: mysqlEnum("status", ["active", "inactive", "completed", "dropped"]).default("active"),
  profileImage: varchar("profileImage", { length: 500 }),
  guardianName: varchar("guardianName", { length: 255 }),
  guardianPhone: varchar("guardianPhone", { length: 20 }),
  qualification: varchar("qualification", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Student = typeof students.$inferSelect;

// ─── Enquiries ───────────────────────────────────────────────────────
export const enquiries = mysqlTable("enquiries", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  courseId: int("courseId"),
  message: text("message"),
  status: mysqlEnum("status", ["new", "responded", "closed"]).default("new"),
  adminNotes: text("adminNotes"),
  source: varchar("source", { length: 100 }).default("website"),
  respondedAt: timestamp("respondedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Enquiry = typeof enquiries.$inferSelect;

// ─── Gallery ─────────────────────────────────────────────────────────
export const gallery = mysqlTable("gallery", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("imageUrl", { length: 500 }).notNull(),
  thumbnailUrl: varchar("thumbnailUrl", { length: 500 }),
  category: varchar("category", { length: 100 }),
  displayOrder: int("displayOrder").default(0),
  isActive: tinyint("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GalleryItem = typeof gallery.$inferSelect;

// ─── Payments ────────────────────────────────────────────────────────
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId"),
  courseId: int("courseId"),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  transactionId: varchar("transactionId", { length: 255 }),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "completed", "failed", "refunded"]).default("pending"),
  paymentDate: timestamp("paymentDate"),
  receiptUrl: varchar("receiptUrl", { length: 500 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;

// ─── Notifications ───────────────────────────────────────────────────
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  type: varchar("type", { length: 50 }).default("general"),
  targetAudience: varchar("targetAudience", { length: 50 }).default("all"),
  targetId: int("targetId"),
  targetRole: varchar("targetRole", { length: 50 }),
  isRead: tinyint("isRead").default(0),
  relatedType: varchar("relatedType", { length: 50 }),
  relatedId: int("relatedId"),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;

// ─── Site Settings ───────────────────────────────────────────────────
export const siteSettings = mysqlTable("site_settings", {
  id: int("id").autoincrement().primaryKey(),
  settingKey: varchar("settingKey", { length: 255 }).notNull(),
  settingValue: text("settingValue"),
  settingGroup: varchar("settingGroup", { length: 100 }).default("general"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;

// ─── Teachers ───────────────────────────────────────────────────────
export const teachers = mysqlTable("teachers", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  specialization: varchar("specialization", { length: 255 }),
  qualification: varchar("qualification", { length: 255 }),
  experience: varchar("experience", { length: 100 }),
  bio: text("bio"),
  profileImage: varchar("profileImage", { length: 500 }),
  department: varchar("department", { length: 255 }),
  staffType: mysqlEnum("staffType", ["teaching", "technical", "management"]).default("teaching"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Teacher = typeof teachers.$inferSelect;

// ─── Teacher-Course Assignments ─────────────────────────────────────
export const teacherCourses = mysqlTable("teacher_courses", {
  id: int("id").autoincrement().primaryKey(),
  teacherId: int("teacherId").notNull(),
  courseId: int("courseId").notNull(),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
});

export type TeacherCourse = typeof teacherCourses.$inferSelect;

// ─── Student Attendance ─────────────────────────────────────────────
export const attendance = mysqlTable("attendance", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  courseId: int("courseId").notNull(),
  teacherId: int("teacherId"),
  date: date("date").notNull(),
  status: mysqlEnum("status", ["present", "absent", "late"]).default("present"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Attendance = typeof attendance.$inferSelect;

// ─── Staff Attendance ───────────────────────────────────────────────
export const staffAttendance = mysqlTable("staff_attendance", {
  id: int("id").autoincrement().primaryKey(),
  teacherId: int("teacherId").notNull(),
  date: date("date").notNull(),
  status: mysqlEnum("status", ["present", "absent", "late", "half_day"]).default("present"),
  checkInTime: varchar("checkInTime", { length: 20 }),
  checkOutTime: varchar("checkOutTime", { length: 20 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StaffAttendance = typeof staffAttendance.$inferSelect;

// ─── Attendance Proofs (Student uploads) ────────────────────────────
export const attendanceProofs = mysqlTable("attendance_proofs", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  courseId: int("courseId"),
  date: date("date").notNull(),
  imageUrl: varchar("imageUrl", { length: 500 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["pending", "verified", "rejected"]).default("pending"),
  verifiedBy: int("verifiedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AttendanceProof = typeof attendanceProofs.$inferSelect;

// ─── Leave Requests ─────────────────────────────────────────────────
export const leaveRequests = mysqlTable("leave_requests", {
  id: int("id").autoincrement().primaryKey(),
  applicantType: mysqlEnum("applicantType", ["student", "teacher", "staff"]).notNull(),
  applicantId: int("applicantId").notNull(),
  leaveType: mysqlEnum("leaveType", ["sick", "personal", "emergency", "vacation", "other"]).default("personal"),
  startDate: date("startDate").notNull(),
  endDate: date("endDate").notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending"),
  approvedBy: int("approvedBy"),
  approverRole: varchar("approverRole", { length: 50 }),
  approverNotes: text("approverNotes"),
  approvedAt: timestamp("approvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LeaveRequest = typeof leaveRequests.$inferSelect;

// ─── Announcements ──────────────────────────────────────────────────
export const announcements = mysqlTable("announcements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: longtext("content"),
  category: mysqlEnum("category", ["emergency", "event", "general"]).default("general"),
  priority: mysqlEnum("priority", ["high", "medium", "low"]).default("medium"),
  targetAudience: mysqlEnum("targetAudience", ["all", "students", "staff", "admin"]).default("all"),
  createdBy: int("createdBy"),
  createdByRole: varchar("createdByRole", { length: 50 }),
  isActive: tinyint("isActive").default(1),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Announcement = typeof announcements.$inferSelect;

// ─── Class Content (Notes, PPTs, Daily Topics) ──────────────────────
export const classContent = mysqlTable("class_content", {
  id: int("id").autoincrement().primaryKey(),
  courseId: int("courseId").notNull(),
  teacherId: int("teacherId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  contentType: mysqlEnum("contentType", ["notes", "ppt", "pdf", "video", "link", "other"]).default("notes"),
  fileUrl: varchar("fileUrl", { length: 500 }),
  fileName: varchar("fileName", { length: 255 }),
  todaysTopic: text("todaysTopic"),
  tomorrowsTopic: text("tomorrowsTopic"),
  date: date("date"),
  isPublished: tinyint("isPublished").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ClassContent = typeof classContent.$inferSelect;

// ─── Assignments ────────────────────────────────────────────────────
export const assignments = mysqlTable("assignments", {
  id: int("id").autoincrement().primaryKey(),
  courseId: int("courseId").notNull(),
  teacherId: int("teacherId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  fileUrl: varchar("fileUrl", { length: 500 }),
  fileName: varchar("fileName", { length: 255 }),
  dueDate: date("dueDate"),
  maxMarks: int("maxMarks").default(100),
  isActive: tinyint("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Assignment = typeof assignments.$inferSelect;

// ─── Assignment Submissions ─────────────────────────────────────────
export const assignmentSubmissions = mysqlTable("assignment_submissions", {
  id: int("id").autoincrement().primaryKey(),
  assignmentId: int("assignmentId").notNull(),
  studentId: int("studentId").notNull(),
  fileUrl: varchar("fileUrl", { length: 500 }),
  fileName: varchar("fileName", { length: 255 }),
  notes: text("notes"),
  marks: int("marks"),
  feedback: text("feedback"),
  status: mysqlEnum("status", ["submitted", "graded", "late", "resubmit"]).default("submitted"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  gradedAt: timestamp("gradedAt"),
  gradedBy: int("gradedBy"),
});

export type AssignmentSubmission = typeof assignmentSubmissions.$inferSelect;

// ─── Login Credentials (RBAC: admin / teacher / student) ────────────
export const adminCredentials = mysqlTable("admin_credentials", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["admin", "teacher", "student", "staff"]).default("admin").notNull(),
  referenceId: int("referenceId"),
  userId: int("userId"),
  displayName: varchar("displayName", { length: 255 }),
  isActive: tinyint("isActive").default(1),
  lastLoginAt: timestamp("lastLoginAt"),
  failedAttempts: int("failedAttempts").default(0),
  lockedUntil: timestamp("lockedUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminCredential = typeof adminCredentials.$inferSelect;

// ─── Staff Members (Non-teaching staff: office, admin, technical) ──
export const staffMembers = mysqlTable("staff_members", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  designation: varchar("designation", { length: 255 }),
  department: varchar("department", { length: 255 }),
  qualification: varchar("qualification", { length: 255 }),
  experience: varchar("experience", { length: 100 }),
  dateOfJoining: date("dateOfJoining"),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  profileImage: varchar("profileImage", { length: 500 }),
  staffType: mysqlEnum("staffType", ["technical", "management", "administrative", "support"]).default("administrative"),
  assignedCourseIds: text("assignedCourseIds"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StaffMember = typeof staffMembers.$inferSelect;

// ─── Salary Records ────────────────────────────────────────────────
export const salaryRecords = mysqlTable("salary_records", {
  id: int("id").autoincrement().primaryKey(),
  employeeType: mysqlEnum("employeeType", ["teacher", "staff"]).notNull(),
  employeeId: int("employeeId").notNull(),
  month: int("month").notNull(),
  year: int("year").notNull(),
  basicSalary: decimal("basicSalary", { precision: 10, scale: 2 }).notNull(),
  hra: decimal("hra", { precision: 10, scale: 2 }).default("0"),
  da: decimal("da", { precision: 10, scale: 2 }).default("0"),
  ta: decimal("ta", { precision: 10, scale: 2 }).default("0"),
  otherAllowances: decimal("otherAllowances", { precision: 10, scale: 2 }).default("0"),
  pf: decimal("pf", { precision: 10, scale: 2 }).default("0"),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0"),
  otherDeductions: decimal("otherDeductions", { precision: 10, scale: 2 }).default("0"),
  netSalary: decimal("netSalary", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["draft", "generated", "paid"]).default("draft"),
  paidDate: date("paidDate"),
  payslipUrl: varchar("payslipUrl", { length: 500 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SalaryRecord = typeof salaryRecords.$inferSelect;

// ─── Student Fees ──────────────────────────────────────────────────
export const studentFees = mysqlTable("student_fees", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  courseId: int("courseId"),
  totalFee: decimal("totalFee", { precision: 10, scale: 2 }).notNull(),
  discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
  paidAmount: decimal("paidAmount", { precision: 10, scale: 2 }).default("0"),
  pendingAmount: decimal("pendingAmount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "partial", "paid", "overdue"]).default("pending"),
  dueDate: date("dueDate"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StudentFee = typeof studentFees.$inferSelect;

// ─── Fee Payments (Individual transactions) ────────────────────────
export const feePayments = mysqlTable("fee_payments", {
  id: int("id").autoincrement().primaryKey(),
  studentFeeId: int("studentFeeId").notNull(),
  studentId: int("studentId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "upi", "bank_transfer", "card", "cheque", "other"]).default("cash"),
  transactionId: varchar("transactionId", { length: 255 }),
  receiptNumber: varchar("receiptNumber", { length: 100 }),
  paymentDate: date("paymentDate").notNull(),
  receivedBy: varchar("receivedBy", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FeePayment = typeof feePayments.$inferSelect;
