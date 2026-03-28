import { describe, expect, it, vi, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module to avoid real DB calls
vi.mock("./db", () => ({
  getAllCategories: vi.fn().mockResolvedValue([
    { id: 1, name: "Computer Science", description: "CS courses", icon: "Monitor", displayOrder: 1 },
    { id: 2, name: "Animation", description: "Animation courses", icon: "Film", displayOrder: 2 },
  ]),
  getPublicCourses: vi.fn().mockResolvedValue([
    { id: 1, title: "Web Development", slug: "web-development", categoryId: 1, shortDescription: "Learn web dev", fee: "15000", duration: "6 months", isFeatured: 1, isActive: 1 },
    { id: 2, title: "Python Programming", slug: "python-programming", categoryId: 1, shortDescription: "Learn Python", fee: "12000", duration: "4 months", isFeatured: 0, isActive: 1 },
  ]),
  getFeaturedCourses: vi.fn().mockResolvedValue([
    { id: 1, title: "Web Development", slug: "web-development", categoryId: 1, shortDescription: "Learn web dev", fee: "15000", duration: "6 months", isFeatured: 1, isActive: 1 },
  ]),
  getCourseBySlug: vi.fn().mockImplementation((slug: string) => {
    if (slug === "web-development") {
      return Promise.resolve({ id: 1, title: "Web Development", slug: "web-development", categoryId: 1, description: "Full course", fee: "15000" });
    }
    return Promise.resolve(null);
  }),
  getPublicGallery: vi.fn().mockResolvedValue([
    { id: 1, title: "Campus View", imageUrl: "https://example.com/img.jpg", category: "campus", isActive: 1 },
  ]),
  createEnquiry: vi.fn().mockResolvedValue(1),
  getAllCourses: vi.fn().mockResolvedValue([
    { id: 1, title: "Web Development", slug: "web-development", categoryId: 1, fee: "15000", isActive: 1, isFeatured: 1 },
  ]),
  createCourse: vi.fn().mockResolvedValue(10),
  updateCourse: vi.fn().mockResolvedValue(undefined),
  deleteCourse: vi.fn().mockResolvedValue(undefined),
  getAllStudents: vi.fn().mockResolvedValue([
    { id: 1, firstName: "John", lastName: "Doe", email: "john@test.com", status: "active" },
  ]),
  createStudent: vi.fn().mockResolvedValue(5),
  updateStudent: vi.fn().mockResolvedValue(undefined),
  deleteStudent: vi.fn().mockResolvedValue(undefined),
  getAllEnquiries: vi.fn().mockResolvedValue([
    { id: 1, name: "Test User", email: "test@test.com", status: "new", source: "website" },
  ]),
  updateEnquiry: vi.fn().mockResolvedValue(undefined),
  deleteEnquiry: vi.fn().mockResolvedValue(undefined),
  getAllGallery: vi.fn().mockResolvedValue([
    { id: 1, title: "Campus", imageUrl: "https://example.com/img.jpg", isActive: 1 },
  ]),
  createGalleryItem: vi.fn().mockResolvedValue(3),
  updateGalleryItem: vi.fn().mockResolvedValue(undefined),
  deleteGalleryItem: vi.fn().mockResolvedValue(undefined),
  getDashboardStats: vi.fn().mockResolvedValue({ totalStudents: 10, activeCourses: 5, totalEnquiries: 20, newEnquiries: 3 }),
  getEnquiryTrend: vi.fn().mockResolvedValue([
    { month: "Jan", count: 5 }, { month: "Feb", count: 8 },
  ]),
  getCourseDistribution: vi.fn().mockResolvedValue([
    { name: "CS", count: 5 }, { name: "Animation", count: 3 },
  ]),
  getRecentEnquiries: vi.fn().mockResolvedValue([
    { id: 1, name: "Test", email: "t@t.com", status: "new" },
  ]),
  getRecentStudents: vi.fn().mockResolvedValue([
    { id: 1, firstName: "John", lastName: "Doe", email: "j@d.com", status: "active" },
  ]),
  seedInitialData: vi.fn().mockResolvedValue(undefined),
}));

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "https://cdn.example.com/img.jpg" }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@test.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@test.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── Public Routes ──────────────────────────────────────────────

describe("Public API - Categories", () => {
  it("returns all categories", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.categories.list();
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("name", "Computer Science");
  });
});

describe("Public API - Courses", () => {
  it("returns all public courses", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.publicCourses.list();
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("title", "Web Development");
  });

  it("returns featured courses", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.publicCourses.featured();
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveProperty("isFeatured", 1);
  });

  it("returns course by slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.publicCourses.bySlug({ slug: "web-development" });
    expect(result).not.toBeNull();
    expect(result).toHaveProperty("title", "Web Development");
  });

  it("returns null for non-existent slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.publicCourses.bySlug({ slug: "non-existent" });
    expect(result).toBeNull();
  });
});

describe("Public API - Gallery", () => {
  it("returns public gallery items", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.publicGallery.list();
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveProperty("title", "Campus View");
  });
});

describe("Public API - Enquiry Submission", () => {
  it("submits an enquiry successfully", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.publicEnquiry.submit({
      name: "Test User",
      email: "test@example.com",
      phone: "9876543210",
      message: "I want to learn web development",
      source: "website",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("id", 1);
  });

  it("requires a name for enquiry", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.publicEnquiry.submit({ name: "" })
    ).rejects.toThrow();
  });
});

// ─── Admin Routes ──────────────────────────────────────────────

describe("Admin API - Access Control", () => {
  it("blocks non-admin users from admin courses", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.adminCourses.list()).rejects.toThrow();
  });

  it("blocks unauthenticated users from admin routes", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.adminCourses.list()).rejects.toThrow();
  });
});

describe("Admin API - Courses", () => {
  it("lists all courses for admin", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminCourses.list();
    expect(result).toHaveLength(1);
  });

  it("creates a new course", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminCourses.create({
      title: "New Course",
      slug: "new-course",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("id", 10);
  });

  it("updates an existing course", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminCourses.update({
      id: 1,
      title: "Updated Course",
    });
    expect(result).toHaveProperty("success", true);
  });

  it("deletes a course", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminCourses.delete({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

describe("Admin API - Students", () => {
  it("lists all students", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminStudents.list();
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveProperty("firstName", "John");
  });

  it("creates a new student", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminStudents.create({
      firstName: "Jane",
      lastName: "Smith",
      email: "jane@test.com",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("id", 5);
  });

  it("deletes a student", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminStudents.delete({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

describe("Admin API - Enquiries", () => {
  it("lists all enquiries", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminEnquiries.list();
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveProperty("status", "new");
  });

  it("updates enquiry status", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminEnquiries.update({
      id: 1,
      status: "responded",
      adminNotes: "Called the student",
    });
    expect(result).toHaveProperty("success", true);
  });

  it("deletes an enquiry", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminEnquiries.delete({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

describe("Admin API - Gallery", () => {
  it("lists all gallery items", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminGallery.list();
    expect(result).toHaveLength(1);
  });

  it("creates a gallery item", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminGallery.create({
      title: "New Image",
      imageUrl: "https://example.com/new.jpg",
      category: "events",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("id", 3);
  });

  it("deletes a gallery item", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.adminGallery.delete({ id: 1 });
    expect(result).toHaveProperty("success", true);
  });
});

describe("Admin API - Dashboard", () => {
  it("returns dashboard stats", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.stats();
    expect(result).toHaveProperty("totalStudents", 10);
    expect(result).toHaveProperty("activeCourses", 5);
    expect(result).toHaveProperty("totalEnquiries", 20);
    expect(result).toHaveProperty("newEnquiries", 3);
  });

  it("returns enquiry trend data", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.enquiryTrend();
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("month");
    expect(result[0]).toHaveProperty("count");
  });

  it("returns course distribution", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.courseDistribution();
    expect(result).toHaveLength(2);
  });

  it("returns recent enquiries", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.recentEnquiries();
    expect(result).toHaveLength(1);
  });

  it("returns recent students", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.recentStudents();
    expect(result).toHaveLength(1);
  });
});

describe("Admin API - File Upload", () => {
  it("uploads an image", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.upload.image({
      fileName: "test.jpg",
      fileData: "dGVzdA==", // base64 of "test"
      contentType: "image/jpeg",
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("url");
  });
});
