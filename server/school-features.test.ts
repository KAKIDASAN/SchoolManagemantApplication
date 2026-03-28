import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock jose (the app uses jose, not jsonwebtoken)
vi.mock("jose", () => ({
  SignJWT: vi.fn().mockImplementation(() => ({
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    sign: vi.fn().mockResolvedValue("mock_jwt_token"),
  })),
  jwtVerify: vi.fn().mockImplementation(async (token: string) => {
    if (token === "admin_token") return { payload: { adminId: 1, username: "admin", displayName: "Administrator", role: "admin" } };
    if (token === "teacher_token") return { payload: { adminId: 30005, username: "teacher1", displayName: "Demo Teacher", role: "teacher" } };
    if (token === "student_token") return { payload: { adminId: 30006, username: "student1", displayName: "Demo Student", role: "student" } };
    throw new Error("Invalid token");
  }),
}));

// Mock bcrypt
vi.mock("bcrypt", () => ({
  default: {
    compare: vi.fn().mockResolvedValue(true),
    hash: vi.fn().mockResolvedValue("hashed_password"),
  },
}));

// Mock the database module
vi.mock("./db", () => ({
  getAdminByUsername: vi.fn().mockImplementation((username: string) => {
    if (username === "admin") return Promise.resolve({ id: 1, username: "admin", passwordHash: "admin_hash", role: "admin", isActive: true, failedAttempts: 0, lockedUntil: null, displayName: "Administrator", referenceId: null });
    if (username === "teacher1") return Promise.resolve({ id: 30005, username: "teacher1", passwordHash: "teacher_hash", role: "teacher", isActive: true, failedAttempts: 0, lockedUntil: null, displayName: "Demo Teacher", referenceId: 1 });
    if (username === "student1") return Promise.resolve({ id: 30006, username: "student1", passwordHash: "student_hash", role: "student", isActive: true, failedAttempts: 0, lockedUntil: null, displayName: "Demo Student", referenceId: 1 });
    return Promise.resolve(null);
  }),
  verifyAdminPassword: vi.fn().mockImplementation((username: string, password: string) => {
    if (username === "admin" && password === "admin123") return Promise.resolve({ valid: true, admin: { id: 1, username: "admin", role: "admin", isActive: true, displayName: "Administrator", referenceId: null } });
    if (username === "teacher1" && password === "teacher123") return Promise.resolve({ valid: true, admin: { id: 30005, username: "teacher1", role: "teacher", isActive: true, displayName: "Demo Teacher", referenceId: 1 } });
    if (username === "student1" && password === "student123") return Promise.resolve({ valid: true, admin: { id: 30006, username: "student1", role: "student", isActive: true, displayName: "Demo Student", referenceId: 1 } });
    return Promise.resolve({ valid: false, admin: null, error: "Invalid" });
  }),
  updateAdminLoginAttempt: vi.fn().mockResolvedValue(undefined),
  changeAdminPassword: vi.fn().mockResolvedValue(undefined),
  getTeacherById: vi.fn().mockResolvedValue({ id: 1, firstName: "Rajesh", lastName: "Verma", specialization: "Web Dev", qualification: "M.Tech", email: "rajesh@test.com", status: "active" }),
  getStudentWithCourse: vi.fn().mockResolvedValue({ id: 1, firstName: "Rahul", lastName: "Kumar", email: "rahul@test.com", courseTitle: "Full Stack Web Dev", status: "active" }),
  getTeacherCourses: vi.fn().mockResolvedValue([{ id: 1, courseTitle: "Full Stack Web Dev", courseSlug: "web-dev" }]),
  getStudentAttendance: vi.fn().mockResolvedValue([]),
  getStudentNotifications: vi.fn().mockResolvedValue([]),
  getTeacherNotifications: vi.fn().mockResolvedValue([]),
  getStudentsForTeacher: vi.fn().mockResolvedValue([]),
  getAttendanceByCourseDateRange: vi.fn().mockResolvedValue([]),
  markAttendance: vi.fn().mockResolvedValue(1),
  getStudentsByCourse: vi.fn().mockResolvedValue([]),
  getLeaveRequests: vi.fn().mockResolvedValue([]),
  getAllLeaveRequests: vi.fn().mockResolvedValue([{ id: 1, applicantType: "student", applicantId: 1, leaveType: "sick", startDate: "2026-03-25", endDate: "2026-03-26", reason: "Fever", status: "pending" }]),
  createLeaveRequest: vi.fn().mockResolvedValue(1),
  updateLeaveRequest: vi.fn().mockResolvedValue(undefined),
  deleteLeaveRequest: vi.fn().mockResolvedValue(undefined),
  createNotification: vi.fn().mockResolvedValue(1),
  markNotificationRead: vi.fn().mockResolvedValue(undefined),
  getAllAnnouncements: vi.fn().mockResolvedValue([{ id: 1, title: "School Closed", content: "Due to weather", category: "emergency", audience: "all", priority: "high", createdAt: Date.now() }]),
  createAnnouncement: vi.fn().mockResolvedValue(1),
  updateAnnouncement: vi.fn().mockResolvedValue(undefined),
  deleteAnnouncement: vi.fn().mockResolvedValue(undefined),
  getClassContentByTeacher: vi.fn().mockResolvedValue([{ id: 1, title: "Intro to React", contentType: "notes", todaysTopic: "JSX", tomorrowsTopic: "Components" }]),
  getStudentClassContent: vi.fn().mockResolvedValue([]),
  getAllClassContent: vi.fn().mockResolvedValue([]),
  createClassContent: vi.fn().mockResolvedValue(1),
  updateClassContent: vi.fn().mockResolvedValue(undefined),
  deleteClassContent: vi.fn().mockResolvedValue(undefined),
  getAssignmentsByTeacher: vi.fn().mockResolvedValue([{ id: 1, title: "Build a React App", courseId: 1, dueDate: "2026-04-01", maxMarks: 100 }]),
  getStudentAssignments: vi.fn().mockResolvedValue([]),
  createAssignment: vi.fn().mockResolvedValue(1),
  updateAssignment: vi.fn().mockResolvedValue(undefined),
  deleteAssignment: vi.fn().mockResolvedValue(undefined),
  getSubmissionsByAssignment: vi.fn().mockResolvedValue([]),
  getSubmissionsByStudent: vi.fn().mockResolvedValue([]),
  createSubmission: vi.fn().mockResolvedValue(1),
  gradeSubmission: vi.fn().mockResolvedValue(undefined),
  getAttendanceProofs: vi.fn().mockResolvedValue([]),
  createAttendanceProof: vi.fn().mockResolvedValue(1),
  updateAttendanceProof: vi.fn().mockResolvedValue(undefined),
  markStaffAttendance: vi.fn().mockResolvedValue(1),
  getStaffAttendanceRecords: vi.fn().mockResolvedValue([]),
  getAllAttendanceRecords: vi.fn().mockResolvedValue([]),
  getAllCredentials: vi.fn().mockResolvedValue([]),
  createAdminCredential: vi.fn().mockResolvedValue(1),
  updateCredential: vi.fn().mockResolvedValue(undefined),
  deleteCredential: vi.fn().mockResolvedValue(undefined),
  getDashboardStats: vi.fn().mockResolvedValue({ totalStudents: 10, totalCourses: 5, totalTeachers: 3, totalEnquiries: 8, pendingLeaves: 2, totalAnnouncements: 4 }),
  getEnquiryTrend: vi.fn().mockResolvedValue([]),
  getCourseDistribution: vi.fn().mockResolvedValue([]),
  getRecentEnquiries: vi.fn().mockResolvedValue([]),
  getRecentStudents: vi.fn().mockResolvedValue([]),
  getAllCategories: vi.fn().mockResolvedValue([]),
  getPublicCourses: vi.fn().mockResolvedValue([]),
  getFeaturedCourses: vi.fn().mockResolvedValue([]),
  getCourseBySlug: vi.fn().mockResolvedValue(null),
  getPublicGallery: vi.fn().mockResolvedValue([]),
  createEnquiry: vi.fn().mockResolvedValue(1),
  getAllCourses: vi.fn().mockResolvedValue([]),
  createCourse: vi.fn().mockResolvedValue(1),
  updateCourse: vi.fn().mockResolvedValue(undefined),
  deleteCourse: vi.fn().mockResolvedValue(undefined),
  getAllStudents: vi.fn().mockResolvedValue([]),
  createStudent: vi.fn().mockResolvedValue(1),
  updateStudent: vi.fn().mockResolvedValue(undefined),
  deleteStudent: vi.fn().mockResolvedValue(undefined),
  getAllEnquiries: vi.fn().mockResolvedValue([]),
  updateEnquiry: vi.fn().mockResolvedValue(undefined),
  deleteEnquiry: vi.fn().mockResolvedValue(undefined),
  getAllGallery: vi.fn().mockResolvedValue([]),
  createGalleryItem: vi.fn().mockResolvedValue(1),
  updateGalleryItem: vi.fn().mockResolvedValue(undefined),
  deleteGalleryItem: vi.fn().mockResolvedValue(undefined),
  getAllTeachers: vi.fn().mockResolvedValue([]),
  createTeacher: vi.fn().mockResolvedValue(1),
  updateTeacher: vi.fn().mockResolvedValue(undefined),
  deleteTeacher: vi.fn().mockResolvedValue(undefined),
  assignTeacherToCourse: vi.fn().mockResolvedValue(1),
  removeTeacherFromCourse: vi.fn().mockResolvedValue(undefined),
  getCourseById: vi.fn().mockResolvedValue(null),
  getStudentById: vi.fn().mockResolvedValue(null),
  getEnquiryById: vi.fn().mockResolvedValue(null),
  getSiteSettings: vi.fn().mockResolvedValue(null),
  seedInitialData: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "https://cdn.example.com/file.jpg" }),
}));

// Context with cookie-based auth (for custom admin_session cookie endpoints)
function createCookieContext(cookieHeader?: string): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: cookieHeader ? { cookie: cookieHeader } : {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
      cookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

// Context with Manus OAuth user (for adminProcedure-based endpoints)
function createAdminContext(): TrpcContext {
  return {
    user: { id: 1, openId: "admin-open-id", name: "Admin", role: "admin", avatarUrl: null, createdAt: new Date() } as any,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
      cookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

// ─── Student Leave Management ──────────────────────────────────────

describe("Student Leave Management", () => {
  it("student can view their leave requests", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myLeaves();
    expect(Array.isArray(result)).toBe(true);
  });

  it("student can apply for leave", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.applyLeave({
      leaveType: "sick",
      startDate: "2026-04-01",
      endDate: "2026-04-02",
      reason: "Not feeling well",
    });
    expect(result).toHaveProperty("success", true);
  });

  it("student can delete a pending leave", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.deleteLeave({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });

  it("unauthenticated user cannot apply for leave", async () => {
    const ctx = createCookieContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.studentDashboard.applyLeave({
      leaveType: "sick", startDate: "2026-04-01", endDate: "2026-04-02",
    })).rejects.toThrow();
  });
});

// ─── Teacher Leave Management ──────────────────────────────────────

describe("Teacher Leave Management", () => {
  it("teacher can view their leave requests", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.myLeaves();
    expect(Array.isArray(result)).toBe(true);
  });

  it("teacher can apply for leave", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.applyLeave({
      leaveType: "personal",
      startDate: "2026-04-05",
      endDate: "2026-04-06",
      reason: "Family event",
    });
    expect(result).toHaveProperty("success", true);
  });
});

// ─── Admin Leave Management (uses adminProcedure = Manus OAuth) ────

describe("Admin Leave Management", () => {
  it("admin can view all leave requests", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminLeaves.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can approve a leave request", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminLeaves.approve({ id: 1, notes: "Approved" });
    expect(result).toHaveProperty("success", true);
  });

  it("admin can reject a leave request", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminLeaves.reject({ id: 1, notes: "Denied" });
    expect(result).toHaveProperty("success", true);
  });

  it("admin can delete a leave request", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminLeaves.delete({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

// ─── Admin Announcements (uses adminProcedure) ─────────────────────

describe("Admin Announcements", () => {
  it("admin can create an announcement", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminAnnouncements.create({
      title: "School Holiday",
      content: "School will be closed on Friday",
      category: "general",
      audience: "all",
      priority: "medium",
    });
    expect(result).toHaveProperty("success", true);
  });

  it("admin can list all announcements", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminAnnouncements.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can delete an announcement", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminAnnouncements.delete({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

// ─── Shared Announcements ──────────────────────────────────────────

describe("Shared Announcements", () => {
  it("student can view announcements", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.announcements();
    expect(Array.isArray(result)).toBe(true);
  });

  it("teacher can view announcements", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.announcements();
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── Class Content ─────────────────────────────────────────────────

describe("Class Content", () => {
  it("teacher can view their uploaded content", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.myContent();
    expect(Array.isArray(result)).toBe(true);
  });

  it("teacher can upload new content", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.uploadContent({
      courseId: 1,
      title: "React Hooks Deep Dive",
      contentType: "notes",
      todaysTopic: "useState & useEffect",
      tomorrowsTopic: "Custom Hooks",
    });
    expect(result).toHaveProperty("success", true);
  });

  it("student can view class materials", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.classMaterials();
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── Assignments ───────────────────────────────────────────────────

describe("Assignments", () => {
  it("teacher can view their assignments", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.myAssignments();
    expect(Array.isArray(result)).toBe(true);
  });

  it("teacher can create an assignment", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.createAssignment({
      courseId: 1,
      title: "Build a Todo App",
      description: "Create a React todo application",
      dueDate: "2026-04-15",
      maxMarks: 50,
    });
    expect(result).toHaveProperty("success", true);
  });

  it("student can view their assignments", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myAssignments();
    expect(Array.isArray(result)).toBe(true);
  });

  it("student can submit an assignment", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.submitAssignment({
      assignmentId: 1,
      notes: "Here is my submission",
    });
    expect(result).toHaveProperty("success", true);
  });

  it("student can view their submissions", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.mySubmissions();
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── Attendance Proof ──────────────────────────────────────────────

describe("Attendance Proof", () => {
  it("student can view their attendance proofs", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myProofs();
    expect(Array.isArray(result)).toBe(true);
  });

  it("student can upload attendance proof", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.uploadProof({
      imageUrl: "https://cdn.example.com/proof.jpg",
      date: "2026-03-25",
      description: "Present in class",
    });
    expect(result).toHaveProperty("success", true);
  });
});

// ─── Admin Dashboard Stats (uses adminProcedure) ───────────────────

describe("Admin Dashboard Stats", () => {
  it("admin can view dashboard stats", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.dashboard.stats();
    expect(result).toHaveProperty("totalStudents");
    expect(result).toHaveProperty("totalCourses");
  });
});

// ─── Notifications ─────────────────────────────────────────────────

describe("Notifications", () => {
  it("student can view notifications", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.notifications();
    expect(Array.isArray(result)).toBe(true);
  });

  it("can mark notification as read", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notificationActions.markRead({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

// ─── Admin Credentials (uses adminProcedure) ───────────────────────

describe("Admin Credentials Management", () => {
  it("admin can list all credentials", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminCredentials.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can create a credential", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.adminCredentials.create({
      username: "newteacher",
      password: "password123",
      role: "teacher",
      displayName: "New Teacher",
    });
    expect(result).toHaveProperty("success", true);
  });
});
