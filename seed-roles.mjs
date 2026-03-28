import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// Check if teachers exist
const [teacherRows] = await conn.execute("SELECT COUNT(*) as cnt FROM teachers");
if (teacherRows[0].cnt === 0) {
  await conn.execute(
    "INSERT INTO teachers (firstName, lastName, email, phone, specialization, qualification, experience, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ["Rajesh", "Verma", "rajesh@hitechacademy.com", "9876543230", "Web Development & Programming", "M.Tech CS", "8 years", "active"]
  );
  await conn.execute(
    "INSERT INTO teachers (firstName, lastName, email, phone, specialization, qualification, experience, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ["Sunita", "Iyer", "sunita@hitechacademy.com", "9876543231", "Data Science & AI", "Ph.D Statistics", "10 years", "active"]
  );
  await conn.execute(
    "INSERT INTO teachers (firstName, lastName, email, phone, specialization, qualification, experience, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ["Mohammed", "Farooq", "farooq@hitechacademy.com", "9876543232", "Mechanical Design", "M.Tech Mechanical", "6 years", "active"]
  );
  console.log("Teachers seeded");

  // Assign courses
  await conn.execute("INSERT INTO teacher_courses (teacherId, courseId) VALUES (1, 1), (1, 2), (2, 3), (3, 4), (3, 5)");
  console.log("Teacher-course assignments seeded");
}

// Seed credentials for teacher and student roles
const salt = await bcrypt.genSalt(12);
const teacherHash = await bcrypt.hash("teacher123", salt);
const studentHash = await bcrypt.hash("student123", salt);

// Check if teacher credentials exist
const [teacherCreds] = await conn.execute("SELECT COUNT(*) as cnt FROM admin_credentials WHERE role = 'teacher'");
if (teacherCreds[0].cnt === 0) {
  await conn.execute(
    "INSERT INTO admin_credentials (username, passwordHash, role, referenceId, displayName, isActive) VALUES (?, ?, ?, ?, ?, ?)",
    ["rajesh.teacher", teacherHash, "teacher", 1, "Rajesh Verma", 1]
  );
  await conn.execute(
    "INSERT INTO admin_credentials (username, passwordHash, role, referenceId, displayName, isActive) VALUES (?, ?, ?, ?, ?, ?)",
    ["sunita.teacher", teacherHash, "teacher", 2, "Sunita Iyer", 1]
  );
  console.log("Teacher credentials seeded (rajesh.teacher / teacher123, sunita.teacher / teacher123)");
}

// Check if student credentials exist
const [studentCreds] = await conn.execute("SELECT COUNT(*) as cnt FROM admin_credentials WHERE role = 'student'");
if (studentCreds[0].cnt === 0) {
  await conn.execute(
    "INSERT INTO admin_credentials (username, passwordHash, role, referenceId, displayName, isActive) VALUES (?, ?, ?, ?, ?, ?)",
    ["rahul.student", studentHash, "student", 1, "Rahul Kumar", 1]
  );
  await conn.execute(
    "INSERT INTO admin_credentials (username, passwordHash, role, referenceId, displayName, isActive) VALUES (?, ?, ?, ?, ?, ?)",
    ["priya.student", studentHash, "student", 2, "Priya Sharma", 1]
  );
  console.log("Student credentials seeded (rahul.student / student123, priya.student / student123)");
}

// Update existing admin credential to have role = 'admin' if not set
await conn.execute("UPDATE admin_credentials SET role = 'admin' WHERE role IS NULL OR role = ''");

await conn.end();
console.log("Done!");
