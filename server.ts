import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("ielts_exam.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('student', 'teacher', 'admin', 'support')),
    total_assigned_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    subject TEXT,
    exam_date TEXT,
    image_url TEXT,
    instructions TEXT,
    task1_prompt TEXT,
    task2_prompt TEXT,
    duration_mins INTEGER DEFAULT 60
  );

  CREATE TABLE IF NOT EXISTS test_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    exam_id INTEGER,
    exam_date TEXT,
    slot_type TEXT, -- M1, M2, A1, A2, E1, E2
    start_time DATETIME,
    end_time DATETIME,
    status TEXT DEFAULT 'scheduled', -- scheduled, active, completed
    FOREIGN KEY(exam_id) REFERENCES exams(id)
  );

  -- Migration for existing test_sessions table
  PRAGMA table_info(test_sessions);
`);

// Ensure columns exist in test_sessions
const columnsTS = db.prepare("PRAGMA table_info(test_sessions)").all();
const columnNamesTS = (columnsTS as any[]).map(c => c.name);
if (!columnNamesTS.includes('exam_date')) {
  db.exec("ALTER TABLE test_sessions ADD COLUMN exam_date TEXT;");
}
if (!columnNamesTS.includes('slot_type')) {
  db.exec("ALTER TABLE test_sessions ADD COLUMN slot_type TEXT;");
}
if (!columnNamesTS.includes('session_number')) {
  db.exec("ALTER TABLE test_sessions ADD COLUMN session_number INTEGER DEFAULT 0;");
}

// Ensure columns exist in users
const columnsUsers = db.prepare("PRAGMA table_info(users)").all();
const columnNamesUsers = (columnsUsers as any[]).map(c => c.name);
if (!columnNamesUsers.includes('total_assigned_count')) {
  db.exec("ALTER TABLE users ADD COLUMN total_assigned_count INTEGER DEFAULT 0;");
}

// Migrate users table for 'support' role check constraint
db.pragma('foreign_keys=off');
try {
  db.exec(`INSERT INTO users (username, password, role) VALUES ('test_support_dummy', '123', 'support')`);
  db.exec(`DELETE FROM users WHERE username = 'test_support_dummy'`);
} catch (e) {
  db.exec(`
    DROP TABLE IF EXISTS users_new;
    CREATE TABLE users_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT CHECK(role IN ('student', 'teacher', 'admin', 'support')),
      total_assigned_count INTEGER DEFAULT 0
    );
    INSERT INTO users_new SELECT * FROM users;
    DROP TABLE users;
    ALTER TABLE users_new RENAME TO users;
  `);
}
db.pragma('foreign_keys=on');

// Ensure columns exist in submissions
const columnsSub = db.prepare("PRAGMA table_info(submissions)").all();
const columnNamesSub = (columnsSub as any[]).map(c => c.name);
if (!columnNamesSub.includes('session_id')) {
  db.exec("ALTER TABLE submissions ADD COLUMN session_id INTEGER;");
}
if (!columnNamesSub.includes('submission_deadline')) {
  db.exec("ALTER TABLE submissions ADD COLUMN submission_deadline DATETIME;");
}
if (!columnNamesSub.includes('marking_start_time')) {
  db.exec("ALTER TABLE submissions ADD COLUMN marking_start_time DATETIME;");
}
if (!columnNamesSub.includes('marking_deadline')) {
  db.exec("ALTER TABLE submissions ADD COLUMN marking_deadline DATETIME;");
}
if (!columnNamesSub.includes('mistake_tags')) {
  db.exec("ALTER TABLE submissions ADD COLUMN mistake_tags TEXT;");
}
if (!columnNamesSub.includes('support_notes')) {
  db.exec("ALTER TABLE submissions ADD COLUMN support_notes TEXT;");
}
if (!columnNamesSub.includes('published_at')) {
  db.exec("ALTER TABLE submissions ADD COLUMN published_at DATETIME;");
}

// Ensure columns exist in marks
const columnsMarks = db.prepare("PRAGMA table_info(marks)").all();
const columnNamesMarks = (columnsMarks as any[]).map(c => c.name);
if (!columnNamesMarks.includes('annotations')) {
  db.exec("ALTER TABLE marks ADD COLUMN annotations TEXT;");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    exam_id INTEGER,
    session_id INTEGER,
    assigned_teacher_id INTEGER,
    task1_content TEXT,
    task2_content TEXT,
    status TEXT DEFAULT 'assigned', -- assigned, in_progress, submitted, marking, completed
    start_time DATETIME,
    end_time DATETIME,
    submission_deadline DATETIME,
    marking_start_time DATETIME,
    marking_deadline DATETIME,
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(exam_id) REFERENCES exams(id),
    FOREIGN KEY(session_id) REFERENCES test_sessions(id),
    FOREIGN KEY(assigned_teacher_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id INTEGER,
    teacher_id INTEGER,
    task_number INTEGER, -- 1 or 2
    criteria_ta REAL,
    criteria_cc REAL,
    criteria_lr REAL,
    criteria_gra REAL,
    band_score REAL,
    feedback TEXT,
    annotations TEXT,
    FOREIGN KEY(submission_id) REFERENCES submissions(id),
    FOREIGN KEY(teacher_id) REFERENCES users(id)
  );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)");

  insertUser.run("SD", "SD121", "admin");

  for (let i = 1; i <= 70; i++) {
    const id = i.toString().padStart(2, '0');
    insertUser.run(`HZ${id}`, `SD${id}`, "student");
  }
  for (let i = 1; i <= 52; i++) {
    const id = i.toString().padStart(2, '0');
    insertUser.run(`HZT${id}`, "password123", "teacher");
  }

  const insertExam = db.prepare("INSERT INTO exams (title, subject, exam_date, task1_prompt, task2_prompt) VALUES (?, ?, ?, ?, ?)");
  insertExam.run(
    "Mock Exam 1: Little Chalfont Library",
    "IELTS Writing",
    "2026-03-01",
    "TASK 1\nYou should spend about 20 minutes on this task.\n\nThe charts below give information about a public library in a town called Little Chalfont.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
    "TASK 2\nYou should spend about 40 minutes on this task.\n\nWrite about the following topic:\n\nSome people have decided to reduce the number of times they fly every year or to stop flying altogether.\n\nDo you think the environmental benefits of this development outweigh the disadvantages for individuals and businesses?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
  );
}

db.exec(`INSERT OR IGNORE INTO users (username, password, role) VALUES ('SUPPORT', 'SUP123', 'support')`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    if (user) {
      res.json({ id: user.id, username: user.username, role: user.role });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.get("/api/exams", (req, res) => {
    const exams = db.prepare("SELECT * FROM exams").all();
    res.json(exams);
  });

  app.post("/api/exams", (req, res) => {
    const { title, subject, exam_date, image_url, instructions, task1_prompt, task2_prompt, duration_mins } = req.body;
    const result = db.prepare(`
      INSERT INTO exams (title, subject, exam_date, image_url, instructions, task1_prompt, task2_prompt, duration_mins) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, subject, exam_date, image_url, instructions, task1_prompt, task2_prompt, duration_mins || 60);
    res.json({ id: result.lastInsertRowid });
  });

  // Bulk Assignment with Session Slots
  app.post("/api/admin/assign-bulk", (req, res) => {
    const { exam_id, session_name, exam_date, slot_type } = req.body;

    // Create Session
    const sessionResult = db.prepare(`
      INSERT INTO test_sessions (name, exam_id, exam_date, slot_type, start_time, status) 
      VALUES (?, ?, ?, ?, datetime('now'), 'active')
    `).run(session_name, exam_id, exam_date, slot_type);
    const sessionId = sessionResult.lastInsertRowid;

    // Get all students
    const students = db.prepare("SELECT id FROM users WHERE role = 'student'").all() as { id: number }[];

    // Create submissions for all students
    const insertSub = db.prepare(`
      INSERT INTO submissions (student_id, exam_id, session_id, status, submission_deadline) 
      VALUES (?, ?, ?, 'assigned', datetime(?, '+12 hours'))
    `);

    const transaction = db.transaction((students, date) => {
      for (const student of students) {
        insertSub.run(student.id, exam_id, sessionId, date);
      }
    });

    transaction(students, exam_date);
    res.json({ success: true, sessionId, count: students.length });
  });

  app.post("/api/admin/students", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Username and password required" });

    try {
      const result = db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'student')").run(username, password);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (e: any) {
      if (e.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: "Username already exists" });
      } else {
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.get("/api/admin/reports", (req, res) => {
    const { exam_id, date } = req.query;
    let query = `
      SELECT s.*, u.username as student_name, e.title as exam_title, ts.exam_date, ts.slot_type, ts.name as session_name,
             (SELECT AVG(band_score) FROM marks WHERE submission_id = s.id) as avg_score
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN exams e ON s.exam_id = e.id
      JOIN test_sessions ts ON s.session_id = ts.id
      WHERE s.status = 'completed'
    `;
    const params: any[] = [];
    if (exam_id) {
      query += " AND s.exam_id = ?";
      params.push(exam_id);
    }
    if (date) {
      query += " AND e.exam_date = ?";
      params.push(date);
    }
    const reports = db.prepare(query).all(...params);
    res.json(reports);
  });

  app.get("/api/submissions/student/:studentId", (req, res) => {
    const submissions = db.prepare(`
      SELECT s.*, e.title as exam_title, e.instructions, e.image_url, e.task1_prompt, e.task2_prompt
      FROM submissions s 
      JOIN exams e ON s.exam_id = e.id 
      WHERE s.student_id = ?
    `).all(req.params.studentId);

    // Attach marks only if status is published or beyond
    const populateMarks = submissions.map((sub: any) => {
      if (['published', 'support_done'].includes(sub.status)) {
        const marks = db.prepare("SELECT * FROM marks WHERE submission_id = ?").all(sub.id);
        return { ...sub, marks };
      }
      return sub;
    });

    res.json(populateMarks);
  });

  app.post("/api/submissions/start-exam", (req, res) => {
    const { submission_id } = req.body;
    db.prepare("UPDATE submissions SET status = 'in_progress', start_time = datetime('now') WHERE id = ?")
      .run(submission_id);
    res.json({ success: true });
  });

  app.post("/api/submissions/save", (req, res) => {
    const { id, task1_content, task2_content, status } = req.body;

    if (status === 'submitted') {
      db.prepare(`
        UPDATE submissions 
        SET task1_content = ?, task2_content = ?, status = 'submitted', end_time = datetime('now')
        WHERE id = ?
      `).run(task1_content, task2_content, id);
    } else {
      db.prepare("UPDATE submissions SET task1_content = ?, task2_content = ? WHERE id = ?")
        .run(task1_content, task2_content, id);
    }
    res.json({ success: true });
  });

  app.get("/api/admin/sessions", (req, res) => {
    const sessions = db.prepare(`
      SELECT ts.*, e.title as exam_title,
             (SELECT COUNT(*) FROM submissions WHERE session_id = ts.id) as total_students,
             (SELECT COUNT(*) FROM submissions WHERE session_id = ts.id AND status = 'submitted') as submitted_students,
             (SELECT COUNT(*) FROM submissions WHERE session_id = ts.id AND status = 'completed') as completed_students
      FROM test_sessions ts
      JOIN exams e ON ts.exam_id = e.id
      ORDER BY ts.id DESC
    `).all();
    res.json(sessions);
  });

  app.post("/api/admin/assign-teacher-session", (req, res) => {
    const { session_id, teacher_id } = req.body;
    db.prepare(`
      UPDATE submissions 
      SET status = 'marking', 
          assigned_teacher_id = ?, 
          marking_start_time = datetime('now'), 
          marking_deadline = datetime('now', '+24 hours') 
      WHERE session_id = ? AND status IN ('submitted', 'assigned', 'in_progress')
    `).run(teacher_id, session_id);

    // Increment historical count for fair rotation or tracking
    db.prepare("UPDATE users SET total_assigned_count = total_assigned_count + 1 WHERE id = ?")
      .run(teacher_id);

    res.json({ success: true });
  });

  app.post("/api/admin/preview-distribution", (req, res) => {
    const { session_id } = req.body;

    const session = db.prepare("SELECT session_number FROM test_sessions WHERE id = ?").get(session_id) as { session_number: number };
    if (!session) return res.status(404).json({ success: false, message: "Session not found." });

    const submissions = db.prepare(`SELECT id FROM submissions WHERE session_id = ? AND status IN ('submitted', 'assigned', 'in_progress')`).all(session_id) as any[];
    if (submissions.length === 0) return res.json({ success: false, message: "No submissions to distribute." });

    const teachers = db.prepare(`
      SELECT id, username, total_assigned_count 
      FROM users WHERE role = 'teacher' 
      ORDER BY total_assigned_count ASC, id ASC
    `).all() as any[];

    if (teachers.length === 0) return res.status(400).json({ success: false, message: "No teachers available." });

    const numSubs = submissions.length; // usually 70
    const numTchs = teachers.length;    // usually 50

    // Distribute logic (Max 2)
    const distributionMap = new Map<number, number>(); // teacher_id -> count
    teachers.forEach(t => distributionMap.set(t.id, 0));

    // Base paper: 1 per teacher up to num subs
    let remainingSubs = numSubs;

    // Pass 1: everyone gets up to 1
    for (const t of teachers) {
      if (remainingSubs > 0) {
        distributionMap.set(t.id, 1);
        remainingSubs--;
      }
    }

    // Pass 2: remainder rotates based on session_number to keep it fair over time
    // Shift the teachers array based on session_number for remainder distribution
    if (remainingSubs > 0) {
      const offset = (session.session_number - 1) * remainingSubs;
      for (let i = 0; i < remainingSubs; i++) {
        const teacherIndex = (offset + i) % numTchs;
        const currentId = teachers[teacherIndex].id;
        // Max 2 constraint check
        if ((distributionMap.get(currentId) || 0) < 2) {
          distributionMap.set(currentId, (distributionMap.get(currentId) || 0) + 1);
        }
      }
    }

    const plan = teachers.map(t => ({
      teacher_id: t.id,
      username: t.username,
      count: distributionMap.get(t.id) || 0
    })).filter(t => t.count > 0);

    res.json({ success: true, session_number: session.session_number, plan, total_to_distribute: numSubs });
  });

  app.post("/api/admin/apply-distribution", (req, res) => {
    const { session_id, plan } = req.body;
    // plan is array of { teacher_id, count }

    const submissions = db.prepare(`SELECT id FROM submissions WHERE session_id = ? AND status IN ('submitted', 'assigned', 'in_progress')`).all(session_id) as { id: number }[];

    // validate total counts match
    const planTotal = plan.reduce((sum: number, p: any) => sum + Number(p.count), 0);
    if (planTotal !== submissions.length) {
      return res.status(400).json({ success: false, message: `Total allocated papers (${planTotal}) does not match unassigned submissions (${submissions.length}).` });
    }

    const updateSub = db.prepare(`
      UPDATE submissions 
      SET status = 'marking', assigned_teacher_id = ?, 
          marking_start_time = datetime('now'), marking_deadline = datetime('now', '+24 hours') 
      WHERE id = ?
    `);

    const updateTeacher = db.prepare("UPDATE users SET total_assigned_count = total_assigned_count + ? WHERE id = ?");

    const transaction = db.transaction(() => {
      let subIndex = 0;
      for (const item of plan) {
        if (item.count > 0) {
          for (let i = 0; i < item.count; i++) {
            updateSub.run(item.teacher_id, submissions[subIndex].id);
            subIndex++;
          }
          // Increment historical count
          updateTeacher.run(item.count, item.teacher_id);
        }
      }
    });

    transaction();
    res.json({ success: true });
  });

  app.get("/api/admin/session-workload/:sessionId", (req, res) => {
    const workload = db.prepare(`
      SELECT u.username, 
             COUNT(s.id) as assigned_count,
             SUM(CASE WHEN s.status = 'completed' THEN 1 ELSE 0 END) as completed_count
      FROM submissions s 
      JOIN users u ON s.assigned_teacher_id = u.id 
      WHERE s.session_id = ? AND s.assigned_teacher_id IS NOT NULL
      GROUP BY u.id
      ORDER BY assigned_count DESC, u.username ASC
    `).all(req.params.sessionId);
    res.json(workload);
  });

  app.get("/api/submissions/teacher/:teacherId", (req, res) => {
    const submissions = db.prepare(`
      SELECT s.*, u.username as student_name, e.title as exam_title, e.image_url, e.instructions, e.task1_prompt, e.task2_prompt
      FROM submissions s 
      JOIN users u ON s.student_id = u.id 
      JOIN exams e ON s.exam_id = e.id 
      WHERE s.assigned_teacher_id = ? AND s.status IN('marking', 'checked', 'published', 'support_review', 'support_done')
        `).all(req.params.teacherId);
    res.json(submissions);
  });

  app.get("/api/admin/teachers", (req, res) => {
    const teachers = db.prepare(`
      SELECT u.id, u.username,
        (SELECT COUNT(*) FROM submissions WHERE assigned_teacher_id = u.id AND status = 'marking') as pending,
        (SELECT COUNT(*) FROM submissions WHERE assigned_teacher_id = u.id AND status IN ('checked', 'published', 'support_review', 'support_done')) as completed,
        (SELECT COUNT(*) FROM submissions 
         WHERE assigned_teacher_id = u.id 
           AND status IN ('checked', 'published', 'support_review', 'support_done')
           AND strftime('%Y-%m', marking_start_time) = strftime('%Y-%m', 'now')
        ) as monthly_completed
      FROM users u
      WHERE u.role = 'teacher'
    `).all();
    res.json(teachers);
  });

  app.get("/api/admin/submissions", (req, res) => {
    const submissions = db.prepare(`
      SELECT s.*, u.username as student_name, e.title as exam_title, e.image_url, e.instructions, e.task1_prompt, e.task2_prompt, t.username as teacher_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN exams e ON s.exam_id = e.id
      LEFT JOIN users t ON s.assigned_teacher_id = t.id
      WHERE s.status IN('submitted', 'marking', 'checked', 'published', 'support_review', 'support_done')
    `).all();
    res.json(submissions);
  });

  // Removed manual reassignment endpoints per request

  app.get("/api/admin/stats", (req, res) => {
    const stats = {
      totalStudents: (db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'").get() as any).count,
      totalTeachers: (db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'teacher'").get() as any).count,
      totalExams: (db.prepare("SELECT COUNT(*) as count FROM exams").get() as any).count,
      totalSubmissions: (db.prepare("SELECT COUNT(*) as count FROM submissions WHERE status != 'assigned'").get() as any).count,
      markedSubmissions: (db.prepare("SELECT COUNT(*) as count FROM submissions WHERE status = 'completed'").get() as any).count,
    };
    res.json(stats);
  });

  app.get("/api/submissions/:id", (req, res) => {
    const sub = db.prepare(`
      SELECT s.*, u.username as student_name, e.title as exam_title, e.task1_prompt, e.task2_prompt, e.image_url, e.instructions
      FROM submissions s 
      JOIN users u ON s.student_id = u.id 
      JOIN exams e ON s.exam_id = e.id 
      WHERE s.id = ?
    `).get(req.params.id);

    const marks = db.prepare("SELECT * FROM marks WHERE submission_id = ?").all(req.params.id);
    res.json({ ...sub, marks });
  });

  app.post("/api/marks", (req, res) => {
    const { submission_id, teacher_id, task_number, criteria_ta, criteria_cc, criteria_lr, criteria_gra, band_score, feedback, annotations, mistake_tags } = req.body;

    const existing = db.prepare("SELECT id FROM marks WHERE submission_id = ? AND task_number = ?").get(submission_id, task_number) as any;

    if (existing) {
      db.prepare(`
        UPDATE marks SET
          teacher_id = ?, criteria_ta = ?, criteria_cc = ?, criteria_lr = ?, criteria_gra = ?, band_score = ?, feedback = ?, annotations = ?
        WHERE id = ?
      `).run(teacher_id, criteria_ta, criteria_cc, criteria_lr, criteria_gra, band_score, feedback, annotations, existing.id);
    } else {
      db.prepare(`
        INSERT INTO marks(submission_id, teacher_id, task_number, criteria_ta, criteria_cc, criteria_lr, criteria_gra, band_score, feedback, annotations)
        VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(submission_id, teacher_id, task_number, criteria_ta, criteria_cc, criteria_lr, criteria_gra, band_score, feedback, annotations);
    }

    const marksCount = db.prepare("SELECT COUNT(*) as count FROM marks WHERE submission_id = ?").get(submission_id) as { count: number };
    let completed = false;
    if (marksCount.count >= 2) {
      db.prepare("UPDATE submissions SET status = 'checked' WHERE id = ?").run(submission_id);
      completed = true;
    }

    if (mistake_tags !== undefined) {
      db.prepare("UPDATE submissions SET mistake_tags = ? WHERE id = ?").run(JSON.stringify(mistake_tags), submission_id);
    }

    res.json({ success: true, completed });
  });

  // Admin Publish endpoint
  app.post("/api/admin/publish", (req, res) => {
    const { submission_id } = req.body;
    db.prepare("UPDATE submissions SET status = 'support_review', published_at = datetime('now') WHERE id = ?").run(submission_id);
    res.json({ success: true });
  });

  // Bulk Publish endpoint (Optional but good)
  app.post("/api/admin/publish-session", (req, res) => {
    const { session_id } = req.body;
    db.prepare("UPDATE submissions SET status = 'support_review', published_at = datetime('now') WHERE session_id = ? AND status = 'checked'").run(session_id);
    res.json({ success: true });
  });

  // Support Desk Queue
  app.get("/api/support/queue", (req, res) => {
    const queue = db.prepare(`
      SELECT s.*, u.username as student_name, e.title as exam_title, e.task1_prompt, e.task2_prompt, e.image_url, e.instructions, t.username as teacher_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN exams e ON s.exam_id = e.id
      LEFT JOIN users t ON s.assigned_teacher_id = t.id
      WHERE s.status = 'support_review'
    `).all();

    // Attach marks correctly
    const populateMarks = queue.map((sub: any) => {
      const marks = db.prepare("SELECT * FROM marks WHERE submission_id = ?").all(sub.id);
      return { ...sub, marks };
    });

    res.json(populateMarks);
  });

  // Support Completion
  app.post("/api/support/:id/complete", (req, res) => {
    const { support_notes } = req.body;
    db.prepare("UPDATE submissions SET status = 'support_done', support_notes = ? WHERE id = ?").run(support_notes, req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
