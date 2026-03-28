import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

const teacherHash = await bcrypt.hash('teacher123', 10);
const studentHash = await bcrypt.hash('student123', 10);

// Get first teacher and student IDs
const [teachers] = await conn.execute('SELECT id FROM teachers LIMIT 1');
const [students] = await conn.execute('SELECT id FROM students LIMIT 1');

const teacherRefId = teachers.length > 0 ? teachers[0].id : null;
const studentRefId = students.length > 0 ? students[0].id : null;

// Insert teacher1 and student1 demo credentials with referenceId
await conn.execute(
  `INSERT INTO admin_credentials (username, passwordHash, role, displayName, referenceId) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE passwordHash = VALUES(passwordHash), referenceId = VALUES(referenceId)`,
  ['teacher1', teacherHash, 'teacher', 'Demo Teacher', teacherRefId]
);

await conn.execute(
  `INSERT INTO admin_credentials (username, passwordHash, role, displayName, referenceId) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE passwordHash = VALUES(passwordHash), referenceId = VALUES(referenceId)`,
  ['student1', studentHash, 'student', 'Demo Student', studentRefId]
);

console.log(`Demo credentials created:`);
console.log(`  teacher1/teacher123 -> teacherId: ${teacherRefId}`);
console.log(`  student1/student123 -> studentId: ${studentRefId}`);
await conn.end();
