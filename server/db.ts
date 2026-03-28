import { eq, desc, asc, like, and, sql, count, inArray, between, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  courseCategories, courses, students, enquiries,
  gallery, payments, notifications, siteSettings, adminCredentials,
  teachers, teacherCourses, attendance, staffAttendance, attendanceProofs,
  leaveRequests, announcements, classContent, assignments, assignmentSubmissions,
  staffMembers, salaryRecords, studentFees, feePayments,
  type CourseCategory, type Course, type Student, type Enquiry, type GalleryItem,
  type AdminCredential, type Teacher, type TeacherCourse, type Attendance,
  type StaffMember, type SalaryRecord, type StudentFee, type FeePayment,
} from "../drizzle/schema";
import bcrypt from "bcryptjs";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── User helpers (auth) ─────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Course Categories ───────────────────────────────────────────────
export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courseCategories).where(eq(courseCategories.isActive, 1)).orderBy(asc(courseCategories.displayOrder));
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(courseCategories).where(eq(courseCategories.id, id)).limit(1);
  return rows[0] ?? null;
}

// ─── Courses ─────────────────────────────────────────────────────────
export async function getPublicCourses(categoryId?: number) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(courses.isActive, 1)];
  if (categoryId) conditions.push(eq(courses.categoryId, categoryId));
  return db.select().from(courses).where(and(...conditions)).orderBy(asc(courses.displayOrder));
}

export async function getFeaturedCourses() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courses).where(and(eq(courses.isActive, 1), eq(courses.isFeatured, 1))).orderBy(asc(courses.displayOrder)).limit(4);
}

export async function getCourseBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getCourseById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getAllCourses(search?: string, categoryId?: number) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (search) conditions.push(like(courses.title, `%${search}%`));
  if (categoryId) conditions.push(eq(courses.categoryId, categoryId));
  return db.select().from(courses).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(courses.createdAt));
}

export async function createCourse(data: Partial<Course>) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(courses).values(data as any);
  return result[0].insertId;
}

export async function updateCourse(id: number, data: Partial<Course>) {
  const db = await getDb();
  if (!db) return;
  await db.update(courses).set(data as any).where(eq(courses.id, id));
}

export async function deleteCourse(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(courses).where(eq(courses.id, id));
}

// ─── Students ────────────────────────────────────────────────────────
export async function getAllStudents(search?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (search) {
    conditions.push(
      sql`(${students.firstName} LIKE ${`%${search}%`} OR ${students.lastName} LIKE ${`%${search}%`} OR ${students.email} LIKE ${`%${search}%`})`
    );
  }
  return db.select().from(students).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(students.createdAt));
}

export async function getStudentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createStudent(data: Partial<Student>) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(students).values(data as any);
  return result[0].insertId;
}

export async function updateStudent(id: number, data: Partial<Student>) {
  const db = await getDb();
  if (!db) return;
  await db.update(students).set(data as any).where(eq(students.id, id));
}

export async function deleteStudent(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(students).where(eq(students.id, id));
}

// ─── Enquiries ───────────────────────────────────────────────────────
export async function getAllEnquiries(status?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (status && status !== "all") conditions.push(eq(enquiries.status, status as any));
  return db.select().from(enquiries).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(enquiries.createdAt));
}

export async function getEnquiryById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(enquiries).where(eq(enquiries.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createEnquiry(data: { name: string; email?: string; phone?: string; courseId?: number; message?: string; source?: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(enquiries).values(data as any);
  return result[0].insertId;
}

export async function updateEnquiry(id: number, data: Partial<Enquiry>) {
  const db = await getDb();
  if (!db) return;
  await db.update(enquiries).set(data as any).where(eq(enquiries.id, id));
}

export async function deleteEnquiry(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(enquiries).where(eq(enquiries.id, id));
}

// ─── Gallery ─────────────────────────────────────────────────────────
export async function getPublicGallery(category?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(gallery.isActive, 1)];
  if (category && category !== "all") conditions.push(eq(gallery.category, category));
  return db.select().from(gallery).where(and(...conditions)).orderBy(asc(gallery.displayOrder));
}

export async function getAllGallery() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(gallery).orderBy(desc(gallery.createdAt));
}

export async function createGalleryItem(data: Partial<GalleryItem>) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(gallery).values(data as any);
  return result[0].insertId;
}

export async function updateGalleryItem(id: number, data: Partial<GalleryItem>) {
  const db = await getDb();
  if (!db) return;
  await db.update(gallery).set(data as any).where(eq(gallery.id, id));
}

export async function deleteGalleryItem(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(gallery).where(eq(gallery.id, id));
}

// ─── Dashboard Stats ─────────────────────────────────────────────────
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { totalStudents: 0, activeCourses: 0, totalEnquiries: 0, newEnquiries: 0, totalRevenue: 0, totalTeachers: 0, pendingLeaves: 0, activeAnnouncements: 0 };

  const [studentCount] = await db.select({ count: count() }).from(students);
  const [courseCount] = await db.select({ count: count() }).from(courses).where(eq(courses.isActive, 1));
  const [enquiryCount] = await db.select({ count: count() }).from(enquiries);
  const [newEnquiryCount] = await db.select({ count: count() }).from(enquiries).where(eq(enquiries.status, "new"));
  const [revenueResult] = await db.select({ total: sql<string>`COALESCE(SUM(${payments.amount}), 0)` }).from(payments).where(eq(payments.paymentStatus, "completed"));
  const [teacherCount] = await db.select({ count: count() }).from(teachers).where(eq(teachers.status, "active"));
  const [pendingLeaveCount] = await db.select({ count: count() }).from(leaveRequests).where(eq(leaveRequests.status, "pending"));
  const [announcementCount] = await db.select({ count: count() }).from(announcements).where(eq(announcements.isActive, 1));

  return {
    totalStudents: studentCount.count,
    activeCourses: courseCount.count,
    totalEnquiries: enquiryCount.count,
    newEnquiries: newEnquiryCount.count,
    totalRevenue: parseFloat(revenueResult.total || "0"),
    totalTeachers: teacherCount.count,
    pendingLeaves: pendingLeaveCount.count,
    activeAnnouncements: announcementCount.count,
  };
}

export async function getEnquiryTrend() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as count FROM enquiries WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 6 MONTH) GROUP BY month ORDER BY month ASC`
  );
  return (rows as unknown as any[][])[0] || [];
}

export async function getCourseDistribution() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(
    sql`SELECT cc.name, COUNT(c.id) as count FROM courses c JOIN course_categories cc ON c.categoryId = cc.id WHERE c.isActive = 1 GROUP BY cc.id, cc.name ORDER BY count DESC`
  );
  return (rows as unknown as any[][])[0] || [];
}

export async function getRecentEnquiries(limit = 5) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(limit);
}

export async function getRecentStudents(limit = 5) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(students).orderBy(desc(students.createdAt)).limit(limit);
}

// ─── Site Settings ───────────────────────────────────────────────────
export async function getSiteSettings() {
  const db = await getDb();
  if (!db) return {};
  const rows = await db.select().from(siteSettings);
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.settingKey] = row.settingValue || "";
  }
  return map;
}

// ─── Admin Credentials ──────────────────────────────────────────────
export async function getAdminByUsername(username: string): Promise<AdminCredential | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(adminCredentials).where(eq(adminCredentials.username, username)).limit(1);
  return rows[0] ?? null;
}

export async function verifyAdminPassword(username: string, password: string): Promise<{ valid: boolean; admin: AdminCredential | null; error?: string }> {
  const admin = await getAdminByUsername(username);
  if (!admin) return { valid: false, admin: null, error: "Invalid username or password" };
  if (!admin.isActive) return { valid: false, admin: null, error: "Account is disabled" };

  if (admin.lockedUntil && new Date(admin.lockedUntil) > new Date()) {
    const minutesLeft = Math.ceil((new Date(admin.lockedUntil).getTime() - Date.now()) / 60000);
    return { valid: false, admin: null, error: `Account locked. Try again in ${minutesLeft} minute(s)` };
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  const db = await getDb();
  if (!db) return { valid: false, admin: null, error: "Database unavailable" };

  if (!isMatch) {
    const attempts = (admin.failedAttempts || 0) + 1;
    const updateData: any = { failedAttempts: attempts };
    if (attempts >= 5) {
      updateData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
    }
    await db.update(adminCredentials).set(updateData).where(eq(adminCredentials.id, admin.id));
    return { valid: false, admin: null, error: "Invalid username or password" };
  }

  await db.update(adminCredentials).set({
    failedAttempts: 0,
    lockedUntil: null,
    lastLoginAt: new Date(),
  }).where(eq(adminCredentials.id, admin.id));

  return { valid: true, admin };
}

export async function createAdminCredential(data: { username: string; password: string; displayName?: string; role?: string; referenceId?: number; userId?: number }) {
  const db = await getDb();
  if (!db) return null;
  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(data.password, salt);
  const result = await db.insert(adminCredentials).values({
    username: data.username,
    passwordHash,
    displayName: data.displayName || data.username,
    role: (data.role as any) || "admin",
    referenceId: data.referenceId,
    userId: data.userId,
  });
  return result[0].insertId;
}

export async function changeAdminPassword(id: number, newPassword: string) {
  const db = await getDb();
  if (!db) return;
  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(newPassword, salt);
  await db.update(adminCredentials).set({ passwordHash }).where(eq(adminCredentials.id, id));
}

export async function getAllCredentials() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: adminCredentials.id,
    username: adminCredentials.username,
    role: adminCredentials.role,
    referenceId: adminCredentials.referenceId,
    displayName: adminCredentials.displayName,
    isActive: adminCredentials.isActive,
    lastLoginAt: adminCredentials.lastLoginAt,
    createdAt: adminCredentials.createdAt,
  }).from(adminCredentials).orderBy(desc(adminCredentials.createdAt));
}

export async function updateCredential(id: number, data: { displayName?: string; isActive?: number; role?: string; referenceId?: number }) {
  const db = await getDb();
  if (!db) return;
  await db.update(adminCredentials).set(data as any).where(eq(adminCredentials.id, id));
}

export async function deleteCredential(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(adminCredentials).where(eq(adminCredentials.id, id));
}

// ─── Teacher Helpers ────────────────────────────────────────────────
export async function getAllTeachers(search?: string) {
  const db = await getDb();
  if (!db) return [];
  if (search) {
    return db.select().from(teachers).where(
      like(teachers.firstName, `%${search}%`)
    ).orderBy(desc(teachers.createdAt));
  }
  return db.select().from(teachers).orderBy(desc(teachers.createdAt));
}

export async function getTeacherById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(teachers).where(eq(teachers.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createTeacher(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(teachers).values(data);
  return result[0].insertId;
}

export async function updateTeacher(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(teachers).set(data).where(eq(teachers.id, id));
}

export async function deleteTeacher(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(teachers).where(eq(teachers.id, id));
}

// ─── Teacher-Course Assignment Helpers ──────────────────────────────
export async function getTeacherCourses(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: teacherCourses.id,
    teacherId: teacherCourses.teacherId,
    courseId: teacherCourses.courseId,
    assignedAt: teacherCourses.assignedAt,
    courseTitle: courses.title,
    courseSlug: courses.slug,
    courseDuration: courses.duration,
    courseFee: courses.fee,
    courseStatus: courses.isActive,
    categoryName: sql<string>`(SELECT name FROM course_categories WHERE id = ${courses.categoryId})`,
    studentCount: sql<number>`(SELECT COUNT(*) FROM students WHERE courseId = ${teacherCourses.courseId})`,
  })
    .from(teacherCourses)
    .leftJoin(courses, eq(teacherCourses.courseId, courses.id))
    .where(eq(teacherCourses.teacherId, teacherId));
  return rows;
}

export async function assignTeacherToCourse(teacherId: number, courseId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(teacherCourses).values({ teacherId, courseId });
  return result[0].insertId;
}

export async function removeTeacherFromCourse(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(teacherCourses).where(eq(teacherCourses.id, id));
}

// ─── Attendance Helpers ─────────────────────────────────────────────
export async function getAttendanceByCourseDateRange(courseId: number, startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [eq(attendance.courseId, courseId)];
  if (startDate) conditions.push(sql`date >= ${startDate}`);
  if (endDate) conditions.push(sql`date <= ${endDate}`);
  return db.select({
    id: attendance.id,
    studentId: attendance.studentId,
    courseId: attendance.courseId,
    teacherId: attendance.teacherId,
    date: attendance.date,
    status: attendance.status,
    notes: attendance.notes,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
  })
    .from(attendance)
    .leftJoin(students, eq(attendance.studentId, students.id))
    .where(and(...conditions))
    .orderBy(desc(attendance.date));
}

export async function markAttendance(data: { studentId: number; courseId: number; teacherId?: number; date: string; status: "present" | "absent" | "late"; notes?: string }) {
  const db = await getDb();
  if (!db) return null;
  const existing = await db.select().from(attendance).where(
    and(
      eq(attendance.studentId, data.studentId),
      eq(attendance.courseId, data.courseId),
      eq(attendance.date, new Date(data.date))
    )
  ).limit(1);
  if (existing.length > 0) {
    await db.update(attendance).set({ status: data.status, notes: data.notes }).where(eq(attendance.id, existing[0].id));
    return existing[0].id;
  }
  const result = await db.insert(attendance).values(data as any);
  return result[0].insertId;
}

export async function getStudentAttendance(studentId: number, courseId?: number) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(attendance.studentId, studentId)];
  if (courseId) conditions.push(eq(attendance.courseId, courseId));
  return db.select({
    id: attendance.id,
    courseId: attendance.courseId,
    date: attendance.date,
    status: attendance.status,
    notes: attendance.notes,
    courseTitle: courses.title,
  })
    .from(attendance)
    .leftJoin(courses, eq(attendance.courseId, courses.id))
    .where(and(...conditions))
    .orderBy(desc(attendance.date));
}

export async function getAllAttendanceRecords(filters?: { courseId?: number; date?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.courseId) conditions.push(eq(attendance.courseId, filters.courseId));
  if (filters?.date) conditions.push(eq(attendance.date, new Date(filters.date)));
  return db.select({
    id: attendance.id,
    studentId: attendance.studentId,
    courseId: attendance.courseId,
    date: attendance.date,
    status: attendance.status,
    notes: attendance.notes,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
    courseTitle: courses.title,
  })
    .from(attendance)
    .leftJoin(students, eq(attendance.studentId, students.id))
    .leftJoin(courses, eq(attendance.courseId, courses.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(attendance.date))
    .limit(200);
}

// ─── Staff Attendance Helpers ───────────────────────────────────────
export async function markStaffAttendance(data: { teacherId: number; date: string; status: string; checkInTime?: string; checkOutTime?: string; notes?: string }) {
  const db = await getDb();
  if (!db) return null;
  const existing = await db.select().from(staffAttendance).where(
    and(eq(staffAttendance.teacherId, data.teacherId), eq(staffAttendance.date, new Date(data.date)))
  ).limit(1);
  if (existing.length > 0) {
    await db.update(staffAttendance).set({ status: data.status as any, checkInTime: data.checkInTime, checkOutTime: data.checkOutTime, notes: data.notes }).where(eq(staffAttendance.id, existing[0].id));
    return existing[0].id;
  }
  const result = await db.insert(staffAttendance).values(data as any);
  return result[0].insertId;
}

export async function getStaffAttendanceRecords(filters?: { teacherId?: number; date?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.teacherId) conditions.push(eq(staffAttendance.teacherId, filters.teacherId));
  if (filters?.date) conditions.push(eq(staffAttendance.date, new Date(filters.date)));
  return db.select({
    id: staffAttendance.id,
    teacherId: staffAttendance.teacherId,
    date: staffAttendance.date,
    status: staffAttendance.status,
    checkInTime: staffAttendance.checkInTime,
    checkOutTime: staffAttendance.checkOutTime,
    notes: staffAttendance.notes,
    teacherFirstName: teachers.firstName,
    teacherLastName: teachers.lastName,
  })
    .from(staffAttendance)
    .leftJoin(teachers, eq(staffAttendance.teacherId, teachers.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(staffAttendance.date))
    .limit(200);
}

// ─── Attendance Proof Helpers ───────────────────────────────────────
export async function createAttendanceProof(data: { studentId: number; courseId?: number; date: string; imageUrl: string; description?: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(attendanceProofs).values(data as any);
  return result[0].insertId;
}

export async function getAttendanceProofs(filters?: { studentId?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.studentId) conditions.push(eq(attendanceProofs.studentId, filters.studentId));
  if (filters?.status) conditions.push(eq(attendanceProofs.status, filters.status as any));
  return db.select({
    id: attendanceProofs.id,
    studentId: attendanceProofs.studentId,
    courseId: attendanceProofs.courseId,
    date: attendanceProofs.date,
    imageUrl: attendanceProofs.imageUrl,
    description: attendanceProofs.description,
    status: attendanceProofs.status,
    createdAt: attendanceProofs.createdAt,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
    courseTitle: courses.title,
  })
    .from(attendanceProofs)
    .leftJoin(students, eq(attendanceProofs.studentId, students.id))
    .leftJoin(courses, eq(attendanceProofs.courseId, courses.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(attendanceProofs.createdAt))
    .limit(100);
}

export async function updateAttendanceProof(id: number, data: { status?: string; verifiedBy?: number }) {
  const db = await getDb();
  if (!db) return;
  await db.update(attendanceProofs).set(data as any).where(eq(attendanceProofs.id, id));
}

// ─── Leave Request Helpers ──────────────────────────────────────────
export async function createLeaveRequest(data: { applicantType: string; applicantId: number; leaveType?: string; startDate: string; endDate: string; reason?: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(leaveRequests).values(data as any);
  return result[0].insertId;
}

export async function getLeaveRequests(filters?: { applicantType?: string; applicantId?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.applicantType) conditions.push(eq(leaveRequests.applicantType, filters.applicantType as any));
  if (filters?.applicantId) conditions.push(eq(leaveRequests.applicantId, filters.applicantId));
  if (filters?.status) conditions.push(eq(leaveRequests.status, filters.status as any));
  return db.select().from(leaveRequests).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(leaveRequests.createdAt));
}

export async function getAllLeaveRequests(status?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (status && status !== "all") conditions.push(eq(leaveRequests.status, status as any));
  
  const rows = await db.execute(
    sql`SELECT lr.*, 
      CASE WHEN lr.applicantType = 'student' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM students WHERE id = lr.applicantId)
           WHEN lr.applicantType = 'teacher' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM teachers WHERE id = lr.applicantId)
      END as applicantName
    FROM leave_requests lr 
    ${conditions.length ? sql`WHERE ${and(...conditions)}` : sql``}
    ORDER BY lr.createdAt DESC`
  );
  return (rows as unknown as any[][])[0] || [];
}

export async function updateLeaveRequest(id: number, data: { status?: string; approvedBy?: number; approverRole?: string; approverNotes?: string; approvedAt?: Date }) {
  const db = await getDb();
  if (!db) return;
  await db.update(leaveRequests).set(data as any).where(eq(leaveRequests.id, id));
}

export async function deleteLeaveRequest(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(leaveRequests).where(eq(leaveRequests.id, id));
}

// ─── Announcement Helpers ───────────────────────────────────────────
export async function createAnnouncement(data: { title: string; content?: string; category?: string; priority?: string; targetAudience?: string; createdBy?: number; createdByRole?: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(announcements).values(data as any);
  return result[0].insertId;
}

export async function getAllAnnouncements(filters?: { category?: string; targetAudience?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [eq(announcements.isActive, 1)];
  if (filters?.category && filters.category !== "all") conditions.push(eq(announcements.category, filters.category as any));
  if (filters?.targetAudience && filters.targetAudience !== "all") {
    conditions.push(
      or(eq(announcements.targetAudience, filters.targetAudience as any), eq(announcements.targetAudience, "all"))!
    );
  }
  return db.select().from(announcements).where(and(...conditions)).orderBy(desc(announcements.createdAt));
}

export async function getAnnouncementById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(announcements).where(eq(announcements.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function updateAnnouncement(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(announcements).set(data).where(eq(announcements.id, id));
}

export async function deleteAnnouncement(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(announcements).where(eq(announcements.id, id));
}

// ─── Class Content Helpers ──────────────────────────────────────────
export async function createClassContent(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(classContent).values(data);
  return result[0].insertId;
}

export async function getClassContentByCourse(courseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: classContent.id,
    courseId: classContent.courseId,
    teacherId: classContent.teacherId,
    title: classContent.title,
    description: classContent.description,
    contentType: classContent.contentType,
    fileUrl: classContent.fileUrl,
    fileName: classContent.fileName,
    todaysTopic: classContent.todaysTopic,
    tomorrowsTopic: classContent.tomorrowsTopic,
    date: classContent.date,
    isPublished: classContent.isPublished,
    createdAt: classContent.createdAt,
    courseTitle: courses.title,
    teacherName: sql<string>`(SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM teachers WHERE id = ${classContent.teacherId})`,
  })
    .from(classContent)
    .leftJoin(courses, eq(classContent.courseId, courses.id))
    .where(eq(classContent.courseId, courseId))
    .orderBy(desc(classContent.createdAt));
}

export async function getClassContentByTeacher(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: classContent.id,
    courseId: classContent.courseId,
    teacherId: classContent.teacherId,
    title: classContent.title,
    description: classContent.description,
    contentType: classContent.contentType,
    fileUrl: classContent.fileUrl,
    fileName: classContent.fileName,
    todaysTopic: classContent.todaysTopic,
    tomorrowsTopic: classContent.tomorrowsTopic,
    date: classContent.date,
    isPublished: classContent.isPublished,
    createdAt: classContent.createdAt,
    courseTitle: courses.title,
  })
    .from(classContent)
    .leftJoin(courses, eq(classContent.courseId, courses.id))
    .where(eq(classContent.teacherId, teacherId))
    .orderBy(desc(classContent.createdAt));
}

export async function getAllClassContent() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: classContent.id,
    courseId: classContent.courseId,
    teacherId: classContent.teacherId,
    title: classContent.title,
    description: classContent.description,
    contentType: classContent.contentType,
    fileUrl: classContent.fileUrl,
    fileName: classContent.fileName,
    todaysTopic: classContent.todaysTopic,
    tomorrowsTopic: classContent.tomorrowsTopic,
    date: classContent.date,
    isPublished: classContent.isPublished,
    createdAt: classContent.createdAt,
    courseTitle: courses.title,
    teacherName: sql<string>`(SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM teachers WHERE id = ${classContent.teacherId})`,
  })
    .from(classContent)
    .leftJoin(courses, eq(classContent.courseId, courses.id))
    .orderBy(desc(classContent.createdAt))
    .limit(100);
}

export async function updateClassContent(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(classContent).set(data).where(eq(classContent.id, id));
}

export async function deleteClassContent(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(classContent).where(eq(classContent.id, id));
}

// ─── Assignment Helpers ─────────────────────────────────────────────
export async function createAssignment(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(assignments).values(data);
  return result[0].insertId;
}

export async function getAssignmentsByCourse(courseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: assignments.id,
    courseId: assignments.courseId,
    teacherId: assignments.teacherId,
    title: assignments.title,
    description: assignments.description,
    fileUrl: assignments.fileUrl,
    fileName: assignments.fileName,
    dueDate: assignments.dueDate,
    maxMarks: assignments.maxMarks,
    isActive: assignments.isActive,
    createdAt: assignments.createdAt,
    courseTitle: courses.title,
    submissionCount: sql<number>`(SELECT COUNT(*) FROM assignment_submissions WHERE assignmentId = ${assignments.id})`,
  })
    .from(assignments)
    .leftJoin(courses, eq(assignments.courseId, courses.id))
    .where(eq(assignments.courseId, courseId))
    .orderBy(desc(assignments.createdAt));
}

export async function getAssignmentsByTeacher(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: assignments.id,
    courseId: assignments.courseId,
    teacherId: assignments.teacherId,
    title: assignments.title,
    description: assignments.description,
    fileUrl: assignments.fileUrl,
    fileName: assignments.fileName,
    dueDate: assignments.dueDate,
    maxMarks: assignments.maxMarks,
    isActive: assignments.isActive,
    createdAt: assignments.createdAt,
    courseTitle: courses.title,
    submissionCount: sql<number>`(SELECT COUNT(*) FROM assignment_submissions WHERE assignmentId = ${assignments.id})`,
  })
    .from(assignments)
    .leftJoin(courses, eq(assignments.courseId, courses.id))
    .where(eq(assignments.teacherId, teacherId))
    .orderBy(desc(assignments.createdAt));
}

export async function getAssignmentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(assignments).where(eq(assignments.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function updateAssignment(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(assignments).set(data).where(eq(assignments.id, id));
}

export async function deleteAssignment(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(assignments).where(eq(assignments.id, id));
}

// ─── Assignment Submission Helpers ──────────────────────────────────
export async function createSubmission(data: { assignmentId: number; studentId: number; fileUrl?: string; fileName?: string; notes?: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(assignmentSubmissions).values(data as any);
  return result[0].insertId;
}

export async function getSubmissionsByAssignment(assignmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: assignmentSubmissions.id,
    assignmentId: assignmentSubmissions.assignmentId,
    studentId: assignmentSubmissions.studentId,
    fileUrl: assignmentSubmissions.fileUrl,
    fileName: assignmentSubmissions.fileName,
    notes: assignmentSubmissions.notes,
    marks: assignmentSubmissions.marks,
    feedback: assignmentSubmissions.feedback,
    status: assignmentSubmissions.status,
    submittedAt: assignmentSubmissions.submittedAt,
    gradedAt: assignmentSubmissions.gradedAt,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
  })
    .from(assignmentSubmissions)
    .leftJoin(students, eq(assignmentSubmissions.studentId, students.id))
    .where(eq(assignmentSubmissions.assignmentId, assignmentId))
    .orderBy(desc(assignmentSubmissions.submittedAt));
}

export async function getSubmissionsByStudent(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: assignmentSubmissions.id,
    assignmentId: assignmentSubmissions.assignmentId,
    studentId: assignmentSubmissions.studentId,
    fileUrl: assignmentSubmissions.fileUrl,
    fileName: assignmentSubmissions.fileName,
    notes: assignmentSubmissions.notes,
    marks: assignmentSubmissions.marks,
    feedback: assignmentSubmissions.feedback,
    status: assignmentSubmissions.status,
    submittedAt: assignmentSubmissions.submittedAt,
    gradedAt: assignmentSubmissions.gradedAt,
    assignmentTitle: assignments.title,
    courseTitle: courses.title,
    dueDate: assignments.dueDate,
    maxMarks: assignments.maxMarks,
  })
    .from(assignmentSubmissions)
    .leftJoin(assignments, eq(assignmentSubmissions.assignmentId, assignments.id))
    .leftJoin(courses, eq(assignments.courseId, courses.id))
    .where(eq(assignmentSubmissions.studentId, studentId))
    .orderBy(desc(assignmentSubmissions.submittedAt));
}

export async function gradeSubmission(id: number, data: { marks: number; feedback?: string; gradedBy: number }) {
  const db = await getDb();
  if (!db) return;
  await db.update(assignmentSubmissions).set({
    marks: data.marks,
    feedback: data.feedback,
    status: "graded",
    gradedAt: new Date(),
    gradedBy: data.gradedBy,
  } as any).where(eq(assignmentSubmissions.id, id));
}

// ─── Notification Helpers ───────────────────────────────────────────
export async function createNotification(data: { title: string; message?: string; type?: string; targetAudience?: string; targetId?: number; targetRole?: string; relatedType?: string; relatedId?: number }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(notifications).values({ ...data, sentAt: new Date() } as any);
  return result[0].insertId;
}

export async function getStudentNotifications(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(
    or(
      eq(notifications.targetAudience, "all"),
      and(eq(notifications.targetAudience, "student"), eq(notifications.targetId, studentId)),
      eq(notifications.targetAudience, "students")
    )!
  ).orderBy(desc(notifications.createdAt)).limit(50);
}

export async function getTeacherNotifications(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(
    or(
      eq(notifications.targetAudience, "all"),
      and(eq(notifications.targetAudience, "teacher"), eq(notifications.targetId, teacherId)),
      eq(notifications.targetAudience, "staff")
    )!
  ).orderBy(desc(notifications.createdAt)).limit(50);
}

export async function markNotificationRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: 1 }).where(eq(notifications.id, id));
}

// ─── Student Portal Helpers ─────────────────────────────────────────
export async function getStudentWithCourse(studentId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select({
    id: students.id,
    firstName: students.firstName,
    lastName: students.lastName,
    email: students.email,
    phone: students.phone,
    dateOfBirth: students.dateOfBirth,
    gender: students.gender,
    address: students.address,
    city: students.city,
    state: students.state,
    pincode: students.pincode,
    courseId: students.courseId,
    enrollmentDate: students.enrollmentDate,
    status: students.status,
    profileImage: students.profileImage,
    guardianName: students.guardianName,
    guardianPhone: students.guardianPhone,
    qualification: students.qualification,
    courseTitle: courses.title,
    courseSlug: courses.slug,
    courseDuration: courses.duration,
    courseFee: courses.fee,
  })
    .from(students)
    .leftJoin(courses, eq(students.courseId, courses.id))
    .where(eq(students.id, studentId))
    .limit(1);
  return rows[0] ?? null;
}

export async function getStudentsByCourse(courseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(students).where(eq(students.courseId, courseId)).orderBy(asc(students.firstName));
}

export async function getStudentsForTeacher(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  const tCourses = await db.select().from(teacherCourses).where(eq(teacherCourses.teacherId, teacherId));
  if (tCourses.length === 0) return [];
  const courseIds = tCourses.map(tc => tc.courseId);
  const result = await db.select({
    id: students.id,
    firstName: students.firstName,
    lastName: students.lastName,
    email: students.email,
    phone: students.phone,
    status: students.status,
    courseId: students.courseId,
    courseName: courses.title,
  }).from(students)
    .leftJoin(courses, eq(students.courseId, courses.id))
    .where(inArray(students.courseId, courseIds))
    .orderBy(asc(students.firstName));
  return result;
}

// ─── Student Assignments (for student view) ─────────────────────────
export async function getStudentAssignments(studentId: number, courseId?: number) {
  const db = await getDb();
  if (!db) return [];
  const student = await getStudentById(studentId);
  if (!student) return [];
  const cId = courseId || student.courseId;
  if (!cId) return [];
  
  const assignmentList = await db.select({
    id: assignments.id,
    courseId: assignments.courseId,
    title: assignments.title,
    description: assignments.description,
    fileUrl: assignments.fileUrl,
    fileName: assignments.fileName,
    dueDate: assignments.dueDate,
    maxMarks: assignments.maxMarks,
    isActive: assignments.isActive,
    createdAt: assignments.createdAt,
    courseTitle: courses.title,
  })
    .from(assignments)
    .leftJoin(courses, eq(assignments.courseId, courses.id))
    .where(and(eq(assignments.courseId, cId), eq(assignments.isActive, 1)))
    .orderBy(desc(assignments.createdAt));
  
  // Get student's submissions
  const subs = await db.select().from(assignmentSubmissions).where(eq(assignmentSubmissions.studentId, studentId));
  const subMap = new Map(subs.map(s => [s.assignmentId, s]));
  
  return assignmentList.map(a => ({
    ...a,
    submission: subMap.get(a.id) || null,
  }));
}

// ─── Student Class Content (for student view) ───────────────────────
export async function getStudentClassContent(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  const student = await getStudentById(studentId);
  if (!student || !student.courseId) return [];
  
  return db.select({
    id: classContent.id,
    courseId: classContent.courseId,
    title: classContent.title,
    description: classContent.description,
    contentType: classContent.contentType,
    fileUrl: classContent.fileUrl,
    fileName: classContent.fileName,
    todaysTopic: classContent.todaysTopic,
    tomorrowsTopic: classContent.tomorrowsTopic,
    date: classContent.date,
    createdAt: classContent.createdAt,
    courseTitle: courses.title,
    teacherName: sql<string>`(SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM teachers WHERE id = ${classContent.teacherId})`,
  })
    .from(classContent)
    .leftJoin(courses, eq(classContent.courseId, courses.id))
    .where(and(eq(classContent.courseId, student.courseId), eq(classContent.isPublished, 1)))
    .orderBy(desc(classContent.createdAt));
}

// ─── Seed Data ───────────────────────────────────────────────────────
export async function seedInitialData() {
  const db = await getDb();
  if (!db) return;

  const existingCats = await db.select({ count: count() }).from(courseCategories);
  if (existingCats[0].count > 0) return;

  await db.insert(courseCategories).values([
    { name: "Computer Courses", slug: "computer-courses", description: "Programming, Web Development, Data Science and more", icon: "Monitor", displayOrder: 1 },
    { name: "Mechanical", slug: "mechanical", description: "CAD, CAM, CNC and Mechanical Design courses", icon: "Wrench", displayOrder: 2 },
    { name: "Civil", slug: "civil", description: "AutoCAD, Revit, Structural Design courses", icon: "Building2", displayOrder: 3 },
    { name: "Animation", slug: "animation", description: "2D/3D Animation, VFX, Motion Graphics", icon: "Film", displayOrder: 4 },
    { name: "Fashion Designing", slug: "fashion-designing", description: "Fashion Design, Textile Design courses", icon: "Scissors", displayOrder: 5 },
    { name: "EEE / ECE", slug: "eee-ece", description: "Electrical and Electronics Engineering courses", icon: "Cpu", displayOrder: 6 },
  ]);

  await db.insert(courses).values([
    { categoryId: 1, title: "Full Stack Web Development", slug: "full-stack-web-development", shortDescription: "Learn HTML, CSS, JavaScript, React, Node.js", description: "Comprehensive web development course covering frontend and backend technologies.", duration: "6 months", fee: "25000.00", isFeatured: 1, isActive: 1, displayOrder: 1 },
    { categoryId: 1, title: "Python Programming", slug: "python-programming", shortDescription: "Master Python from basics to advanced", description: "Complete Python programming course with real-world projects.", duration: "3 months", fee: "15000.00", isFeatured: 1, isActive: 1, displayOrder: 2 },
    { categoryId: 1, title: "Data Science & ML", slug: "data-science-ml", shortDescription: "Data Science, Machine Learning, AI", description: "Learn data analysis, machine learning algorithms and AI applications.", duration: "6 months", fee: "35000.00", isFeatured: 1, isActive: 1, displayOrder: 3 },
    { categoryId: 2, title: "AutoCAD Mechanical", slug: "autocad-mechanical", shortDescription: "2D and 3D Mechanical Design", description: "Master AutoCAD for mechanical engineering design and drafting.", duration: "3 months", fee: "12000.00", isActive: 1, displayOrder: 4 },
    { categoryId: 2, title: "CATIA V5", slug: "catia-v5", shortDescription: "Advanced 3D CAD Design", description: "Professional CATIA V5 training for product design and manufacturing.", duration: "4 months", fee: "18000.00", isActive: 1, displayOrder: 5 },
    { categoryId: 3, title: "AutoCAD Civil", slug: "autocad-civil", shortDescription: "Civil Engineering Design", description: "AutoCAD training specialized for civil engineering projects.", duration: "3 months", fee: "12000.00", isActive: 1, displayOrder: 6 },
    { categoryId: 4, title: "3D Animation & VFX", slug: "3d-animation-vfx", shortDescription: "Maya, Blender, After Effects", description: "Complete animation and VFX course using industry-standard tools.", duration: "8 months", fee: "45000.00", isFeatured: 1, isActive: 1, displayOrder: 7 },
    { categoryId: 5, title: "Fashion Design Fundamentals", slug: "fashion-design-fundamentals", shortDescription: "Design, Pattern Making, Draping", description: "Foundation course in fashion design and garment construction.", duration: "6 months", fee: "30000.00", isActive: 1, displayOrder: 8 },
    { categoryId: 6, title: "Embedded Systems", slug: "embedded-systems", shortDescription: "Arduino, Raspberry Pi, IoT", description: "Hands-on embedded systems and IoT development course.", duration: "4 months", fee: "20000.00", isActive: 1, displayOrder: 9 },
  ]);

  await db.insert(students).values([
    { firstName: "Rahul", lastName: "Kumar", email: "rahul@example.com", phone: "9876543210", courseId: 1, status: "active", qualification: "B.Tech" },
    { firstName: "Priya", lastName: "Sharma", email: "priya@example.com", phone: "9876543211", courseId: 2, status: "active", qualification: "BCA" },
    { firstName: "Arun", lastName: "Patel", email: "arun@example.com", phone: "9876543212", courseId: 3, status: "active", qualification: "M.Sc" },
  ]);

  await db.insert(enquiries).values([
    { name: "Test User", email: "test@example.com", phone: "1234567890", message: "I am interested in web development courses", source: "website", status: "new" },
    { name: "Vikram Singh", email: "vikram@example.com", phone: "9876543220", courseId: 1, message: "Please share the course schedule", source: "website", status: "new" },
    { name: "Meera Nair", email: "meera@example.com", phone: "9876543221", courseId: 7, message: "What are the prerequisites for animation?", source: "website", status: "new" },
    { name: "Karthik R", email: "karthik@example.com", phone: "9876543222", courseId: 4, message: "Is there weekend batch available?", source: "mobile", status: "responded" },
  ]);

  await db.insert(gallery).values([
    { title: "Computer Lab", description: "State-of-the-art computer lab", imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800", category: "Infrastructure", displayOrder: 1, isActive: 1 },
    { title: "Classroom Session", description: "Interactive classroom training", imageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800", category: "Training", displayOrder: 2, isActive: 1 },
    { title: "Workshop", description: "Hands-on workshop session", imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800", category: "Events", displayOrder: 3, isActive: 1 },
    { title: "Annual Day", description: "Annual day celebration", imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800", category: "Events", displayOrder: 4, isActive: 1 },
    { title: "Placement Drive", description: "Campus placement drive", imageUrl: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800", category: "Placements", displayOrder: 5, isActive: 1 },
    { title: "Library", description: "Well-stocked library", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800", category: "Infrastructure", displayOrder: 6, isActive: 1 },
  ]);

  await db.insert(siteSettings).values([
    { settingKey: "site_name", settingValue: "HiTech Academy", settingGroup: "general" },
    { settingKey: "site_tagline", settingValue: "Build Your Future with Industry-Focused Training and Assured Placement", settingGroup: "general" },
    { settingKey: "contact_email", settingValue: "info@hitechacademy.com", settingGroup: "contact" },
    { settingKey: "contact_phone", settingValue: "+91 9876543210", settingGroup: "contact" },
    { settingKey: "contact_address", settingValue: "123 Tech Park, Main Road, City - 600001", settingGroup: "contact" },
  ]);

  await db.insert(teachers).values([
    { firstName: "Rajesh", lastName: "Verma", email: "rajesh@hitechacademy.com", phone: "9876543230", specialization: "Web Development & Programming", qualification: "M.Tech CS", experience: "8 years", status: "active" },
    { firstName: "Sunita", lastName: "Iyer", email: "sunita@hitechacademy.com", phone: "9876543231", specialization: "Data Science & AI", qualification: "Ph.D Statistics", experience: "10 years", status: "active" },
    { firstName: "Mohammed", lastName: "Farooq", email: "farooq@hitechacademy.com", phone: "9876543232", specialization: "Mechanical Design", qualification: "M.Tech Mechanical", experience: "6 years", status: "active" },
  ]);

  await db.insert(teacherCourses).values([
    { teacherId: 1, courseId: 1 },
    { teacherId: 1, courseId: 2 },
    { teacherId: 2, courseId: 3 },
    { teacherId: 3, courseId: 4 },
    { teacherId: 3, courseId: 5 },
  ]);

  const existingAdmin = await db.select({ count: count() }).from(adminCredentials);
  if (existingAdmin[0].count === 0) {
    const salt = await bcrypt.genSalt(12);
    const adminHash = await bcrypt.hash("admin123", salt);
    const teacherHash = await bcrypt.hash("teacher123", salt);
    const studentHash = await bcrypt.hash("student123", salt);
    await db.insert(adminCredentials).values([
      { username: "admin", passwordHash: adminHash, role: "admin", displayName: "Administrator", isActive: 1 },
      { username: "rajesh.teacher", passwordHash: teacherHash, role: "teacher", referenceId: 1, displayName: "Rajesh Verma", isActive: 1 },
      { username: "sunita.teacher", passwordHash: teacherHash, role: "teacher", referenceId: 2, displayName: "Sunita Iyer", isActive: 1 },
      { username: "rahul.student", passwordHash: studentHash, role: "student", referenceId: 1, displayName: "Rahul Kumar", isActive: 1 },
      { username: "priya.student", passwordHash: studentHash, role: "student", referenceId: 2, displayName: "Priya Sharma", isActive: 1 },
    ]);
    console.log("[Seed] Default credentials created:");
    console.log("  Admin:   admin / admin123");
    console.log("  Teacher: rajesh.teacher / teacher123");
    console.log("  Student: rahul.student / student123");
  }

  console.log("[Seed] Initial data seeded successfully");
}

// ─── Staff Member Helpers ──────────────────────────────────────────
export async function getAllStaffMembers(search?: string) {
  const db = await getDb();
  if (!db) return [];
  if (search) {
    return db.select().from(staffMembers).where(
      like(staffMembers.firstName, `%${search}%`)
    ).orderBy(desc(staffMembers.createdAt));
  }
  return db.select().from(staffMembers).orderBy(desc(staffMembers.createdAt));
}

export async function getStaffMemberById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(staffMembers).where(eq(staffMembers.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createStaffMember(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(staffMembers).values(data);
  return result[0].insertId;
}

export async function updateStaffMember(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(staffMembers).set(data).where(eq(staffMembers.id, id));
}

export async function deleteStaffMember(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(staffMembers).where(eq(staffMembers.id, id));
}

export async function getStaffAssignedCourses(staffId: number) {
  const db = await getDb();
  if (!db) return [];
  const staff = await getStaffMemberById(staffId);
  if (!staff || !staff.assignedCourseIds) return [];
  const courseIds = staff.assignedCourseIds.split(",").map(Number).filter(Boolean);
  if (courseIds.length === 0) return [];
  return db.select().from(courses).where(inArray(courses.id, courseIds));
}

export async function getStudentsForStaff(staffId: number) {
  const db = await getDb();
  if (!db) return [];
  const staff = await getStaffMemberById(staffId);
  if (!staff || !staff.assignedCourseIds) return [];
  const courseIds = staff.assignedCourseIds.split(",").map(Number).filter(Boolean);
  if (courseIds.length === 0) return [];
  return db.select({
    id: students.id,
    firstName: students.firstName,
    lastName: students.lastName,
    email: students.email,
    phone: students.phone,
    status: students.status,
    courseId: students.courseId,
    courseName: courses.title,
    enrollmentDate: students.enrollmentDate,
    guardianName: students.guardianName,
    guardianPhone: students.guardianPhone,
  }).from(students)
    .leftJoin(courses, eq(students.courseId, courses.id))
    .where(inArray(students.courseId, courseIds))
    .orderBy(asc(students.firstName));
}

// ─── Salary Record Helpers ─────────────────────────────────────────
export async function createSalaryRecord(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(salaryRecords).values(data);
  return result[0].insertId;
}

export async function getSalaryRecords(filters?: { employeeType?: string; employeeId?: number; year?: number; month?: number }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.employeeType) conditions.push(eq(salaryRecords.employeeType, filters.employeeType as any));
  if (filters?.employeeId) conditions.push(eq(salaryRecords.employeeId, filters.employeeId));
  if (filters?.year) conditions.push(eq(salaryRecords.year, filters.year));
  if (filters?.month) conditions.push(eq(salaryRecords.month, filters.month));
  return db.select().from(salaryRecords).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(salaryRecords.year), desc(salaryRecords.month));
}

export async function getSalaryRecordById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(salaryRecords).where(eq(salaryRecords.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function updateSalaryRecord(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(salaryRecords).set(data).where(eq(salaryRecords.id, id));
}

export async function deleteSalaryRecord(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(salaryRecords).where(eq(salaryRecords.id, id));
}

export async function getAllSalaryRecordsWithNames() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(
    sql`SELECT sr.*, 
      CASE WHEN sr.employeeType = 'teacher' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM teachers WHERE id = sr.employeeId)
           WHEN sr.employeeType = 'staff' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM staff_members WHERE id = sr.employeeId)
      END as employeeName,
      CASE WHEN sr.employeeType = 'teacher' THEN (SELECT specialization FROM teachers WHERE id = sr.employeeId)
           WHEN sr.employeeType = 'staff' THEN (SELECT designation FROM staff_members WHERE id = sr.employeeId)
      END as designation
    FROM salary_records sr ORDER BY sr.year DESC, sr.month DESC`
  );
  return (rows as unknown as any[][])[0] || [];
}

// ─── Student Fee Helpers ───────────────────────────────────────────
export async function createStudentFee(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(studentFees).values(data);
  return result[0].insertId;
}

export async function getStudentFees(filters?: { studentId?: number; courseId?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.studentId) conditions.push(eq(studentFees.studentId, filters.studentId));
  if (filters?.courseId) conditions.push(eq(studentFees.courseId, filters.courseId));
  if (filters?.status) conditions.push(eq(studentFees.status, filters.status as any));
  return db.select({
    id: studentFees.id,
    studentId: studentFees.studentId,
    courseId: studentFees.courseId,
    totalFee: studentFees.totalFee,
    discount: studentFees.discount,
    paidAmount: studentFees.paidAmount,
    pendingAmount: studentFees.pendingAmount,
    status: studentFees.status,
    dueDate: studentFees.dueDate,
    notes: studentFees.notes,
    createdAt: studentFees.createdAt,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
    courseTitle: courses.title,
  })
    .from(studentFees)
    .leftJoin(students, eq(studentFees.studentId, students.id))
    .leftJoin(courses, eq(studentFees.courseId, courses.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(studentFees.createdAt));
}

export async function getStudentFeeById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(studentFees).where(eq(studentFees.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function updateStudentFee(id: number, data: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(studentFees).set(data).where(eq(studentFees.id, id));
}

export async function deleteStudentFee(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(studentFees).where(eq(studentFees.id, id));
}

export async function getFeeSummary() {
  const db = await getDb();
  if (!db) return { totalFees: 0, totalPaid: 0, totalPending: 0, totalDiscount: 0 };
  const [result] = await db.select({
    totalFees: sql<string>`COALESCE(SUM(totalFee), 0)`,
    totalPaid: sql<string>`COALESCE(SUM(paidAmount), 0)`,
    totalPending: sql<string>`COALESCE(SUM(pendingAmount), 0)`,
    totalDiscount: sql<string>`COALESCE(SUM(discount), 0)`,
  }).from(studentFees);
  return {
    totalFees: parseFloat(result.totalFees || "0"),
    totalPaid: parseFloat(result.totalPaid || "0"),
    totalPending: parseFloat(result.totalPending || "0"),
    totalDiscount: parseFloat(result.totalDiscount || "0"),
  };
}

// ─── Fee Payment Helpers ───────────────────────────────────────────
export async function createFeePayment(data: any) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(feePayments).values(data);
  // Update the student fee record
  const fee = await getStudentFeeById(data.studentFeeId);
  if (fee) {
    const newPaid = parseFloat(fee.paidAmount || "0") + parseFloat(data.amount);
    const newPending = parseFloat(fee.totalFee) - parseFloat(fee.discount || "0") - newPaid;
    const newStatus = newPending <= 0 ? "paid" : "partial";
    await updateStudentFee(data.studentFeeId, {
      paidAmount: newPaid.toFixed(2),
      pendingAmount: Math.max(0, newPending).toFixed(2),
      status: newStatus,
    });
  }
  return result[0].insertId;
}

export async function getFeePayments(studentFeeId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(feePayments).where(eq(feePayments.studentFeeId, studentFeeId)).orderBy(desc(feePayments.paymentDate));
}

export async function getFeePaymentsByStudent(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(feePayments).where(eq(feePayments.studentId, studentId)).orderBy(desc(feePayments.paymentDate));
}

// ─── Enhanced Attendance (with present/absent counts) ──────────────
export async function getAttendanceSummaryByCourse(courseId: number, date: string) {
  const db = await getDb();
  if (!db) return { present: 0, absent: 0, late: 0, total: 0, presentStudents: [], absentStudents: [] };
  
  const records = await db.select({
    studentId: attendance.studentId,
    status: attendance.status,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
  })
    .from(attendance)
    .leftJoin(students, eq(attendance.studentId, students.id))
    .where(and(eq(attendance.courseId, courseId), eq(attendance.date, new Date(date))));
  
  const presentStudents = records.filter(r => r.status === "present" || r.status === "late").map(r => `${r.studentFirstName} ${r.studentLastName || ""}`);
  const absentStudents = records.filter(r => r.status === "absent").map(r => `${r.studentFirstName} ${r.studentLastName || ""}`);
  
  return {
    present: records.filter(r => r.status === "present").length,
    absent: records.filter(r => r.status === "absent").length,
    late: records.filter(r => r.status === "late").length,
    total: records.length,
    presentStudents,
    absentStudents,
  };
}

// ─── Staff Attendance for Staff Members ────────────────────────────
export async function markStaffMemberAttendance(data: { staffId: number; date: string; status: string; checkInTime?: string; checkOutTime?: string; notes?: string }) {
  const db = await getDb();
  if (!db) return null;
  // Reuse staff_attendance table with teacherId field for staff members too (negative IDs or separate logic)
  // For simplicity, we store staff attendance in the same table using negative teacherId
  const staffTeacherId = -data.staffId; // Convention: negative = staff member
  const existing = await db.select().from(staffAttendance).where(
    and(eq(staffAttendance.teacherId, staffTeacherId), eq(staffAttendance.date, new Date(data.date)))
  ).limit(1);
  if (existing.length > 0) {
    await db.update(staffAttendance).set({ status: data.status as any, checkInTime: data.checkInTime, checkOutTime: data.checkOutTime, notes: data.notes }).where(eq(staffAttendance.id, existing[0].id));
    return existing[0].id;
  }
  const result = await db.insert(staffAttendance).values({ teacherId: staffTeacherId, date: data.date, status: data.status, checkInTime: data.checkInTime, checkOutTime: data.checkOutTime, notes: data.notes } as any);
  return result[0].insertId;
}

export async function getStaffMemberAttendance(staffId: number) {
  const db = await getDb();
  if (!db) return [];
  const staffTeacherId = -staffId;
  return db.select().from(staffAttendance).where(eq(staffAttendance.teacherId, staffTeacherId)).orderBy(desc(staffAttendance.date)).limit(100);
}

// ─── Leave Requests for Staff ──────────────────────────────────────
export async function getStaffLeaveRequests(staffId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leaveRequests).where(
    and(eq(leaveRequests.applicantType, "staff"), eq(leaveRequests.applicantId, staffId))
  ).orderBy(desc(leaveRequests.createdAt));
}

// ─── All Leave Requests with Staff Names ───────────────────────────
export async function getAllLeaveRequestsEnhanced(status?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (status && status !== "all") conditions.push(eq(leaveRequests.status, status as any));
  
  const rows = await db.execute(
    sql`SELECT lr.*, 
      CASE WHEN lr.applicantType = 'student' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM students WHERE id = lr.applicantId)
           WHEN lr.applicantType = 'teacher' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM teachers WHERE id = lr.applicantId)
           WHEN lr.applicantType = 'staff' THEN (SELECT CONCAT(firstName, ' ', COALESCE(lastName, '')) FROM staff_members WHERE id = lr.applicantId)
      END as applicantName
    FROM leave_requests lr 
    ${conditions.length ? sql`WHERE ${and(...conditions)}` : sql``}
    ORDER BY lr.createdAt DESC`
  );
  return (rows as unknown as any[][])[0] || [];
}

// ─── Fees for courses assigned to staff ────────────────────────────
export async function getFeesForStaffCourses(staffId: number) {
  const db = await getDb();
  if (!db) return [];
  const staff = await getStaffMemberById(staffId);
  if (!staff || !staff.assignedCourseIds) return [];
  const courseIds = staff.assignedCourseIds.split(",").map(Number).filter(Boolean);
  if (courseIds.length === 0) return [];
  return db.select({
    id: studentFees.id,
    studentId: studentFees.studentId,
    courseId: studentFees.courseId,
    totalFee: studentFees.totalFee,
    discount: studentFees.discount,
    paidAmount: studentFees.paidAmount,
    pendingAmount: studentFees.pendingAmount,
    status: studentFees.status,
    dueDate: studentFees.dueDate,
    studentFirstName: students.firstName,
    studentLastName: students.lastName,
    courseTitle: courses.title,
  })
    .from(studentFees)
    .leftJoin(students, eq(studentFees.studentId, students.id))
    .leftJoin(courses, eq(studentFees.courseId, courses.id))
    .where(inArray(studentFees.courseId, courseIds))
    .orderBy(desc(studentFees.createdAt));
}
