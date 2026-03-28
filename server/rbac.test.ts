import { describe, expect, it, vi, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import bcrypt from "bcrypt";

// Mock bcrypt
vi.mock("bcrypt", () => ({
  default: {
    compare: vi.fn().mockImplementation((password: string, hash: string) => {
      // Simulate correct passwords
      if (password === "admin123" && hash === "admin_hash") return Promise.resolve(true);
      if (password === "teacher123" && hash === "teacher_hash") return Promise.resolve(true);
      if (password === "student123" && hash === "student_hash") return Promise.resolve(true);
      return Promise.resolve(false);
    }),
    hash: vi.fn().mockResolvedValue("hashed_password"),
  },
}));

// Mock jsonwebtoken
vi.mock("jsonwebtoken", () => ({
  default: {
    sign: vi.fn().mockReturnValue("mock_jwt_token"),
    verify: vi.fn().mockImplementation((token: string) => {
      if (token === "admin_token") return { username: "admin", role: "admin" };
      if (token === "teacher_token") return { username: "teacher1", role: "teacher" };
      if (token === "student_token") return { username: "student1", role: "student" };
      throw new Error("Invalid token");
    }),
  },
}));

// Mock the database module
vi.mock("./db", () => ({
  getAdminByUsername: vi.fn().mockImplementation((username: string) => {
    if (username === "admin") {
      return Promise.resolve({
        id: 1, username: "admin", passwordHash: "admin_hash",
        role: "admin", isActive: true, failedAttempts: 0,
        lockedUntil: null, displayName: "Administrator", referenceId: null,
      });
    }
    if (username === "teacher1") {
      return Promise.resolve({
        id: 30005, username: "teacher1", passwordHash: "teacher_hash",
        role: "teacher", isActive: true, failedAttempts: 0,
        lockedUntil: null, displayName: "Demo Teacher", referenceId: 1,
      });
    }
    if (username === "student1") {
      return Promise.resolve({
        id: 30006, username: "student1", passwordHash: "student_hash",
        role: "student", isActive: true, failedAttempts: 0,
        lockedUntil: null, displayName: "Demo Student", referenceId: 1,
      });
    }
    return Promise.resolve(null);
  }),
  updateAdminLoginAttempt: vi.fn().mockResolvedValue(undefined),
  getTeacherById: vi.fn().mockResolvedValue({
    id: 1, firstName: "Rajesh", lastName: "Verma",
    specialization: "Web Development", qualification: "M.Tech CS",
    email: "rajesh@hitechacademy.com", status: "active",
  }),
  getStudentWithCourse: vi.fn().mockResolvedValue({
    id: 1, firstName: "Rahul", lastName: "Kumar",
    email: "rahul@example.com", courseTitle: "Full Stack Web Development",
    status: "active",
  }),
  getTeacherCourses: vi.fn().mockResolvedValue([
    { id: 1, courseTitle: "Full Stack Web Development", courseSlug: "web-dev" },
    { id: 2, courseTitle: "Python Programming", courseSlug: "python" },
  ]),
  getStudentAttendance: vi.fn().mockResolvedValue([]),
  getStudentNotifications: vi.fn().mockResolvedValue([]),
  getTeacherNotifications: vi.fn().mockResolvedValue([]),
  getStudentsForTeacher: vi.fn().mockResolvedValue([]),
  getAttendanceByCourseDateRange: vi.fn().mockResolvedValue([]),
  markAttendance: vi.fn().mockResolvedValue(1),
  getStudentsByCourse: vi.fn().mockResolvedValue([]),
  // Add other mocks that may be needed
  verifyAdminPassword: vi.fn().mockImplementation((username: string, password: string) => {
    if (username === "admin" && password === "admin123") {
      return Promise.resolve({ valid: true, admin: {
        id: 1, username: "admin", passwordHash: "admin_hash",
        role: "admin", isActive: true, failedAttempts: 0,
        lockedUntil: null, displayName: "Administrator", referenceId: null,
      }});
    }
    if (username === "teacher1" && password === "teacher123") {
      return Promise.resolve({ valid: true, admin: {
        id: 30005, username: "teacher1", passwordHash: "teacher_hash",
        role: "teacher", isActive: true, failedAttempts: 0,
        lockedUntil: null, displayName: "Demo Teacher", referenceId: 1,
      }});
    }
    if (username === "student1" && password === "student123") {
      return Promise.resolve({ valid: true, admin: {
        id: 30006, username: "student1", passwordHash: "student_hash",
        role: "student", isActive: true, failedAttempts: 0,
        lockedUntil: null, displayName: "Demo Student", referenceId: 1,
      }});
    }
    if (username === "nonexistent") {
      return Promise.resolve({ valid: false, admin: null, error: "Invalid username or password" });
    }
    return Promise.resolve({ valid: false, admin: null, error: "Invalid username or password" });
  }),
  changeAdminPassword: vi.fn().mockResolvedValue(undefined),
  getAllCategories: vi.fn().mockResolvedValue([]),
  getPublicCourses: vi.fn().mockResolvedValue([]),
  getFeaturedCourses: vi.fn().mockResolvedValue([]),
  getCourseBySlug: vi.fn().mockResolvedValue(null),
  getPublicGallery: vi.fn().mockResolvedValue([]),
  createEnquiry: vi.fn().mockResolvedValue(1),
  seedInitialData: vi.fn().mockResolvedValue(undefined),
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
  getDashboardStats: vi.fn().mockResolvedValue({}),
  getEnquiryTrend: vi.fn().mockResolvedValue([]),
  getCourseDistribution: vi.fn().mockResolvedValue([]),
  getRecentEnquiries: vi.fn().mockResolvedValue([]),
  getRecentStudents: vi.fn().mockResolvedValue([]),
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
}));

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "https://cdn.example.com/img.jpg" }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(cookieHeader?: string): TrpcContext {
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

// ─── Admin Auth Login Tests ──────────────────────────────────────────────

describe("Admin Auth - Login", () => {
  it("successfully logs in admin user", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.login({
      username: "admin",
      password: "admin123",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("admin");
    expect(result.admin).toHaveProperty("role", "admin");
    expect(result.admin).toHaveProperty("displayName", "Administrator");
  });

  it("successfully logs in teacher user", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.login({
      username: "teacher1",
      password: "teacher123",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("admin");
    expect(result.admin).toHaveProperty("role", "teacher");
    expect(result.admin).toHaveProperty("displayName", "Demo Teacher");
  });

  it("successfully logs in student user", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.login({
      username: "student1",
      password: "student123",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("admin");
    expect(result.admin).toHaveProperty("role", "student");
    expect(result.admin).toHaveProperty("displayName", "Demo Student");
  });

  it("rejects invalid credentials", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.adminAuth.login({
        username: "admin",
        password: "wrongpassword",
      })
    ).rejects.toThrow();
  });

  it("rejects non-existent user", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.adminAuth.login({
        username: "nonexistent",
        password: "password",
      })
    ).rejects.toThrow();
  });
});

// ─── Role-based response structure tests ──────────────────────────────────

describe("Login Response - Role Information", () => {
  it("admin login response contains role=admin in admin object", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.login({
      username: "admin",
      password: "admin123",
    });
    expect(result.admin.role).toBe("admin");
  });

  it("teacher login response contains role=teacher in admin object", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.login({
      username: "teacher1",
      password: "teacher123",
    });
    expect(result.admin.role).toBe("teacher");
  });

  it("student login response contains role=student in admin object", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.adminAuth.login({
      username: "student1",
      password: "student123",
    });
    expect(result.admin.role).toBe("student");
  });
});

// ─── Teacher Dashboard Access ──────────────────────────────────────────────

describe("Teacher Dashboard - Profile Access", () => {
  it("returns null when no token is present for teacher", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.profile();
    expect(result).toBeNull();
  });

  it("returns null when invalid cookie is present", async () => {
    const ctx = createPublicContext("admin_session=invalid_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.teacherDashboard.profile();
    expect(result).toBeNull();
  });
});

// ─── Student Dashboard Access ──────────────────────────────────────────────

describe("Student Dashboard - Profile Access", () => {
  it("returns null when no token is present for student", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.profile();
    expect(result).toBeNull();
  });

  it("returns null when invalid cookie is present", async () => {
    const ctx = createPublicContext("admin_session=invalid_token");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.studentDashboard.profile();
    expect(result).toBeNull();
  });
});
