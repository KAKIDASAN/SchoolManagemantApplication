import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import * as db from "./db";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import { SignJWT, jwtVerify } from "jose";
import { parse as parseCookieHeader } from "cookie";
import { ENV } from "./_core/env";
import { TRPCError } from "@trpc/server";

const ADMIN_COOKIE_NAME = "admin_session";
const ADMIN_COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

async function signAdminToken(payload: { adminId: number; username: string; displayName: string; role: string }) {
  const secret = new TextEncoder().encode(ENV.cookieSecret);
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(Math.floor((Date.now() + ADMIN_COOKIE_MAX_AGE) / 1000))
    .sign(secret);
}

async function verifyAdminToken(token: string) {
  try {
    const secret = new TextEncoder().encode(ENV.cookieSecret);
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload as { adminId: number; username: string; displayName: string; role: string };
  } catch {
    return null;
  }
}

// Helper to extract authenticated user from cookie
async function getAuthUser(ctx: any) {
  const cookieHeader = ctx.req.headers.cookie;
  if (!cookieHeader) return null;
  const cookies = parseCookieHeader(cookieHeader);
  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token) return null;
  const payload = await verifyAdminToken(token);
  if (!payload) return null;
  const admin = await db.getAdminByUsername(payload.username);
  if (!admin || !admin.isActive) return null;
  return { ...payload, referenceId: admin.referenceId, dbId: admin.id };
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie(ADMIN_COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Admin Username/Password Auth ──────────────────────────────────
  adminAuth: router({
    login: publicProcedure
      .input(z.object({
        username: z.string().min(1, "Username is required"),
        password: z.string().min(1, "Password is required"),
      }))
      .mutation(async ({ input, ctx }) => {
        const { valid, admin, error } = await db.verifyAdminPassword(input.username, input.password);
        if (!valid || !admin) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: error || "Invalid username or password" });
        }
        const token = await signAdminToken({
          adminId: admin.id,
          username: admin.username,
          displayName: admin.displayName || admin.username,
          role: admin.role,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(ADMIN_COOKIE_NAME, token, { ...cookieOptions, maxAge: ADMIN_COOKIE_MAX_AGE });
        return {
          success: true,
          admin: {
            id: admin.id,
            username: admin.username,
            displayName: admin.displayName || admin.username,
            role: admin.role,
            referenceId: admin.referenceId,
          },
        };
      }),

    me: publicProcedure.query(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie;
      if (!cookieHeader) return null;
      const cookies = parseCookieHeader(cookieHeader);
      const token = cookies[ADMIN_COOKIE_NAME];
      if (!token) return null;
      const payload = await verifyAdminToken(token);
      if (!payload) return null;
      const admin = await db.getAdminByUsername(payload.username);
      if (!admin || !admin.isActive) return null;
      return {
        id: admin.id,
        username: admin.username,
        displayName: admin.displayName || admin.username,
        role: admin.role as "admin" | "teacher" | "student" | "staff",
        referenceId: admin.referenceId,
      };
    }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(ADMIN_COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),

    changePassword: publicProcedure
      .input(z.object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(6, "Password must be at least 6 characters"),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Not authenticated" });
        const { valid } = await db.verifyAdminPassword(user.username, input.currentPassword);
        if (!valid) throw new TRPCError({ code: "BAD_REQUEST", message: "Current password is incorrect" });
        await db.changeAdminPassword(user.adminId, input.newPassword);
        return { success: true };
      }),
  }),

  // ─── Public Routes ───────────────────────────────────────────────
  categories: router({
    list: publicProcedure.query(async () => db.getAllCategories()),
  }),

  publicCourses: router({
    list: publicProcedure
      .input(z.object({ categoryId: z.number().optional() }).optional())
      .query(async ({ input }) => db.getPublicCourses(input?.categoryId)),
    featured: publicProcedure.query(async () => db.getFeaturedCourses()),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => db.getCourseBySlug(input.slug)),
  }),

  publicGallery: router({
    list: publicProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => db.getPublicGallery(input?.category)),
  }),

  publicEnquiry: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        courseId: z.number().optional(),
        message: z.string().optional(),
        source: z.string().default("website"),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createEnquiry(input);
        return { success: true, id };
      }),
  }),

  siteSettings: router({
    get: publicProcedure.query(async () => db.getSiteSettings()),
  }),

  // ─── Admin Dashboard Routes ──────────────────────────────────────
  dashboard: router({
    stats: adminProcedure.query(async () => db.getDashboardStats()),
    enquiryTrend: adminProcedure.query(async () => db.getEnquiryTrend()),
    courseDistribution: adminProcedure.query(async () => db.getCourseDistribution()),
    recentEnquiries: adminProcedure.query(async () => db.getRecentEnquiries(5)),
    recentStudents: adminProcedure.query(async () => db.getRecentStudents(5)),
  }),

  adminCourses: router({
    list: adminProcedure
      .input(z.object({ search: z.string().optional(), categoryId: z.number().optional() }).optional())
      .query(async ({ input }) => db.getAllCourses(input?.search, input?.categoryId)),
    byId: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => db.getCourseById(input.id)),
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1), slug: z.string().min(1), categoryId: z.number().optional(),
        shortDescription: z.string().optional(), description: z.string().optional(),
        duration: z.string().optional(), fee: z.string().optional(), discountFee: z.string().optional(),
        image: z.string().optional(), syllabus: z.string().optional(), prerequisites: z.string().optional(),
        maxStudents: z.number().optional(), isFeatured: z.number().optional(),
        isActive: z.number().optional(), displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createCourse(input);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(), title: z.string().optional(), slug: z.string().optional(),
        categoryId: z.number().optional(), shortDescription: z.string().optional(),
        description: z.string().optional(), duration: z.string().optional(),
        fee: z.string().optional(), discountFee: z.string().optional(), image: z.string().optional(),
        syllabus: z.string().optional(), prerequisites: z.string().optional(),
        maxStudents: z.number().optional(), isFeatured: z.number().optional(),
        isActive: z.number().optional(), displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCourse(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCourse(input.id);
        return { success: true };
      }),
  }),

  adminStudents: router({
    list: adminProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllStudents(input?.search)),
    byId: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => db.getStudentById(input.id)),
    create: adminProcedure
      .input(z.object({
        firstName: z.string().min(1), lastName: z.string().optional(),
        email: z.string().optional(), phone: z.string().optional(),
        dateOfBirth: z.string().optional(), gender: z.string().optional(),
        address: z.string().optional(), city: z.string().optional(),
        state: z.string().optional(), pincode: z.string().optional(),
        courseId: z.number().optional(), enrollmentDate: z.string().optional(),
        status: z.enum(["active", "inactive", "completed", "dropped"]).optional(),
        guardianName: z.string().optional(), guardianPhone: z.string().optional(),
        qualification: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createStudent(input as any);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(), firstName: z.string().optional(), lastName: z.string().optional(),
        email: z.string().optional(), phone: z.string().optional(),
        dateOfBirth: z.string().optional(), gender: z.string().optional(),
        address: z.string().optional(), city: z.string().optional(),
        state: z.string().optional(), pincode: z.string().optional(),
        courseId: z.number().optional(), enrollmentDate: z.string().optional(),
        status: z.enum(["active", "inactive", "completed", "dropped"]).optional(),
        guardianName: z.string().optional(), guardianPhone: z.string().optional(),
        qualification: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateStudent(id, data as any);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStudent(input.id);
        return { success: true };
      }),
  }),

  adminEnquiries: router({
    list: adminProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllEnquiries(input?.status)),
    byId: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => db.getEnquiryById(input.id)),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "responded", "closed"]).optional(),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        const updateData: any = { ...data };
        if (data.status === "responded") updateData.respondedAt = new Date();
        await db.updateEnquiry(id, updateData);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteEnquiry(input.id);
        return { success: true };
      }),
  }),

  adminGallery: router({
    list: adminProcedure.query(async () => db.getAllGallery()),
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1), description: z.string().optional(),
        imageUrl: z.string().min(1), thumbnailUrl: z.string().optional(),
        category: z.string().optional(), displayOrder: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createGalleryItem(input as any);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(), title: z.string().optional(), description: z.string().optional(),
        imageUrl: z.string().optional(), thumbnailUrl: z.string().optional(),
        category: z.string().optional(), displayOrder: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateGalleryItem(id, data as any);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteGalleryItem(input.id);
        return { success: true };
      }),
  }),

  // ─── Admin Teacher Management ──────────────────────────────────
  adminTeachers: router({
    list: adminProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllTeachers(input?.search)),
    byId: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => db.getTeacherById(input.id)),
    create: adminProcedure
      .input(z.object({
        firstName: z.string().min(1), lastName: z.string().optional(),
        email: z.string().optional(), phone: z.string().optional(),
        specialization: z.string().optional(), qualification: z.string().optional(),
        experience: z.string().optional(), profileImage: z.string().optional(),
        department: z.string().optional(),
        staffType: z.enum(["teaching", "technical", "management"]).optional(),
        status: z.enum(["active", "inactive"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createTeacher(input);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(), firstName: z.string().optional(), lastName: z.string().optional(),
        email: z.string().optional(), phone: z.string().optional(),
        specialization: z.string().optional(), qualification: z.string().optional(),
        experience: z.string().optional(), profileImage: z.string().optional(),
        department: z.string().optional(),
        staffType: z.enum(["teaching", "technical", "management"]).optional(),
        status: z.enum(["active", "inactive"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTeacher(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTeacher(input.id);
        return { success: true };
      }),
    courses: adminProcedure
      .input(z.object({ teacherId: z.number() }))
      .query(async ({ input }) => db.getTeacherCourses(input.teacherId)),
    assignCourse: adminProcedure
      .input(z.object({ teacherId: z.number(), courseId: z.number() }))
      .mutation(async ({ input }) => {
        const id = await db.assignTeacherToCourse(input.teacherId, input.courseId);
        return { success: true, id };
      }),
    removeCourse: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeTeacherFromCourse(input.id);
        return { success: true };
      }),
  }),

  // ─── Admin User/Credential Management ─────────────────────────────
  adminCredentials: router({
    list: adminProcedure.query(async () => db.getAllCredentials()),
    create: adminProcedure
      .input(z.object({
        username: z.string().min(1),
        password: z.string().min(6),
        displayName: z.string().optional(),
        role: z.enum(["admin", "teacher", "student", "staff"]).default("student"),
        referenceId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const existing = await db.getAdminByUsername(input.username);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Username already exists" });
        const id = await db.createAdminCredential(input);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        displayName: z.string().optional(),
        isActive: z.number().optional(),
        role: z.string().optional(),
        referenceId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCredential(id, data);
        return { success: true };
      }),
    resetPassword: adminProcedure
      .input(z.object({ id: z.number(), newPassword: z.string().min(6) }))
      .mutation(async ({ input }) => {
        await db.changeAdminPassword(input.id, input.newPassword);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCredential(input.id);
        return { success: true };
      }),
  }),

  // ─── Admin Leave Management ───────────────────────────────────────
  adminLeaves: router({
    list: adminProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllLeaveRequests(input?.status)),
    approve: adminProcedure
      .input(z.object({ id: z.number(), notes: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        await db.updateLeaveRequest(input.id, {
          status: "approved",
          approvedBy: 0,
          approverRole: "admin",
          approverNotes: input.notes,
          approvedAt: new Date(),
        });
        // Create notification for the applicant
        const leaves = await db.getLeaveRequests({ status: "approved" });
        const leave = leaves.find((l: any) => l.id === input.id);
        if (leave) {
          await db.createNotification({
            title: "Leave Approved",
            message: `Your leave request from ${leave.startDate} to ${leave.endDate} has been approved by admin.`,
            type: "success",
            targetAudience: leave.applicantType,
            targetId: leave.applicantId,
            relatedType: "leave",
            relatedId: input.id,
          });
        }
        return { success: true };
      }),
    reject: adminProcedure
      .input(z.object({ id: z.number(), notes: z.string().optional() }))
      .mutation(async ({ input }) => {
        await db.updateLeaveRequest(input.id, {
          status: "rejected",
          approvedBy: 0,
          approverRole: "admin",
          approverNotes: input.notes,
          approvedAt: new Date(),
        });
        const leaves = await db.getLeaveRequests({ status: "rejected" });
        const leave = leaves.find((l: any) => l.id === input.id);
        if (leave) {
          await db.createNotification({
            title: "Leave Rejected",
            message: `Your leave request from ${leave.startDate} to ${leave.endDate} has been rejected.${input.notes ? ` Reason: ${input.notes}` : ""}`,
            type: "warning",
            targetAudience: leave.applicantType,
            targetId: leave.applicantId,
            relatedType: "leave",
            relatedId: input.id,
          });
        }
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteLeaveRequest(input.id);
        return { success: true };
      }),
  }),

  // ─── Admin Attendance Overview ────────────────────────────────────
  adminAttendance: router({
    studentRecords: adminProcedure
      .input(z.object({ courseId: z.number().optional(), date: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllAttendanceRecords(input)),
    staffRecords: adminProcedure
      .input(z.object({ teacherId: z.number().optional(), date: z.string().optional() }).optional())
      .query(async ({ input }) => db.getStaffAttendanceRecords(input)),
    markStaff: adminProcedure
      .input(z.object({
        teacherId: z.number(), date: z.string(),
        status: z.string(), checkInTime: z.string().optional(),
        checkOutTime: z.string().optional(), notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.markStaffAttendance(input);
        return { success: true, id };
      }),
    proofs: adminProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAttendanceProofs(input)),
    verifyProof: adminProcedure
      .input(z.object({ id: z.number(), status: z.enum(["verified", "rejected"]) }))
      .mutation(async ({ input }) => {
        await db.updateAttendanceProof(input.id, { status: input.status });
        return { success: true };
      }),
  }),

  // ─── Admin Announcements ──────────────────────────────────────────
  adminAnnouncements: router({
    list: adminProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllAnnouncements(input)),
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1), content: z.string().optional(),
        category: z.enum(["emergency", "event", "general"]).default("general"),
        priority: z.enum(["high", "medium", "low"]).default("medium"),
        targetAudience: z.enum(["all", "students", "staff", "admin"]).default("all"),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createAnnouncement({ ...input, createdByRole: "admin" });
        // Broadcast notification
        await db.createNotification({
          title: `📢 ${input.title}`,
          message: input.content?.substring(0, 200) || "",
          type: input.category === "emergency" ? "warning" : "info",
          targetAudience: input.targetAudience === "all" ? "all" : input.targetAudience === "students" ? "students" : "staff",
          relatedType: "announcement",
          relatedId: id ?? undefined,
        });
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(), title: z.string().optional(), content: z.string().optional(),
        category: z.enum(["emergency", "event", "general"]).optional(),
        priority: z.enum(["high", "medium", "low"]).optional(),
        targetAudience: z.enum(["all", "students", "staff", "admin"]).optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAnnouncement(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteAnnouncement(input.id);
        return { success: true };
      }),
  }),

  // ─── Admin Content Monitoring ─────────────────────────────────────
  adminContent: router({
    list: adminProcedure.query(async () => db.getAllClassContent()),
    assignments: adminProcedure.query(async () => {
      const d = await db.getDb();
      if (!d) return [];
      const { assignments: aTable, courses: cTable } = await import("../drizzle/schema");
      return d.select({
        id: aTable.id, courseId: aTable.courseId, teacherId: aTable.teacherId,
        title: aTable.title, description: aTable.description,
        fileUrl: aTable.fileUrl, fileName: aTable.fileName,
        dueDate: aTable.dueDate, maxMarks: aTable.maxMarks,
        isActive: aTable.isActive, createdAt: aTable.createdAt,
        courseTitle: cTable.title,
      }).from(aTable).leftJoin(cTable, eq(aTable.courseId, cTable.id)).orderBy(desc(aTable.createdAt)).limit(100);
    }),
  }),

  // ─── Teacher Dashboard Routes ─────────────────────────────────────
  teacherDashboard: router({
    profile: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return null;
      return db.getTeacherById(user.referenceId);
    }),
    myCourses: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getTeacherCourses(user.referenceId);
    }),
    courseStudents: publicProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ input }) => db.getStudentsByCourse(input.courseId)),
    attendance: publicProcedure
      .input(z.object({ courseId: z.number(), startDate: z.string().optional(), endDate: z.string().optional() }))
      .query(async ({ input }) => db.getAttendanceByCourseDateRange(input.courseId, input.startDate, input.endDate)),
    markAttendance: publicProcedure
      .input(z.object({
        studentId: z.number(), courseId: z.number(), date: z.string(),
        status: z.enum(["present", "absent", "late"]), notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.markAttendance({ ...input, teacherId: user.referenceId });
        return { success: true, id };
      }),
    myStudents: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getStudentsForTeacher(user.referenceId);
    }),
    notifications: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getTeacherNotifications(user.referenceId);
    }),

    // ─── Teacher Content Upload ─────────────────────────────────────
    myContent: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getClassContentByTeacher(user.referenceId);
    }),
    uploadContent: publicProcedure
      .input(z.object({
        courseId: z.number(), title: z.string().min(1), description: z.string().optional(),
        contentType: z.enum(["notes", "ppt", "pdf", "video", "link", "other"]).default("notes"),
        fileUrl: z.string().optional(), fileName: z.string().optional(),
        todaysTopic: z.string().optional(), tomorrowsTopic: z.string().optional(),
        date: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createClassContent({ ...input, teacherId: user.referenceId });
        return { success: true, id };
      }),
    updateContent: publicProcedure
      .input(z.object({
        id: z.number(), title: z.string().optional(), description: z.string().optional(),
        contentType: z.enum(["notes", "ppt", "pdf", "video", "link", "other"]).optional(),
        fileUrl: z.string().optional(), fileName: z.string().optional(),
        todaysTopic: z.string().optional(), tomorrowsTopic: z.string().optional(),
        isPublished: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") throw new TRPCError({ code: "UNAUTHORIZED" });
        const { id, ...data } = input;
        await db.updateClassContent(id, data);
        return { success: true };
      }),
    deleteContent: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.deleteClassContent(input.id);
        return { success: true };
      }),

    // ─── Teacher Assignments ────────────────────────────────────────
    myAssignments: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getAssignmentsByTeacher(user.referenceId);
    }),
    createAssignment: publicProcedure
      .input(z.object({
        courseId: z.number(), title: z.string().min(1), description: z.string().optional(),
        fileUrl: z.string().optional(), fileName: z.string().optional(),
        dueDate: z.string().optional(), maxMarks: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createAssignment({ ...input, teacherId: user.referenceId });
        return { success: true, id };
      }),
    updateAssignment: publicProcedure
      .input(z.object({
        id: z.number(), title: z.string().optional(), description: z.string().optional(),
        fileUrl: z.string().optional(), fileName: z.string().optional(),
        dueDate: z.string().optional(), maxMarks: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") throw new TRPCError({ code: "UNAUTHORIZED" });
        const { id, ...data } = input;
        await db.updateAssignment(id, data);
        return { success: true };
      }),
    deleteAssignment: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.deleteAssignment(input.id);
        return { success: true };
      }),
    submissions: publicProcedure
      .input(z.object({ assignmentId: z.number() }))
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") return [];
        return db.getSubmissionsByAssignment(input.assignmentId);
      }),
    gradeSubmission: publicProcedure
      .input(z.object({ id: z.number(), marks: z.number(), feedback: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.gradeSubmission(input.id, { marks: input.marks, feedback: input.feedback, gradedBy: user.referenceId });
        return { success: true };
      }),

    // ─── Teacher Leave ──────────────────────────────────────────────
    myLeaves: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getLeaveRequests({ applicantType: "teacher", applicantId: user.referenceId });
    }),
    applyLeave: publicProcedure
      .input(z.object({
        leaveType: z.enum(["sick", "personal", "emergency", "vacation", "other"]).default("personal"),
        startDate: z.string(), endDate: z.string(), reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createLeaveRequest({ ...input, applicantType: "teacher", applicantId: user.referenceId });
        return { success: true, id };
      }),
    deleteLeave: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.deleteLeaveRequest(input.id);
        return { success: true };
      }),
     // ─── Teacher My Attendance ─────────────────────────────────────
    myAttendance: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return { records: [], stats: { total: 0, present: 0, absent: 0, late: 0, halfDay: 0, percentage: 0 } };
      const records = await db.getStaffAttendanceRecords({ teacherId: user.referenceId });
      const total = records.length;
      const present = records.filter((r: any) => r.status === "present").length;
      const absent = records.filter((r: any) => r.status === "absent").length;
      const late = records.filter((r: any) => r.status === "late").length;
      const halfDay = records.filter((r: any) => r.status === "half_day").length;
      const percentage = total > 0 ? Math.round(((present + late + halfDay) / total) * 100) : 0;
      return { records, stats: { total, present, absent, late, halfDay, percentage } };
    }),
    // ─── Teacher Announcements ──────────────────────────────────────
    announcements: publicProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllAnnouncements({ ...input, targetAudience: "staff" })),
  }),
  // ─── Student Dashboard Routes ─────────────────────────────────────
  studentDashboard: router({
    profile: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return null;
      return db.getStudentWithCourse(user.referenceId);
    }),
    attendance: publicProcedure
      .input(z.object({ courseId: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "student" || !user.referenceId) return [];
        return db.getStudentAttendance(user.referenceId, input?.courseId);
      }),
    notifications: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return [];
      return db.getStudentNotifications(user.referenceId);
    }),

    // ─── Student Attendance Proof Upload ────────────────────────────
    uploadProof: publicProcedure
      .input(z.object({
        courseId: z.number().optional(), date: z.string(),
        imageUrl: z.string(), description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "student" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createAttendanceProof({ ...input, studentId: user.referenceId });
        return { success: true, id };
      }),
    myProofs: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return [];
      return db.getAttendanceProofs({ studentId: user.referenceId });
    }),

    // ─── Student Assignments ────────────────────────────────────────
    myAssignments: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return [];
      return db.getStudentAssignments(user.referenceId);
    }),
    submitAssignment: publicProcedure
      .input(z.object({
        assignmentId: z.number(), fileUrl: z.string().optional(),
        fileName: z.string().optional(), notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "student" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createSubmission({ ...input, studentId: user.referenceId });
        return { success: true, id };
      }),
    mySubmissions: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return [];
      return db.getSubmissionsByStudent(user.referenceId);
    }),

    // ─── Student Leave ──────────────────────────────────────────────
    myLeaves: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return [];
      return db.getLeaveRequests({ applicantType: "student", applicantId: user.referenceId });
    }),
    applyLeave: publicProcedure
      .input(z.object({
        leaveType: z.enum(["sick", "personal", "emergency", "vacation", "other"]).default("personal"),
        startDate: z.string(), endDate: z.string(), reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "student" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createLeaveRequest({ ...input, applicantType: "student", applicantId: user.referenceId });
        return { success: true, id };
      }),
    deleteLeave: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "student") throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.deleteLeaveRequest(input.id);
        return { success: true };
      }),

    // ─── Student Class Materials ────────────────────────────────────
    classMaterials: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return [];
      return db.getStudentClassContent(user.referenceId);
    }),

    // ─── Student My Attendance (personal records + stats) ───────────
    myAttendance: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "student" || !user.referenceId) return { records: [], stats: { total: 0, present: 0, absent: 0, late: 0, percentage: 0 } };
      const records = await db.getStudentAttendance(user.referenceId);
      const total = records.length;
      const present = records.filter((r: any) => r.status === "present").length;
      const absent = records.filter((r: any) => r.status === "absent").length;
      const late = records.filter((r: any) => r.status === "late").length;
      const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
      return { records, stats: { total, present, absent, late, percentage } };
    }),
    // ─── Student Announcements ──────────────────────────────────────
    announcements: publicProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllAnnouncements({ ...input, targetAudience: "students" })),
  }),
  // ─── Shared Announcementss (for teacher view) ─────────────────────
  sharedAnnouncements: router({
    list: publicProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user) return [];
        const audience = user.role === "teacher" ? "staff" : user.role === "student" ? "students" : "all";
        return db.getAllAnnouncements({ ...input, targetAudience: audience });
      }),
  }),

  // ─── Notification Management ──────────────────────────────────────
  notificationActions: router({
    markRead: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationRead(input.id);
        return { success: true };
      }),
  }),

  // ─── Staff Dashboard Routes ──────────────────────────────────────
  staffDashboard: router({
    profile: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return null;
      return db.getStaffMemberById(user.referenceId);
    }),
    myStudents: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return [];
      return db.getStudentsForStaff(user.referenceId);
    }),
    myCourses: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return [];
      return db.getStaffAssignedCourses(user.referenceId);
    }),
    myFees: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return [];
      return db.getFeesForStaffCourses(user.referenceId);
    }),
    feeSummary: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff") return { totalFees: 0, totalPaid: 0, totalPending: 0, totalDiscount: 0 };
      return db.getFeeSummary();
    }),
    attendance: publicProcedure
      .input(z.object({ courseId: z.number(), date: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff") return [];
        return db.getAllAttendanceRecords({ courseId: input.courseId, date: input.date });
      }),
    attendanceSummary: publicProcedure
      .input(z.object({ courseId: z.number(), date: z.string() }))
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff") return { present: 0, absent: 0, late: 0, total: 0, presentStudents: [], absentStudents: [] };
        return db.getAttendanceSummaryByCourse(input.courseId, input.date);
      }),
    myLeaves: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return [];
      return db.getStaffLeaveRequests(user.referenceId);
    }),
    applyLeave: publicProcedure
      .input(z.object({
        leaveType: z.enum(["sick", "personal", "emergency", "vacation", "other"]).default("personal"),
        startDate: z.string(), endDate: z.string(), reason: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        const id = await db.createLeaveRequest({ ...input, applicantType: "staff", applicantId: user.referenceId });
        return { success: true, id };
      }),
    deleteLeave: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff") throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.deleteLeaveRequest(input.id);
        return { success: true };
      }),
    // ─── Staff My Attendance (personal records + stats) ─────────────
    myAttendance: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return { records: [], stats: { total: 0, present: 0, absent: 0, late: 0, halfDay: 0, percentage: 0 } };
      const records = await db.getStaffMemberAttendance(user.referenceId);
      const total = records.length;
      const present = records.filter((r: any) => r.status === "present").length;
      const absent = records.filter((r: any) => r.status === "absent").length;
      const late = records.filter((r: any) => r.status === "late").length;
      const halfDay = records.filter((r: any) => r.status === "half_day").length;
      const percentage = total > 0 ? Math.round(((present + late + halfDay) / total) * 100) : 0;
      return { records, stats: { total, present, absent, late, halfDay, percentage } };
    }),
    announcements: publicProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllAnnouncements({ ...input, targetAudience: "staff" })),
    notifications: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "staff" || !user.referenceId) return [];
      return db.getTeacherNotifications(user.referenceId); // reuse same notification query
    }),
    allLeaves: publicProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ ctx, input }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff") return [];
        return db.getAllLeaveRequestsEnhanced(input?.status);
      }),
    approveLeave: publicProcedure
      .input(z.object({ id: z.number(), status: z.enum(["approved", "rejected"]), notes: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff" || !user.referenceId) throw new TRPCError({ code: "UNAUTHORIZED" });
        await db.updateLeaveRequest(input.id, {
          status: input.status,
          approvedBy: user.referenceId,
          approverRole: "staff",
          approverNotes: input.notes,
          approvedAt: new Date(),
        });
        await db.createNotification({
          title: `Leave ${input.status}`,
          message: `Your leave request has been ${input.status}${input.notes ? `: ${input.notes}` : ""}`,
          type: "leave",
          targetAudience: "all",
        });
        return { success: true };
      }),
    studentDetail: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "staff") throw new TRPCError({ code: "UNAUTHORIZED" });
        const student = await db.getStudentById(input.studentId);
        if (!student) throw new TRPCError({ code: "NOT_FOUND", message: "Student not found" });
        const studentWithCourse = await db.getStudentWithCourse(input.studentId);
        const fees = await db.getStudentFees({ studentId: input.studentId });
        const attendance = await db.getStudentAttendance(input.studentId);
        const leaves = await db.getLeaveRequests({ applicantType: "student", applicantId: input.studentId });
        const totalClasses = attendance.length;
        const presentClasses = attendance.filter((a: any) => a.status === "present").length;
        const absentClasses = attendance.filter((a: any) => a.status === "absent").length;
        const totalFee = fees.reduce((sum: number, f: any) => sum + Number(f.totalFee || 0), 0);
        const paidAmount = fees.reduce((sum: number, f: any) => sum + Number(f.paidAmount || 0), 0);
        const pendingAmount = totalFee - paidAmount;
        return {
          profile: {
            ...student,
            courseTitle: studentWithCourse?.courseTitle || null,
            enrollmentDate: studentWithCourse?.enrollmentDate || null,
          },
          fees: { records: fees, totalFee, paidAmount, pendingAmount },
          attendance: { records: attendance, totalClasses, presentClasses, absentClasses, percentage: totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0 },
          leaves,
        };
      }),
  }),

  // ─── Salary Management ───────────────────────────────────────────
  salaryManagement: router({
    list: adminProcedure
      .input(z.object({ employeeType: z.string().optional(), year: z.number().optional(), month: z.number().optional() }).optional())
      .query(async ({ input }) => db.getAllSalaryRecordsWithNames()),
    create: adminProcedure
      .input(z.object({
        employeeType: z.enum(["teacher", "staff"]),
        employeeId: z.number(),
        year: z.number(),
        month: z.number().min(1).max(12),
        basicSalary: z.string(),
        hra: z.string().default("0"),
        da: z.string().default("0"),
        ta: z.string().default("0"),
        otherAllowances: z.string().default("0"),
        pf: z.string().default("0"),
        tax: z.string().default("0"),
        otherDeductions: z.string().default("0"),
        netSalary: z.string(),
        status: z.enum(["draft", "processed", "paid"]).default("draft"),
        paymentDate: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createSalaryRecord(input);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        basicSalary: z.string().optional(),
        hra: z.string().optional(),
        da: z.string().optional(),
        ta: z.string().optional(),
        otherAllowances: z.string().optional(),
        pf: z.string().optional(),
        tax: z.string().optional(),
        otherDeductions: z.string().optional(),
        netSalary: z.string().optional(),
        status: z.enum(["draft", "processed", "paid"]).optional(),
        paymentDate: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSalaryRecord(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteSalaryRecord(input.id);
        return { success: true };
      }),
    mySalary: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || !user.referenceId) return [];
      const empType = user.role === "staff" ? "staff" : "teacher";
      return db.getSalaryRecords({ employeeType: empType, employeeId: user.referenceId });
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => db.getSalaryRecordById(input.id)),
    teachersList: adminProcedure.query(async () => db.getAllTeachers()),
    staffList: adminProcedure.query(async () => db.getAllStaffMembers()),
  }),

  // ─── Fee Management ──────────────────────────────────────────────
  feeManagement: router({
    list: adminProcedure
      .input(z.object({ studentId: z.number().optional(), courseId: z.number().optional(), status: z.string().optional() }).optional())
      .query(async ({ input }) => db.getStudentFees(input)),
    summary: adminProcedure.query(async () => db.getFeeSummary()),
    create: adminProcedure
      .input(z.object({
        studentId: z.number(),
        courseId: z.number(),
        totalFee: z.string(),
        discount: z.string().default("0"),
        paidAmount: z.string().default("0"),
        pendingAmount: z.string(),
        dueDate: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createStudentFee(input);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        totalFee: z.string().optional(),
        discount: z.string().optional(),
        paidAmount: z.string().optional(),
        pendingAmount: z.string().optional(),
        status: z.enum(["pending", "partial", "paid", "overdue"]).optional(),
        dueDate: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateStudentFee(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStudentFee(input.id);
        return { success: true };
      }),
    payments: publicProcedure
      .input(z.object({ studentFeeId: z.number() }))
      .query(async ({ input }) => db.getFeePayments(input.studentFeeId)),
    recordPayment: adminProcedure
      .input(z.object({
        studentFeeId: z.number(),
        studentId: z.number(),
        amount: z.string(),
        paymentMethod: z.enum(["cash", "bank_transfer", "upi", "card", "cheque", "other"]).default("cash"),
        transactionId: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createFeePayment({ ...input, paymentDate: new Date().toISOString().split("T")[0] });
        return { success: true, id };
      }),
    studentPayments: publicProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => db.getFeePaymentsByStudent(input.studentId)),
  }),

  // ─── Staff Members Management (Admin) ────────────────────────────
  adminStaffMembers: router({
    list: adminProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => db.getAllStaffMembers(input?.search)),
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => db.getStaffMemberById(input.id)),
    create: adminProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        staffType: z.enum(["technical", "management", "administrative", "support"]).default("administrative"),
        designation: z.string().optional(),
        department: z.string().optional(),
        qualification: z.string().optional(),
        experience: z.string().optional(),
        joiningDate: z.string().optional(),
        salary: z.string().optional(),
        assignedCourseIds: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createStaffMember(input);
        return { success: true, id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        staffType: z.enum(["technical", "management", "administrative", "support"]).optional(),
        designation: z.string().optional(),
        department: z.string().optional(),
        qualification: z.string().optional(),
        experience: z.string().optional(),
        joiningDate: z.string().optional(),
        salary: z.string().optional(),
        assignedCourseIds: z.string().optional(),
        status: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateStaffMember(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStaffMember(input.id);
        return { success: true };
      }),
  }),

  // ─── Teacher Salary (self-service) ───────────────────────────────
  teacherSalary: router({
    mySalary: publicProcedure.query(async ({ ctx }) => {
      const user = await getAuthUser(ctx);
      if (!user || user.role !== "teacher" || !user.referenceId) return [];
      return db.getSalaryRecords({ employeeType: "teacher", employeeId: user.referenceId });
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") return null;
        return db.getSalaryRecordById(input.id);
      }),
    attendanceSummary: publicProcedure
      .input(z.object({ courseId: z.number(), date: z.string() }))
      .query(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user || user.role !== "teacher") return { present: 0, absent: 0, late: 0, total: 0, presentStudents: [], absentStudents: [] };
        return db.getAttendanceSummaryByCourse(input.courseId, input.date);
      }),
  }),

  // ─── File upload endpoint ─────────────────────────────────────────
  upload: router({
    file: publicProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(),
        contentType: z.string().default("application/octet-stream"),
        folder: z.string().default("general"),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await getAuthUser(ctx);
        if (!user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const buffer = Buffer.from(input.fileData, "base64");
        const ext = input.fileName.split(".").pop() || "bin";
        const key = `academy/${input.folder}/${nanoid()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.contentType);
        return { success: true, url, key };
      }),
    image: adminProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(),
        contentType: z.string().default("image/jpeg"),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.fileData, "base64");
        const ext = input.fileName.split(".").pop() || "jpg";
        const key = `academy/images/${nanoid()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.contentType);
        return { success: true, url };
      }),
  }),
});

export type AppRouter = typeof appRouter;
