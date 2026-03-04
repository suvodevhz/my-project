import Database from 'better-sqlite3';
const db = new Database('ielts_exam.db');
const exams = db.prepare('SELECT id, title, task1_prompt, task2_prompt, image_url FROM exams ORDER BY id DESC LIMIT 5').all();
console.log(JSON.stringify(exams, null, 2));
