import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock jose
vi.mock("jose", () => ({
  SignJWT: vi.fn().mockImplementation(() => ({
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    sign: vi.fn().mockResolvedValue("mock_jwt_token"),
  })),
  jwtVerify: vi.fn().mockImplementation(async (token: string) => {
    if (token === "teacher_token") return { payload: { adminId: 30005, username: "teacher1", displayName: "Demo Teacher", role: "teacher", referenceId: 1 } };
    if (token === "student_token") return { payload: { adminId: 30006, username: "student1", displayName: "Demo Student", role: "student", referenceId: 1 } };
    if (token === "staff_token") return { payload: { adminId: 60001, username: "staff1", displayName: "Priya Sharma", role: "staff", referenceId: 1 } };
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
  // Teacher attendance (uses getStaffAttendanceRecords with teacherId)
  getStaffAttendanceRecords: vi.fn().mockImplementation(({ teacherId }: { teacherId?: number }) => {
    if (teacherId === 1) {
      return Promise.resolve([
        { id: 1, teacherId: 1, date: "2026-03-01", status: "present", checkInTime: "08:55", checkOutTime: "17:05", notes: null },
        { id: 2, teacherId: 1, date: "2026-03-03", status: "present", checkInTime: "08:50", checkOutTime: "17:10", notes: null },
        { id: 3, teacherId: 1, date: "2026-03-05", status: "absent", checkInTime: null, checkOutTime: null, notes: "Sick leave" },
        { id: 4, teacherId: 1, date: "2026-03-07", status: "late", checkInTime: "09:25", checkOutTime: "17:00", notes: "Traffic delay" },
        { id: 5, teacherId: 1, date: "2026-03-10", status: "half_day", checkInTime: "08:50", checkOutTime: "13:00", notes: "Personal work" },
      ]);
    }
    if (teacherId === -1) {
      return Promise.resolve([
        { id: 10, teacherId: -1, date: "2026-03-01", status: "present", checkInTime: "09:00", checkOutTime: "18:00", notes: null },
        { id: 11, teacherId: -1, date: "2026-03-03", status: "late", checkInTime: "09:30", checkOutTime: "18:00", notes: "Bus delay" },
        { id: 12, teacherId: -1, date: "2026-03-05", status: "absent", checkInTime: null, checkOutTime: null, notes: "Medical" },
      ]);
    }
    return Promise.resolve([]);
  }),

  // Student attendance (uses getStudentAttendance)
  getStudentAttendance: vi.fn().mockImplementation((studentId: number) => {
    if (studentId === 1) {
      return Promise.resolve([
        { id: 1, courseId: 1, date: "2026-03-01", status: "present", notes: null, courseTitle: "Full Stack Web Development" },
        { id: 2, courseId: 1, date: "2026-03-03", status: "present", notes: null, courseTitle: "Full Stack Web Development" },
        { id: 3, courseId: 1, date: "2026-03-05", status: "absent", notes: "Sick leave", courseTitle: "Full Stack Web Development" },
        { id: 4, courseId: 1, date: "2026-03-07", status: "late", notes: "Arrived 15 min late", courseTitle: "Full Stack Web Development" },
        { id: 5, courseId: 2, date: "2026-03-03", status: "present", notes: null, courseTitle: "Python Programming" },
      ]);
    }
    return Promise.resolve([]);
  }),

  // Staff member attendance (uses getStaffMemberAttendance)
  getStaffMemberAttendance: vi.fn().mockImplementation((staffId: number) => {
    if (staffId === 1) {
      return Promise.resolve([
        { id: 20, date: "2026-03-01", status: "present", checkInTime: "09:00", checkOutTime: "18:00", notes: null },
        { id: 21, date: "2026-03-03", status: "present", checkInTime: "08:55", checkOutTime: "18:05", notes: null },
        { id: 22, date: "2026-03-05", status: "late", checkInTime: "09:30", checkOutTime: "18:00", notes: "Bus delay" },
        { id: 23, date: "2026-03-07", status: "absent", checkInTime: null, checkOutTime: null, notes: "Medical" },
        { id: 24, date: "2026-03-10", status: "half_day", checkInTime: "09:00", checkOutTime: "13:00", notes: "Family event" },
      ]);
    }
    return Promise.resolve([]);
  }),

  // Other mocks needed by the router
  getAdminByUsername: vi.fn().mockImplementation((username: string) => {
    if (username === "teacher1") return Promise.resolve({ id: 30005, username: "teacher1", passwordHash: "teacher_hash", role: "teacher", isActive: true, failedAttempts: 0, lockedUntil: null, displayName: "Demo Teacher", referenceId: 1 });
    if (username === "student1") return Promise.resolve({ id: 30006, username: "student1", passwordHash: "student_hash", role: "student", isActive: true, failedAttempts: 0, lockedUntil: null, displayName: "Demo Student", referenceId: 1 });
    if (username === "staff1") return Promise.resolve({ id: 60001, username: "staff1", passwordHash: "staff_hash", role: "staff", isActive: true, failedAttempts: 0, lockedUntil: null, displayName: "Priya Sharma", referenceId: 1 });
    return Promise.resolve(null);
  }),
  verifyAdminPassword: vi.fn().mockResolvedValue({ valid: false, admin: null }),
  updateAdminLoginAttempt: vi.fn().mockResolvedValue(undefined),
  changeAdminPassword: vi.fn().mockResolvedValue(undefined),
  getTeacherById: vi.fn().mockResolvedValue({ id: 1, firstName: "Rajesh", lastName: "Verma", specialization: "Web Dev", qualification: "M.Tech", email: "rajesh@test.com", status: "active" }),
  getStudentWithCourse: vi.fn().mockResolvedValue({ id: 1, firstName: "Rahul", lastName: "Kumar", email: "rahul@test.com", courseTitle: "Full Stack Web Dev", status: "active" }),
  getTeacherCourses: vi.fn().mockResolvedValue([]),
  getStudentNotifications: vi.fn().mockResolvedValue([]),
  getTeacherNotifications: vi.fn().mockResolvedValue([]),
  getStudentsForTeacher: vi.fn().mockResolvedValue([]),
  getAttendanceByCourseDateRange: vi.fn().mockResolvedValue([]),
  markAttendance: vi.fn().mockResolvedValue(1),
  getStudentsByCourse: vi.fn().mockResolvedValue([]),
  getLeaveRequests: vi.fn().mockResolvedValue([]),
  getAllLeaveRequests: vi.fn().mockResolvedValue([]),
  createLeaveRequest: vi.fn().mockResolvedValue(1),
  updateLeaveRequest: vi.fn().mockResolvedValue(undefined),
  deleteLeaveRequest: vi.fn().mockResolvedValue(undefined),
  createNotification: vi.fn().mockResolvedValue(1),
  markNotificationRead: vi.fn().mockResolvedValue(undefined),
  getAllAnnouncements: vi.fn().mockResolvedValue([]),
  createAnnouncement: vi.fn().mockResolvedValue(1),
  updateAnnouncement: vi.fn().mockResolvedValue(undefined),
  deleteAnnouncement: vi.fn().mockResolvedValue(undefined),
  getClassContentByTeacher: vi.fn().mockResolvedValue([]),
  getStudentClassContent: vi.fn().mockResolvedValue([]),
  getAllClassContent: vi.fn().mockResolvedValue([]),
  createClassContent: vi.fn().mockResolvedValue(1),
  updateClassContent: vi.fn().mockResolvedValue(undefined),
  deleteClassContent: vi.fn().mockResolvedValue(undefined),
  getAssignmentsByTeacher: vi.fn().mockResolvedValue([]),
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
  getAllAttendanceRecords: vi.fn().mockResolvedValue([]),
  getAllCredentials: vi.fn().mockResolvedValue([]),
  createAdminCredential: vi.fn().mockResolvedValue(1),
  updateCredential: vi.fn().mockResolvedValue(undefined),
  deleteCredential: vi.fn().mockResolvedValue(undefined),
  getDashboardStats: vi.fn().mockResolvedValue({}),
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
  // Staff dashboard mocks
  getStaffMemberById: vi.fn().mockResolvedValue({ id: 1, firstName: "Priya", lastName: "Sharma", designation: "Office Manager", department: "Administration", status: "active" }),
  getStudentsForStaff: vi.fn().mockResolvedValue([]),
  getStaffAssignedCourses: vi.fn().mockResolvedValue([]),
  getFeesForStaffCourses: vi.fn().mockResolvedValue([]),
  getFeeSummary: vi.fn().mockResolvedValue({ totalFees: 0, totalPaid: 0, totalPending: 0, totalDiscount: 0 }),
  getStaffNotifications: vi.fn().mockResolvedValue([]),
  getStaffLeaveRequests: vi.fn().mockResolvedValue([]),
  getAllStaffMembers: vi.fn().mockResolvedValue([]),
  createStaffMember: vi.fn().mockResolvedValue(1),
  updateStaffMember: vi.fn().mockResolvedValue(undefined),
  deleteStaffMember: vi.fn().mockResolvedValue(undefined),
  getSalaryRecords: vi.fn().mockResolvedValue([]),
  createSalaryRecord: vi.fn().mockResolvedValue(1),
  updateSalaryRecord: vi.fn().mockResolvedValue(undefined),
  deleteSalaryRecord: vi.fn().mockResolvedValue(undefined),
  getStudentFees: vi.fn().mockResolvedValue([]),
  createStudentFee: vi.fn().mockResolvedValue(1),
  updateStudentFee: vi.fn().mockResolvedValue(undefined),
  deleteStudentFee: vi.fn().mockResolvedValue(undefined),
  createFeePayment: vi.fn().mockResolvedValue(1),
  getFeePayments: vi.fn().mockResolvedValue([]),
  getStudentDetail: vi.fn().mockResolvedValue(null),
  getStudentAttendanceForStaff: vi.fn().mockResolvedValue([]),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "https://cdn.example.com/file.jpg" }),
}));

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

// ─── Teacher My Attendance ──────────────────────────────────────────

describe("Teacher My Attendance", () => {
  it("returns attendance records and stats for authenticated teacher", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.myAttendance();
    expect(result).toHaveProperty("records");
    expect(result).toHaveProperty("stats");
    expect(Array.isArray(result.records)).toBe(true);
    expect(result.records.length).toBe(5);
  });

  it("calculates correct stats for teacher attendance", async () => {
    const ctx = createCookieContext("admin_session=teacher_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.myAttendance();
    expect(result.stats.total).toBe(5);
    expect(result.stats.present).toBe(2);
    expect(result.stats.absent).toBe(1);
    expect(result.stats.late).toBe(1);
    expect(result.stats.halfDay).toBe(1);
    // percentage = (present + late + halfDay) / total * 100 = (2+1+1)/5*100 = 80
    expect(result.stats.percentage).toBe(80);
  });

  it("returns empty records for unauthenticated user", async () => {
    const ctx = createCookieContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.myAttendance();
    expect(result.records).toEqual([]);
    expect(result.stats.total).toBe(0);
  });
});

// ─── Student My Attendance ──────────────────────────────────────────

describe("Student My Attendance", () => {
  it("returns attendance records and stats for authenticated student", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myAttendance();
    expect(result).toHaveProperty("records");
    expect(result).toHaveProperty("stats");
    expect(Array.isArray(result.records)).toBe(true);
    expect(result.records.length).toBe(5);
  });

  it("calculates correct stats for student attendance", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myAttendance();
    expect(result.stats.total).toBe(5);
    expect(result.stats.present).toBe(3);
    expect(result.stats.absent).toBe(1);
    expect(result.stats.late).toBe(1);
    // percentage = (present + late) / total * 100 = (3+1)/5*100 = 80
    expect(result.stats.percentage).toBe(80);
  });

  it("includes courseTitle in student attendance records", async () => {
    const ctx = createCookieContext("admin_session=student_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myAttendance();
    expect(result.records[0]).toHaveProperty("courseTitle", "Full Stack Web Development");
    expect(result.records[4]).toHaveProperty("courseTitle", "Python Programming");
  });

  it("returns empty records for unauthenticated user", async () => {
    const ctx = createCookieContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.myAttendance();
    expect(result.records).toEqual([]);
    expect(result.stats.total).toBe(0);
  });
});

// ─── Staff My Attendance ────────────────────────────────────────────

describe("Staff My Attendance", () => {
  it("returns attendance records and stats for authenticated staff", async () => {
    const ctx = createCookieContext("admin_session=staff_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.staffDashboard.myAttendance();
    expect(result).toHaveProperty("records");
    expect(result).toHaveProperty("stats");
    expect(Array.isArray(result.records)).toBe(true);
    expect(result.records.length).toBe(5);
  });

  it("calculates correct stats for staff attendance", async () => {
    const ctx = createCookieContext("admin_session=staff_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.staffDashboard.myAttendance();
    expect(result.stats.total).toBe(5);
    expect(result.stats.present).toBe(2);
    expect(result.stats.absent).toBe(1);
    expect(result.stats.late).toBe(1);
    expect(result.stats.halfDay).toBe(1);
    // percentage = (present + late + halfDay) / total * 100 = (2+1+1)/5*100 = 80
    expect(result.stats.percentage).toBe(80);
  });

  it("returns empty records for unauthenticated user", async () => {
    const ctx = createCookieContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.staffDashboard.myAttendance();
    expect(result.records).toEqual([]);
    expect(result.stats.total).toBe(0);
  });
});
