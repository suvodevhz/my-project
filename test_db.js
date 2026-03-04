import Database from 'better-sqlite3';
const db = new Database('ielts_exam.db');
try {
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
    console.log("Successfully ran db.exec setup block");
} catch (e) {
    console.error("Error running setup block:", e.message);
}
console.log("Tables after:", db.prepare("SELECT name FROM sqlite_master WHERE type='table';").all());
