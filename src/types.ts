export interface User {
  id: number;
  username: string;
  role: 'student' | 'teacher' | 'admin';
}

export interface Exam {
  id: number;
  title: string;
  subject: string;
  exam_date: string;
  image_url?: string;
  instructions?: string;
  task1_prompt: string;
  task2_prompt: string;
  duration_mins: number;
}

export interface Submission {
  id: number;
  student_id: number;
  exam_id: number;
  session_id?: number;
  assigned_teacher_id?: number;
  task1_content: string;
  task2_content: string;
  status: 'assigned' | 'in_progress' | 'submitted' | 'marking' | 'completed';
  start_time: string;
  end_time: string;
  submission_deadline: string;
  marking_start_time: string;
  marking_deadline: string;
  exam_title?: string;
  student_name?: string;
  task1_prompt?: string;
  task2_prompt?: string;
  image_url?: string;
  instructions?: string;
  marks?: Mark[];
}

export interface Mark {
  id: number;
  submission_id: number;
  teacher_id: number;
  task_number: number;
  criteria_ta: number;
  criteria_cc: number;
  criteria_lr: number;
  criteria_gra: number;
  band_score: number;
  feedback: string;
}
