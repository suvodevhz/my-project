import React, { useState, useEffect, useCallback, FormEvent, useRef, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Clock,
  FileText,
  CheckCircle,
  LogOut,
  User as UserIcon,
  ChevronRight,
  Save,
  Send,
  BarChart3,
  MessageSquare,
  AlertCircle,
  Calendar,
  Download,
  Highlighter,
  LayoutDashboard,
  Search,
  Tag,
  Moon,
  Sun,
  StickyNote,
  X,
  Upload,
  Target,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

// --- Theme Context ---

type Theme = 'light' | 'dark';
interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('theme') as Theme) || 'light'
  );

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
    </button>
  );
};
import { User, Exam, Submission, Mark } from './types';
import { jsPDF } from "jspdf";
import "jspdf-autotable";

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

// --- Components ---

const Navbar = ({ user, onLogout }: { user: User; onLogout: () => void }) => (
  <nav className="glass-card bg-white/80 dark:bg-zinc-950/80 px-4 md:px-8 py-3 flex justify-between items-center sticky top-0 z-50 transition-all duration-500 rounded-none border-t-0 border-x-0 border-b border-zinc-200/50 dark:border-zinc-800/50">
    <div className="flex items-center gap-3 group cursor-pointer">
      <div className="premium-gradient p-2 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-500">
        <BookOpen className="text-white w-5 h-5" />
      </div>
      <span className="font-black text-xl md:text-2xl tracking-tighter text-zinc-900 dark:text-zinc-100">
        IELTS<span className="text-indigo-600 dark:text-indigo-400">Write</span>
      </span>
    </div>
    <div className="flex items-center gap-3 md:gap-6">
      <ThemeToggle />
      <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 backdrop-blur-sm">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
          {user.username.substring(0, 2).toUpperCase()}
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-black text-zinc-900 dark:text-zinc-100 leading-none">{user.username}</span>
          <span className="text-[9px] uppercase tracking-widest font-bold text-indigo-500 dark:text-indigo-400 mt-0.5">{user.role}</span>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-300 hover:scale-110"
      >
        <LogOut className="w-5 h-5" />
      </button>
    </div>
  </nav>
);

const Login = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });
      if (res.ok) {
        const user = await res.json();
        onLogin(user);
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      console.error(err);
      setError('Connection refused. Please ensure the server is running.');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4 transition-colors duration-300 mesh-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full glass-card bg-white/80 dark:bg-zinc-900/60 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-violet-500/10 blur-3xl rounded-full" />

        <div className="text-center mb-10 relative z-10">
          <div className="inline-block premium-gradient p-4 rounded-[1.5rem] mb-6 shadow-xl shadow-indigo-500/30">
            <BookOpen className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Welcome Back</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-2 font-medium">Elevate your IELTS prep today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div>
            <label className="block text-xs font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2 ml-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-6 py-4 bg-white/50 dark:bg-zinc-950/50 border border-zinc-200/50 dark:border-zinc-800/50 text-zinc-900 dark:text-zinc-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all placeholder-zinc-400"
              placeholder="e.g. HZ01"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2 ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 bg-white/50 dark:bg-zinc-950/50 border border-zinc-200/50 dark:border-zinc-800/50 text-zinc-900 dark:text-zinc-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all placeholder-zinc-400"
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm font-bold flex items-center gap-2 bg-red-500/10 p-3 rounded-xl border border-red-500/20"><AlertCircle className="w-4 h-4" /> {error}</p>}
          <button
            type="submit"
            className="w-full py-4 premium-gradient text-white font-black rounded-2xl shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all active:scale-[0.98] text-lg mt-2"
          >
            Sign In
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-800/50 text-center relative z-10">
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.2em] font-black">Demo Access</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[
              { role: 'Student', user: 'HZ01', pass: 'SD01' },
              { role: 'Teacher', user: 'HZT01', pass: 'password123' },
              { role: 'Support', user: 'SUPPORT', pass: 'SUP123' },
              { role: 'Admin', user: 'SD', pass: 'SD121' }
            ].map(demo => (
              <button
                key={demo.role}
                type="button"
                onClick={() => { setUsername(demo.user); setPassword(demo.pass); }}
                className="px-3 py-2 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-xl text-[10px] font-bold text-zinc-500 dark:text-zinc-400 border border-zinc-200/30 dark:border-zinc-800/30 hover:bg-indigo-500/10 hover:border-indigo-500/30 hover:text-indigo-600 transition-all"
              >
                {demo.role} Login
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const StudentDashboard = ({ user, onStartExam }: { user: User; onStartExam: (sub: Submission) => void }) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubmissions = useCallback(() => {
    setIsLoading(true);
    console.log('[StudentDashboard] Fetching for user ID:', user.id);
    fetch(`/api/submissions/student/${user.id}`)
      .then(res => res.json())
      .then(data => {
        console.log('[StudentDashboard] Received submissions:', data);
        // Sort by ID desc (latest first)
        setSubmissions(Array.isArray(data) ? data.sort((a, b) => b.id - a.id) : []);
      })
      .catch(err => console.error('[StudentDashboard] Fetch error:', err))
      .finally(() => setIsLoading(false));
  }, [user.id]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleDownloadFeedback = (sub: any) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("IELTS Writing - Feedback Report", 14, 22);

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Exam: ${sub.exam_title}`, 14, 32);
    doc.text(`Student ID: ${user.username}`, 14, 40);
    const finalBand = sub.marks && sub.marks.length > 0 ? (sub.marks.reduce((a: any, m: any) => a + m.band_score, 0) / sub.marks.length).toFixed(1) : '-';
    doc.text(`Final Band: ${finalBand}`, 14, 48);

    let yOffset = 60;

    if (sub.marks && sub.marks.length > 0) {
      sub.marks.forEach((m: any) => {
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text(`Task ${m.task_number} Feedback:`, 14, yOffset);
        yOffset += 8;

        doc.setFontSize(11);
        doc.setTextColor(80);
        const splitText = doc.splitTextToSize(m.feedback || "No feedback provided", 180);
        doc.text(splitText, 14, yOffset);
        yOffset += (splitText.length * 6) + 10;

        // Add page break if Y offset gets too low
        if (yOffset > 270) {
          doc.addPage();
          yOffset = 20;
        }
      });
    }

    if (sub.mistake_tags && JSON.parse(sub.mistake_tags).length > 0) {
      if (yOffset > 260) {
        doc.addPage();
        yOffset = 20;
      }
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text("Mistake Tags:", 14, yOffset);
      yOffset += 8;
      doc.setFontSize(11);
      doc.setTextColor(80);
      const tags = JSON.parse(sub.mistake_tags).join(", ");
      const splitTags = doc.splitTextToSize(tags, 180);
      doc.text(splitTags, 14, yOffset);
      yOffset += (splitTags.length * 6) + 12;
    }

    if (sub.support_notes) {
      if (yOffset > 250) {
        doc.addPage();
        yOffset = 20;
      }
      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text("Support Desk Notes:", 14, yOffset);
      yOffset += 8;

      doc.setFontSize(11);
      doc.setTextColor(80);
      const splitNotes = doc.splitTextToSize(sub.support_notes, 180);
      doc.text(splitNotes, 14, yOffset);
    }

    doc.save(`Feedback_${sub.exam_title}_${user.username}.pdf`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  const activeSubmissions = submissions.filter(s => ['assigned', 'in_progress'].includes(s.status));
  const pendingSubmissions = submissions.filter(s => ['submitted', 'marking', 'checked', 'support_review'].includes(s.status));
  const completedSubmissions = submissions.filter(s => ['published', 'support_done'].includes(s.status));

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-black text-zinc-900 dark:text-zinc-100 mb-4">
            Hello, {user.username}
          </h1>
          <button
            onClick={fetchSubmissions}
            className="px-4 py-1 bg-zinc-200 dark:bg-zinc-800 rounded-full text-xs font-bold"
          >
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </header>

        <div className="space-y-12">
          {activeSubmissions.length > 0 && (
            <section className="space-y-4 text-left">
              <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100">Active Assignments</h2>
              <div className="grid gap-4">
                {activeSubmissions.map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => onStartExam(sub)}
                    className="w-full p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex items-center justify-between hover:border-indigo-500 transition-all shadow-sm"
                  >
                    <div className="text-left">
                      <h3 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                        {sub.status === 'assigned' ? 'New Assignment' : 'In Progress'}
                      </h3>
                      <p className="text-zinc-500 font-bold">{sub.exam_title}</p>
                    </div>
                    <div className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold">
                      {sub.status === 'assigned' ? 'Start' : 'Continue'}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {pendingSubmissions.length > 0 && (
            <section className="space-y-4 text-left">
              <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100">Pending Review</h2>
              <div className="grid gap-2">
                {pendingSubmissions.map(sub => (
                  <div key={sub.id} className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex justify-between items-center opacity-70">
                    <span className="font-bold">{sub.exam_title}</span>
                    <span className="text-xs font-black uppercase text-amber-600 tracking-widest">{sub.status}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {completedSubmissions.length > 0 && (
            <section className="space-y-4 text-left">
              <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100">Graded Tests</h2>
              <div className="grid gap-4">
                {completedSubmissions.map(sub => (
                  <div key={sub.id} className="p-6 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl flex items-center justify-between">
                    <div>
                      <h4 className="font-black text-zinc-900 dark:text-zinc-100">Feedback Ready</h4>
                      <p className="text-zinc-500 text-sm">{sub.exam_title}</p>
                    </div>
                    <button
                      onClick={() => handleDownloadFeedback(sub)}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm"
                    >
                      Download PDF
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {submissions.length === 0 && !isLoading && (
            <div className="p-20 text-center bg-zinc-100 dark:bg-zinc-900 rounded-[3rem]">
              <h3 className="text-2xl font-black">Everything is Clear</h3>
              <p className="text-zinc-500 mt-2">No assignments found for your account.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ThankYouPage = ({ user, submission, onBack }: { user: User; submission?: Submission; onBack: () => void }) => (
  <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-6 mesh-bg">
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl w-full text-center"
    >
      <motion.div
        initial={{ rotate: -15, scale: 0 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
        className="inline-block bg-emerald-500/10 dark:bg-emerald-500/20 p-8 rounded-[2.5rem] mb-10 shadow-2xl shadow-emerald-500/20"
      >
        <CheckCircle className="w-20 h-20 text-emerald-600 dark:text-emerald-400" />
      </motion.div>
      <h1 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-zinc-100 mb-6 tracking-tighter">
        {user.role === 'student' ? 'Well Done!' : 'Review Completed'}
      </h1>
      <p className="text-xl text-zinc-500 dark:text-zinc-400 mb-12 max-w-lg mx-auto leading-relaxed">
        {user.role === 'student'
          ? "Your hard work is recorded. Take a well-deserved break while our experts review your work."
          : "The evaluation is finalized. Your feedback helps students improve their future performance."}
      </p>

      {submission && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-[2.5rem] p-8 md:p-10 border border-zinc-200/50 dark:border-zinc-800/50 text-left grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full" />
          <div className="relative z-10">
            <div className="text-[10px] uppercase font-black text-zinc-400 tracking-[0.2em] mb-2">Submission Reference</div>
            <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
          </div>
          <div className="relative z-10">
            <div className="text-[10px] uppercase font-black text-zinc-400 tracking-[0.2em] mb-2">Exam Category</div>
            <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{submission.exam_title}</div>
          </div>
          <div className="md:col-span-2 pt-6 border-t border-zinc-100 dark:border-zinc-800/50 relative z-10">
            <div className="text-[10px] uppercase font-black text-indigo-500 tracking-[0.2em] mb-2">Support & Feedback</div>
            <div className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">Need help? Reach out to <span className="font-black text-indigo-600 dark:text-indigo-400">support@ieltswrite.com</span></div>
          </div>
        </motion.div>
      )}

      <div className="space-y-6">
        {user.role !== 'student' && (
          <button
            onClick={onBack}
            className="px-10 py-5 premium-gradient text-white font-black rounded-2xl hover:scale-105 transition-all shadow-2xl shadow-indigo-500/30 flex items-center justify-center gap-3 mx-auto"
          >
            <LayoutDashboard className="w-5 h-5" /> Back to Portal
          </button>
        )}
        {user.role === 'student' && (
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={onBack}
              className="px-8 py-4 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-black rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-200/20"
            >
              Return Home
            </button>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-[0.3em]">Session Ends Here</p>
          </div>
        )}
      </div>
    </motion.div>
  </div>
);

const ExamMode = ({ user, submission: initialSub, onFinish }: { user: User; submission: Submission; onFinish: () => void }) => {
  const [submission, setSubmission] = useState<Submission>(initialSub);
  const [activeTask, setActiveTask] = useState<1 | 2>(1);
  const [timeLeft, setTimeLeft] = useState(60 * 60); // Default 60 mins
  const [isSaving, setIsSaving] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (submission.status === 'assigned') {
      fetch('/api/submissions/start-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submission_id: submission.id })
      });
    }
  }, []);

  const submissionRef = useRef(submission);
  useEffect(() => {
    submissionRef.current = submission;
  }, [submission]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Auto-save every 30 seconds
    const autoSaveTimer = setInterval(() => {
      handleSave();
    }, 30000);

    return () => {
      clearInterval(timer);
      clearInterval(autoSaveTimer);
    };
  }, []);

  // Add fullscreen change listener
  const [showFullscreenWarning, setShowFullscreenWarning] = useState(false);
  const isAdminAction = useRef(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      if (!document.fullscreenElement) {
        // Exited fullscreen
        if (!isAdminAction.current) {
          // Student tried to exit via F11 or ESC natively
          setShowFullscreenWarning(true);
        }
      } else {
        setShowFullscreenWarning(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    isAdminAction.current = true;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setTimeout(() => isAdminAction.current = false, 500);
  }, []);

  // Keyboard shortcut listener for hidden full screen toggle (Alt + F) and aggressively blocking F11
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Aggressively block F11 default browser fullscreen across all modern browsers
      if (e.key === 'F11' || e.keyCode === 122) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Secret combo: Alt + F
      if (e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'F11' || e.keyCode === 122) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    // Use capture phase to intercept the event before it reaches other listeners
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });
    document.addEventListener('keydown', handleKeyDown, { capture: true });
    document.addEventListener('keyup', handleKeyUp, { capture: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.removeEventListener('keyup', handleKeyUp, { capture: true });
    };
  }, [toggleFullscreen]);

  // Auto-enter fullscreen when exam starts (component mounts)
  useEffect(() => {
    const timer = setTimeout(() => {
      isAdminAction.current = true;
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(e => console.log("Auto-fullscreen requires user gesture in some browsers. Press Alt+F if needed."));
      }
      setTimeout(() => isAdminAction.current = false, 500);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const enforceFullscreen = () => {
    isAdminAction.current = true;
    document.documentElement.requestFullscreen().then(() => {
      setShowFullscreenWarning(false);
      setTimeout(() => isAdminAction.current = false, 500);
    }).catch(e => console.log(e));
  };

  const handleSave = useCallback(async (status: 'in_progress' | 'submitted' | 'on_timeout' = 'in_progress') => {
    const currentSub = submissionRef.current;
    if (!currentSub) return;
    setIsSaving(true);
    try {
      await fetch('/api/submissions/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentSub.id,
          task1_content: currentSub.task1_content,
          task2_content: currentSub.task2_content,
          status: status === 'on_timeout' ? 'submitted' : status
        })
      });
    } catch (err) {
      console.error("Auto-save failed", err);
    } finally {
      setIsSaving(false);
    }
  }, []);

  const handleSubmit = async () => {
    await handleSave('submitted');
    // Exit full screen if active
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen();
    }
    onFinish();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const wordCount = (text: string) => {
    return text?.trim() ? text.trim().split(/\s+/).length : 0;
  };

  if (!submission) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center">Loading exam...</div>;

  if (showFullscreenWarning) {
    return (
      <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center p-8 z-50 fixed inset-0">
        <AlertCircle className="w-24 h-24 text-red-500 mb-6 animate-pulse" />
        <h1 className="text-3xl font-black text-red-700 mb-4 text-center">Exam Security Alert</h1>
        <p className="text-lg text-red-600 mb-8 max-w-lg text-center font-medium">
          You are not allowed to exit full-screen mode or use the F11 key during the exam. Please return to full-screen to continue your test.
        </p>
        <button
          onClick={enforceFullscreen}
          className="px-8 py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
        >
          Return to Exam
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      {/* Minimalist Header */}
      <header className="bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-4 md:px-8 py-3 md:py-4 flex flex-col sm:flex-row justify-between items-center sticky top-0 z-50 gap-4 sm:gap-0">
        <div className="flex items-center gap-3 md:gap-4 self-start sm:self-auto">
          <div className="bg-indigo-50 dark:bg-indigo-500/20 p-2 rounded-xl border border-indigo-100 dark:border-indigo-500/30">
            <BookOpen className="text-indigo-600 dark:text-indigo-400 w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-black text-zinc-400 dark:text-zinc-500 tracking-widest leading-none mb-1">Institution Exam Portal</div>
            <div className="text-xs md:text-sm font-bold text-zinc-700 dark:text-zinc-200">ID: {user.username}</div>
          </div>
        </div>

        <div className="flex items-center justify-between w-full sm:w-auto gap-4 md:gap-6">
          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <div className={`flex items-center gap-2 px-4 md:px-6 py-1.5 md:py-2 rounded-full font-mono font-black text-lg md:text-xl ${timeLeft < 600 ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 animate-pulse border border-red-200 dark:border-red-500/20' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'}`}>
              <Clock className="w-5 h-5 md:w-6 md:h-6" />
              {formatTime(timeLeft)}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="px-4 md:px-8 py-2 md:py-2.5 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20 text-sm md:text-base"
          >
            Submit <span className="hidden sm:inline">Exam</span> <Send className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden relative bg-zinc-50 dark:bg-zinc-950">
        {/* Question Panel */}
        <div className="w-full lg:w-1/2 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-y-auto p-6 md:p-12 pb-12 lg:pb-32">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 mb-2">TASK {activeTask}</h1>
            <p className="text-sm md:text-base text-zinc-700 dark:text-zinc-300 mb-6">You should spend about {activeTask === 1 ? '20' : '40'} minutes on this task.</p>

            {activeTask === 2 && <p className="text-sm md:text-base text-zinc-700 dark:text-zinc-300 mb-4">Write about the following topic:</p>}

            <div className="mb-8 p-6 md:p-8 border-2 border-zinc-900 dark:border-zinc-700 rounded-none bg-white dark:bg-zinc-900">
              <p className="text-base md:text-lg leading-relaxed text-zinc-900 dark:text-zinc-100 font-bold italic whitespace-pre-wrap">
                {activeTask === 1 ? (submission.task1_prompt || 'Task 1 prompt missing...') : (submission.task2_prompt || 'Task 2 prompt missing...')}
              </p>
            </div>

            {activeTask === 1 && submission.image_url && (
              <div className="mb-8 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                <img src={submission.image_url} alt="Task 1 Paper" className="w-full h-auto" />
              </div>
            )}

            <p className="text-sm md:text-base text-zinc-700 dark:text-zinc-300">Write at least {activeTask === 1 ? '150' : '250'} words.</p>

            {submission.instructions && (
              <div className="mt-12 p-4 md:p-6 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20">
                <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-300 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Additional Instructions
                </h3>
                <p className="text-xs md:text-sm text-indigo-600/80 dark:text-indigo-200/80 leading-relaxed">{submission.instructions}</p>
              </div>
            )}
          </div>
        </div>

        {/* Editor Panel */}
        <div className="w-full lg:w-1/2 bg-zinc-50 dark:bg-zinc-950 flex flex-col p-6 md:p-8 pb-32 lg:pb-32 relative overflow-y-auto">

          <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col h-full">
            <textarea
              value={activeTask === 1 ? submission.task1_content || '' : submission.task2_content || ''}
              onCopy={(e) => e.preventDefault()}
              onCut={(e) => e.preventDefault()}
              onPaste={(e) => e.preventDefault()}
              onChange={(e) => {
                const val = e.target.value;
                setSubmission(prev => prev ? ({
                  ...prev,
                  [activeTask === 1 ? 'task1_content' : 'task2_content']: val
                }) : null);

                setIsTyping(true);
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 500);
              }}
              className={`flex-1 w-full h-full min-h-[400px] md:min-h-[500px] p-6 md:p-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[1.5rem] md:rounded-[2rem] outline-none resize-none text-base md:text-[1.15rem] tracking-[0.02em] leading-relaxed md:leading-[2] text-zinc-800 dark:text-zinc-300 transition-all duration-500 placeholder-zinc-400 dark:placeholder-zinc-700 ${isTyping ? 'border-indigo-300 dark:border-indigo-500/50 ring-4 ring-indigo-100 dark:ring-indigo-500/10 -translate-y-1 bg-zinc-50 dark:bg-zinc-800/50' : 'hover:border-zinc-300 dark:hover:border-zinc-700 focus:border-indigo-300 dark:focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-500/10'}`}
              style={{ fontFamily: "'Lora', serif" }}
              placeholder={`Start writing your ${activeTask === 1 ? 'Task 1' : 'Task 2'} response here...`}
            />
            <div className="mt-6 flex justify-between items-center px-6">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <BarChart3 className={`w-4 h-4 transition-all duration-300 ${isTyping ? 'text-indigo-500 dark:text-indigo-400 animate-pulse' : ''}`} />
                <span className="text-sm font-medium">Word Count: <span className={`font-black transition-all duration-300 ${isTyping ? 'text-indigo-500 dark:text-indigo-400' : 'text-zinc-800 dark:text-zinc-300'}`}>{wordCount(activeTask === 1 ? submission.task1_content || '' : submission.task2_content || '')}</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Floating Task Switcher */}
        <div className="fixed bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 flex items-center bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-1.5 md:p-2 rounded-full shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] border border-zinc-200 dark:border-zinc-800 z-50 group hover:scale-105 transition-all duration-500 ring-4 md:ring-8 ring-zinc-100/50 dark:ring-zinc-950/50">
          <button
            onClick={() => setActiveTask(1)}
            className={`px-6 md:px-12 py-2.5 md:py-3.5 text-xs md:text-[0.95rem] font-black tracking-wide rounded-full transition-all duration-500 ${activeTask === 1 ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 scale-100' : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80'}`}
          >
            TASK 1
          </button>
          <div className="w-1 h-1 bg-zinc-200 dark:bg-zinc-700 rounded-full mx-1 md:mx-2" />
          <button
            onClick={() => setActiveTask(2)}
            className={`px-6 md:px-12 py-2.5 md:py-3.5 text-xs md:text-[0.95rem] font-black tracking-wide rounded-full transition-all duration-500 ${activeTask === 2 ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 scale-100' : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80'}`}
          >
            TASK 2
          </button>
        </div>
      </main>
    </div>
  );
};

const TeacherDashboard = ({ user, onMark }: { user: User; onMark: (sub: Submission) => void }) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    fetch(`/api/submissions/teacher/${user.id}`).then(res => res.json()).then(setSubmissions);
  }, [user.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'marking': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'submitted': return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
      default: return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20';
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 dark:bg-zinc-950 mesh-bg py-8 md:py-12 lg:py-16">
      <div className="responsive-container lg:max-w-5xl">
        <header className="mb-8 md:mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Instructor Dashboard
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-zinc-100 tracking-tighter mb-4">
            Teacher Portal
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Manage your marking queue with executive precision and high-impact feedback tools.
          </p>
        </header>

        <main className="premium-shell bg-white/60 dark:bg-zinc-900/40">
          <div className="p-6 md:p-10 border-b border-zinc-200/50 dark:border-zinc-800/50 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100">Submissions</h2>
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest leading-none mt-1">Real-time status</p>
              </div>
            </div>

            <div className="flex gap-4 w-full md:w-auto">
              <div className="flex-1 md:flex-none glass-card !rounded-2xl px-6 py-3 border-indigo-500/10 text-center">
                <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{submissions.filter(s => s.status === 'marking').length}</div>
                <div className="text-[9px] uppercase font-black text-zinc-400 tracking-widest">To Mark</div>
              </div>
              <div className="flex-1 md:flex-none glass-card !rounded-2xl px-6 py-3 border-emerald-500/10 text-center">
                <div className="text-2xl font-black text-emerald-600">{submissions.filter(s => s.status === 'completed' || s.status === 'support_done').length}</div>
                <div className="text-[9px] uppercase font-black text-zinc-400 tracking-widest">Done</div>
              </div>
            </div>
          </div>

          <div className="p-4 md:p-8">
            <div className="grid gap-3">
              {submissions.map((sub, idx) => (
                <motion.div
                  key={sub.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="interactive-card !p-4 md:!p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-5 group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-zinc-100 dark:bg-zinc-800/50 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 group-hover:shadow-xl group-hover:shadow-indigo-600/20">
                      <FileText className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5 focus-within:z-10">
                        <h3 className="font-black text-zinc-900 dark:text-zinc-100 text-lg leading-none">{sub.student_name}</h3>
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusColor(sub.status)}`}>
                          {sub.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold opacity-80 truncate uppercase tracking-tighter">{sub.exam_title}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end sm:min-w-[160px]">
                    {['checked', 'published', 'support_review', 'support_done', 'completed'].includes(sub.status) ? (
                      <div className="flex flex-col items-end">
                        <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none">
                          {sub.marks ? (sub.marks.reduce((acc: any, m: any) => acc + m.band_score, 0) / sub.marks.length).toFixed(1) : '-'}
                        </div>
                        <div className="text-[9px] uppercase font-black text-zinc-400 tracking-widest mt-1">Avg. Band Score</div>
                      </div>
                    ) : (
                      <button
                        onClick={() => onMark(sub)}
                        className="w-full sm:w-auto px-8 py-3.5 premium-gradient text-white text-sm font-black rounded-2xl hover:scale-105 transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-3"
                      >
                        Start Marking <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}

              {submissions.length === 0 && (
                <div className="py-20 text-center opacity-50">
                  <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                    <CheckCircle className="w-10 h-10 text-zinc-300 dark:text-zinc-600" />
                  </div>
                  <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-2 tracking-tight">Queue is Empty</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm font-bold uppercase tracking-widest">No pending assessments at this time.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const SupportDashboard = ({ user, onLogout }: { user: User; onLogout: () => void }) => {
  const [queue, setQueue] = useState<any[]>([]);
  const [activeItem, setActiveItem] = useState<any | null>(null);
  const [supportNotes, setSupportNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchQueue = () => {
    fetch('/api/support/queue').then(res => res.json()).then(setQueue);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleComplete = async () => {
    if (!supportNotes.trim()) return alert('Please provide support notes.');
    setIsSaving(true);
    const res = await fetch(`/api/support/${activeItem.id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ support_notes: supportNotes })
    });
    setIsSaving(false);
    if (res.ok) {
      alert('Notes saved and sent to student!');
      setActiveItem(null);
      setSupportNotes('');
      fetchQueue();
    }
  };

  if (activeItem) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col transition-colors duration-300 mesh-bg">
        <header className="glass-card bg-white/80 dark:bg-zinc-900/80 px-4 md:px-8 py-4 flex justify-between items-center sticky top-0 z-50 rounded-none border-t-0 border-x-0 border-b border-zinc-200/50 dark:border-zinc-800/50">
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveItem(null)} className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all hover:scale-110 active:scale-90 text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-800">
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <div className="hidden md:block">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Student Submission</div>
              <h1 className="font-black text-lg text-zinc-900 dark:text-zinc-100 truncate">{activeItem.student_name} — {activeItem.exam_title}</h1>
            </div>
          </div>
          <button
            onClick={handleComplete}
            disabled={isSaving}
            className="px-8 py-3 premium-gradient text-white font-black rounded-2xl hover:scale-105 transition-all shadow-xl shadow-indigo-500/20 active:scale-95 disabled:opacity-50 flex items-center gap-3"
          >
            {isSaving ? 'Saving...' : 'Publish Feedback'} <CheckCircle className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left panel: Original texts */}
          <div className="w-full lg:w-1/2 bg-white dark:bg-zinc-900/40 overflow-y-auto p-6 md:p-12 border-r border-zinc-200 dark:border-zinc-800/50">
            <div className="max-w-2xl mx-auto space-y-12">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-500/20">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight leading-none">Task 1 Response</h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500/60 mt-2">Analytical Report</p>
                  </div>
                </div>
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-br from-indigo-500/20 to-transparent rounded-[2.5rem] blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                  <div className="relative bg-white/50 dark:bg-zinc-950/40 backdrop-blur-md p-10 rounded-[2.5rem] border border-zinc-200/50 dark:border-zinc-800/50 shadow-xl font-serif text-xl leading-[1.8] text-zinc-800 dark:text-zinc-200 selection:bg-indigo-500/30">
                    {activeItem.task1_content}
                  </div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-600 shadow-sm border border-violet-500/20">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight leading-none">Task 2 Response</h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-500/60 mt-2">Opinion Essay</p>
                  </div>
                </div>
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-br from-violet-500/20 to-transparent rounded-[2.5rem] blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                  <div className="relative bg-white/50 dark:bg-zinc-950/40 backdrop-blur-md p-10 rounded-[2.5rem] border border-zinc-200/50 dark:border-zinc-800/50 shadow-xl font-serif text-xl leading-[1.8] text-zinc-800 dark:text-zinc-200 selection:bg-violet-500/30">
                    {activeItem.task2_content}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right panel: Teacher's Marks & Support Notes input */}
          <div className="w-full lg:w-1/2 overflow-y-auto p-6 md:p-12 bg-zinc-50 dark:bg-zinc-950/20">
            <div className="max-w-xl mx-auto space-y-10">
              <div className="glass-card !bg-white/90 dark:!bg-zinc-900/60 p-8 rounded-[2.5rem] border border-indigo-500/10">
                <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100 mb-8 flex items-center gap-3">
                  <div className="p-2 bg-indigo-500 rounded-lg text-white"><UserIcon className="w-5 h-5" /></div>
                  Teacher's Marks
                </h3>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-indigo-500/10 rounded-2xl p-6 text-center border border-indigo-500/10">
                    <div className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Task 1 Band</div>
                    <div className="text-4xl font-black text-zinc-900 dark:text-zinc-100">{activeItem.marks?.find((m: any) => m.task_number === 1)?.band_score || '-'}</div>
                  </div>
                  <div className="bg-violet-500/10 rounded-2xl p-6 text-center border border-violet-500/10">
                    <div className="text-[10px] font-black uppercase tracking-widest text-violet-500 mb-1">Task 2 Band</div>
                    <div className="text-4xl font-black text-zinc-900 dark:text-zinc-100">{activeItem.marks?.find((m: any) => m.task_number === 2)?.band_score || '-'}</div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-5 bg-zinc-100/50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50">
                    <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Teacher Feedback</div>
                    <div className="text-sm text-zinc-600 dark:text-zinc-400 italic leading-relaxed space-y-4">
                      <div><span className="font-black text-zinc-900 dark:text-zinc-100 not-italic mr-2">Task 1:</span> {activeItem.marks?.find((m: any) => m.task_number === 1)?.feedback || 'No feedback provided'}</div>
                      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-700/50"><span className="font-black text-zinc-900 dark:text-zinc-100 not-italic mr-2">Task 2:</span> {activeItem.marks?.find((m: any) => m.task_number === 2)?.feedback || 'No feedback provided'}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Identified Weaknesses</div>
                    <div className="flex flex-wrap gap-2">
                      {activeItem.mistake_tags && JSON.parse(activeItem.mistake_tags).length > 0 ? (
                        JSON.parse(activeItem.mistake_tags).map((tag: string) => (
                          <span key={tag} className="px-4 py-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-black rounded-xl border border-amber-500/10">{tag}</span>
                        ))
                      ) : (
                        <div className="text-xs font-medium text-zinc-400 italic">No specific tags identified by the teacher.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card !bg-white/95 dark:!bg-zinc-900 p-10 rounded-[3rem] border border-emerald-500/20 shadow-2xl shadow-emerald-500/10 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-colors duration-700" />
                <h3 className="text-xl font-black text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-4">
                  <div className="p-3 bg-emerald-500 rounded-2xl text-white shadow-lg shadow-emerald-500/30"><MessageSquare className="w-6 h-6" /></div>
                  Support Commentary
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8 font-semibold leading-relaxed">Provide high-impact, actionable advice to help the student elevate their writing score.</p>
                <div className="relative">
                  <textarea
                    value={supportNotes}
                    onChange={(e) => setSupportNotes(e.target.value)}
                    className="w-full h-80 p-10 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none resize-none text-lg text-zinc-800 dark:text-zinc-100 leading-[1.8] font-serif transition-all placeholder-zinc-400"
                    placeholder="Provide specific feedback on task response, grammatical precision, and vocabulary..."
                  />
                  <div className="absolute bottom-6 right-8 flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Professional Review</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 dark:bg-zinc-950 mesh-bg py-8 md:py-12 lg:py-16">
      <div className="responsive-container lg:max-w-5xl">
        <header className="mb-8 md:mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Support Center
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-zinc-100 tracking-tighter mb-4">
            Support Queue
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Review finalized assessments and ensure quality feedback delivery to all students.
          </p>
        </header>

        <main className="premium-shell bg-white/60 dark:bg-zinc-900/40">
          <div className="p-6 md:p-10 border-b border-zinc-200/50 dark:border-zinc-800/50 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100">Review Queue</h2>
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest leading-none mt-1">Pending approval</p>
              </div>
            </div>

            <div className="glass-card !rounded-2xl px-8 py-3 border-emerald-500/10 text-center">
              <div className="text-2xl font-black text-emerald-600">{queue.length}</div>
              <div className="text-[9px] uppercase font-black text-zinc-400 tracking-widest">Active Tickets</div>
            </div>
          </div>

          <div className="p-4 md:p-8">
            <div className="grid gap-3">
              {queue.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="interactive-card !p-4 md:!p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-emerald-500/10 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-500/10 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                      <FileText className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100 mb-0.5">{item.student_name}</h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 opacity-80">{item.exam_title}</p>
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                          By {item.teacher_name}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveItem(item)}
                    className="w-full sm:w-auto px-6 py-2.5 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-black rounded-xl hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                  >
                    Start Review <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}

              {queue.length === 0 && (
                <div className="py-24 text-center opacity-40">
                  <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <CheckCircle className="w-12 h-12 text-emerald-600" />
                  </div>
                  <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 mb-2 tracking-tight">Queue Healthy</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg font-medium">All student feedback has been delivered.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const AdminDashboard = ({ user }: { user: User }) => {
  const [stats, setStats] = useState<any>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [teachers, setTeachers] = useState<any[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'create' | 'assign' | 'assign-teachers' | 'reports' | 'teachers' | 'publish' | 'students'>('stats');
  const [teacherAssign, setTeacherAssign] = useState({
    session_id: '',
    teacher_id: ''
  });
  const [newStudent, setNewStudent] = useState({
    username: '',
    password: ''
  });

  // Custom Distribute Preview State
  const [previewPlan, setPreviewPlan] = useState<any[]>([]);
  const [originalSubsCount, setOriginalSubsCount] = useState(0);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  // Workload Modal
  const [workloads, setWorkloads] = useState<any[]>([]);
  const [viewingWorkloadSession, setViewingWorkloadSession] = useState<{ id: number, name: string } | null>(null);

  const [newExam, setNewExam] = useState({
    title: '',
    subject: 'IELTS Writing',
    exam_date: new Date().toISOString().split('T')[0],
    image_url: '',
    instructions: '',
    task1_prompt: '',
    task2_prompt: '',
    duration_mins: 60
  });
  const [bulkAssign, setBulkAssign] = useState({
    exam_id: '',
    session_name: '',
    exam_date: new Date().toISOString().split('T')[0],
    slot_type: 'M1'
  });

  const fetchData = useCallback(() => {
    fetch('/api/admin/stats').then(res => res.json()).then(setStats);
    fetch('/api/exams').then(res => res.json()).then(setExams);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchPendingSubmissions = () => {
    fetch('/api/admin/submissions').then(res => res.json()).then(setPendingSubmissions);
    setActiveTab('publish');
  };

  const fetchTeachers = () => {
    fetch('/api/admin/teachers').then(res => res.json()).then(setTeachers);
    fetch('/api/admin/submissions').then(res => res.json()).then(setPendingSubmissions);
    setActiveTab('teachers');
  };

  const fetchSessionsAndTeachers = () => {
    fetch('/api/admin/sessions').then(res => res.json()).then(setSessions);
    fetch('/api/admin/teachers').then(res => res.json()).then(setTeachers);
    setActiveTab('assign-teachers');
  };

  const handleAssignTeacher = async (e: FormEvent) => {
    e.preventDefault();
    if (!teacherAssign.teacher_id) return alert('Please select a teacher.');
    const res = await fetch('/api/admin/assign-teacher-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(teacherAssign)
    });
    if (res.ok) {
      alert('Teacher assigned successfully to the session!');
      fetchSessionsAndTeachers();
      setTeacherAssign({ session_id: '', teacher_id: '' });
    }
  };

  const fetchSessionWorkload = async (sessionId: number, sessionName: string) => {
    const res = await fetch(`/api/admin/session-workload/${sessionId}`);
    const data = await res.json();
    setWorkloads(data);
    setViewingWorkloadSession({ id: sessionId, name: sessionName });
  };

  const handleAutoDistribute = async () => {
    if (!teacherAssign.session_id) return alert('Please select a session first!');

    const res = await fetch('/api/admin/preview-distribution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: teacherAssign.session_id })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setPreviewPlan(data.plan);
      setOriginalSubsCount(data.total_to_distribute);
      setIsPreviewModalOpen(true);
    } else {
      alert(data.message || 'Auto-distribution failed.');
    }
  };

  const handleApplyDistribution = async () => {
    const totalAssigned = previewPlan.reduce((sum, t) => sum + Number(t.count), 0);
    if (totalAssigned !== originalSubsCount) {
      return alert(`Error: You must allocate exactly ${originalSubsCount} papers. Currently allocated: ${totalAssigned}.`);
    }

    const res = await fetch('/api/admin/apply-distribution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: teacherAssign.session_id, plan: previewPlan })
    });

    const data = await res.json();
    if (res.ok && data.success) {
      alert('Success! Papers have been distributed to the teachers.');
      setIsPreviewModalOpen(false);
      setPreviewPlan([]);
      fetchSessionsAndTeachers();
      setTeacherAssign({ session_id: '', teacher_id: '' });
    } else {
      alert(data.message || 'Failed to apply distribution.');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size should be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewExam({ ...newExam, image_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateExam = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/exams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExam)
    });
    if (res.ok) {
      alert('Exam version created successfully!');
      setNewExam({ title: '', subject: 'IELTS Writing', exam_date: new Date().toISOString().split('T')[0], image_url: '', instructions: '', task1_prompt: '', task2_prompt: '', duration_mins: 60 });
      fetchData();
      setActiveTab('stats');
    }
  };

  const handleCreateStudent = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudent)
    });
    if (res.ok) {
      alert('Student created successfully!');
      setNewStudent({ username: '', password: '' });
      fetchData();
    } else {
      const data = await res.json();
      alert(data.error || 'Failed to create student');
    }
  };

  const handleBulkAssign = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/assign-bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bulkAssign)
    });
    if (res.ok) {
      alert(`Session "${bulkAssign.session_name}" scheduled successfully!`);
      setBulkAssign({ exam_id: '', session_name: '', exam_date: new Date().toISOString().split('T')[0], slot_type: 'M1' });
      fetchData();
      setActiveTab('stats');
    }
  };

  const fetchReports = () => {
    fetch('/api/admin/reports').then(res => res.json()).then(setReports);
    setActiveTab('reports');
  };

  const filteredReports = reports.filter(r => {
    const matchesSearch = r.session_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.student_id?.toString().includes(searchQuery);
    const matchesDate = !dateFilter || r.exam_date === dateFilter;
    return matchesSearch && matchesDate;
  });

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("IELTS Writing - Global Results Report", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    if (searchQuery || dateFilter) {
      doc.text(`Filters: ${searchQuery ? `Search: ${searchQuery}` : ''} ${dateFilter ? `Date: ${dateFilter}` : ''}`, 14, 36);
    }

    const tableData = filteredReports.map(r => [
      r.student_id,
      r.student_name,
      `${r.session_name} (${r.slot_type})`,
      r.exam_title,
      r.exam_date,
      r.avg_score?.toFixed(1) || '-'
    ]);

    doc.autoTable({
      startY: 40,
      head: [['ID', 'Student', 'Session / Slot', 'Exam Version', 'Test Date', 'Band Score']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
    });

    doc.save(`IELTS_Results_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="responsive-container py-4 md:py-6 text-center">
      <header className="mb-8 flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight italic">Admin Center</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-xs md:text-sm font-medium">System management and analytics.</p>
        </div>

        <div className="inline-flex bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-xl overflow-x-auto hide-scrollbar border border-zinc-200 dark:border-zinc-800/50 mx-auto">
          {[
            { id: 'stats', label: 'Overview', icon: BarChart3 },
            { id: 'create', label: 'Add Question', icon: BookOpen },
            { id: 'assign', label: 'Bulk Assign', icon: Send },
            { id: 'assign-teachers', label: 'Assign Teachers', icon: UserIcon, onClick: fetchSessionsAndTeachers },
            { id: 'students', label: 'Manage Students', icon: UserIcon },
            { id: 'publish', label: 'Publish Results', icon: CheckCircle, onClick: fetchPendingSubmissions },
            { id: 'teachers', label: 'Teachers', icon: UserIcon, onClick: fetchTeachers },
            { id: 'reports', label: 'Reports', icon: FileText, onClick: fetchReports },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => tab.onClick ? tab.onClick() : setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-[10px] md:text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${activeTab === tab.id ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
            >
              <tab.icon className="w-3 h-3 md:w-3.5 md:h-3.5" /> {tab.label}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'stats' && (
        <>
          <div className="flex flex-wrap justify-center gap-4 mb-8 max-w-5xl mx-auto">
            {[
              { label: 'Students', value: stats?.totalStudents, icon: UserIcon, color: 'text-blue-600' },
              { label: 'Teachers', value: stats?.totalTeachers, icon: UserIcon, color: 'text-purple-600' },
              { label: 'Exams', value: stats?.totalExams, icon: BookOpen, color: 'text-indigo-600' },
              { label: 'Submissions', value: stats?.totalSubmissions, icon: FileText, color: 'text-emerald-600' },
            ].map((stat, i) => (
              <div key={i} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 md:p-4 shadow-sm hover:shadow-md transition-shadow min-w-[140px] md:min-w-[180px] flex-1 lg:flex-none">
                <div className={`${stat.color} mb-2 flex justify-center`}><stat.icon className="w-4 h-4" /></div>
                <div className="text-xl md:text-2xl font-black text-zinc-900 dark:text-zinc-100 leading-none">{stat.value || 0}</div>
                <div className="text-[9px] uppercase font-bold text-zinc-400 dark:text-zinc-500 tracking-tighter mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
          <div className="bg-indigo-900 dark:bg-indigo-950 rounded-2xl p-5 md:p-6 text-white shadow-xl border border-indigo-800 dark:border-indigo-900 max-w-5xl mx-auto">
            <h2 className="text-sm md:text-base font-bold mb-4 flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse transition-all"></span> System Status Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl backdrop-blur-sm">
                <h3 className="text-xs font-bold mb-1 text-indigo-100">High-Frequency Ready</h3>
                <p className="text-indigo-200/70 text-[10px] leading-relaxed">Supports up to 10 distinct tests per day with unique versioning.</p>
              </div>
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl backdrop-blur-sm">
                <h3 className="text-xs font-bold mb-1 text-indigo-100">Auto-Marking Sync</h3>
                <p className="text-indigo-200/70 text-[10px] leading-relaxed">Real-time visibility of teacher-submitted scores and marking progress.</p>
              </div>
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl backdrop-blur-sm">
                <h3 className="text-xs font-bold mb-1 text-indigo-100">Session Scheduling</h3>
                <p className="text-indigo-200/70 text-[10px] leading-relaxed">Automated mapping of students to specific date and time slots.</p>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'teachers' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 rounded-xl p-4 md:p-5 text-white shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold flex items-center gap-2 text-indigo-300">
                  <Send className="w-4 h-4" /> Automated Teacher Distribution
                </h2>
                <p className="text-zinc-500 text-[11px] mt-1">Papers are automatically distributed evenly among teachers upon student submission.</p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-xs font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter ml-1">Teacher Workload</h2>
              <div className="grid gap-2">
                {teachers.map(t => (
                  <div key={t.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 shadow-sm flex justify-between items-center">
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{t.username}</div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-600">#{t.id}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="text-center px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/10 rounded border border-amber-100 dark:border-amber-900/20">
                        <div className="text-[10px] font-black text-amber-600 dark:text-amber-500">{t.pending}</div>
                      </div>
                      <div className="text-center px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-900/10 rounded border border-emerald-100 dark:border-emerald-900/20">
                        <div className="text-[10px] font-black text-emerald-600 dark:text-emerald-500">{t.completed}</div>
                      </div>
                      <div className="text-center px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-900/10 rounded border border-indigo-100 dark:border-indigo-900/20">
                        <div className="text-[10px] font-black text-indigo-600 dark:text-indigo-400">{t.monthly_completed || 0}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-8">
              <h2 className="text-xs font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-3 ml-1">Active Marking Queue</h2>
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
                      <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Student</th>
                      <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Teacher</th>
                      <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {pendingSubmissions.map(sub => (
                      <tr key={sub.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                        <td className="px-4 py-2">
                          <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{sub.student_name}</div>
                          <div className="text-[10px] text-zinc-400 dark:text-zinc-500">{sub.exam_title}</div>
                        </td>
                        <td className="px-4 py-2">
                          <div className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">{sub.teacher_name || 'Unassigned'}</div>
                        </td>
                        <td className="px-4 py-2">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${sub.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                            }`}>
                            {sub.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'create' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 italic">Create New Exam Version</h2>
            <div className="text-[10px] font-black uppercase tracking-tighter text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">Admin Dashboard / Exam Creation</div>
          </div>

          <form onSubmit={handleCreateExam} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50">
                  <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Version Title</label>
                  <input type="text" value={newExam.title} onChange={e => setNewExam({ ...newExam, title: e.target.value })} className="w-full px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-xs font-medium" placeholder="Mock Exam V201" required />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50">
                    <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Subject</label>
                    <input type="text" value={newExam.subject} onChange={e => setNewExam({ ...newExam, subject: e.target.value })} className="w-full px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-xs font-medium" required />
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50">
                    <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Duration (Min)</label>
                    <input type="number" value={newExam.duration_mins} onChange={e => setNewExam({ ...newExam, duration_mins: parseInt(e.target.value) })} className="w-full px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-xs font-medium" required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50">
                    <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Test Date</label>
                    <input type="date" value={newExam.exam_date} onChange={e => setNewExam({ ...newExam, exam_date: e.target.value })} className="w-full px-2 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-xs dark:[color-scheme:dark]" required />
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50">
                    <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Task 1 Image (Upload)</label>
                    <div className="flex gap-2">
                      <label className="flex-1 cursor-pointer">
                        <div className="w-full px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none text-zinc-500 dark:text-zinc-400 text-xs font-medium flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors">
                          <Upload className="w-3 h-3" />
                          {newExam.image_url ? 'Change Image' : 'Select Image...'}
                        </div>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                      {newExam.image_url && (
                        <div className="w-8 h-8 rounded border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900 shrink-0">
                          <img src={newExam.image_url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50">
                  <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Optional Instructions</label>
                  <textarea value={newExam.instructions} onChange={e => setNewExam({ ...newExam, instructions: e.target.value })} className="w-full h-16 px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 resize-none text-zinc-900 dark:text-zinc-100 text-xs" placeholder="Instructions..." />
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50 h-[calc(50%-6px)]">
                  <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Task 1 Prompt</label>
                  <textarea value={newExam.task1_prompt} onChange={e => setNewExam({ ...newExam, task1_prompt: e.target.value })} className="w-full h-[120px] px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 resize-none text-[11px] leading-tight text-zinc-900 dark:text-zinc-100" required />
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800/50 h-[calc(50%-6px)]">
                  <label className="block text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-1">Task 2 Prompt</label>
                  <textarea value={newExam.task2_prompt} onChange={e => setNewExam({ ...newExam, task2_prompt: e.target.value })} className="w-full h-[120px] px-2 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded outline-none focus:ring-1 focus:ring-indigo-500 resize-none text-[11px] leading-tight text-zinc-900 dark:text-zinc-100" required />
                </div>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="px-10 py-2.5 bg-indigo-600 dark:bg-indigo-500 text-white text-xs font-black rounded hover:bg-indigo-700 dark:hover:bg-indigo-400 transition-all shadow-md active:scale-95 uppercase tracking-widest">Deploy Exam Version</button>
            </div>
          </form>
        </motion.div>
      )}

      {activeTab === 'assign' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Session Scheduling</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Define the session slot and assign students to the specific time window.</p>
            </div>
          </div>

          <form onSubmit={handleBulkAssign} className="space-y-8 text-left">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Exam Date</label>
                  <input
                    type="date"
                    value={bulkAssign.exam_date}
                    onChange={e => setBulkAssign({ ...bulkAssign, exam_date: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-zinc-900 dark:text-zinc-100 text-sm dark:[color-scheme:dark]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Session Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'M1', label: 'M1', time: '09:00-10:00' },
                      { id: 'M2', label: 'M2', time: '10:30-11:30' },
                      { id: 'A1', label: 'A1', time: '13:00-14:00' },
                      { id: 'A2', label: 'A2', time: '14:30-15:30' },
                      { id: 'E1', label: 'E1', time: '17:00-18:00' },
                      { id: 'E2', label: 'E2', time: '18:30-19:30' },
                    ].map(slot => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setBulkAssign({ ...bulkAssign, slot_type: slot.id })}
                        className={`p-2.5 rounded-xl border-2 transition-all text-center ${bulkAssign.slot_type === slot.id
                          ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                          : 'border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 hover:border-zinc-200 dark:hover:border-zinc-700'
                          }`}
                      >
                        <div className="text-base font-black">{slot.label}</div>
                        <div className="text-[10px] font-bold opacity-60">{slot.time}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Exam Version</label>
                  <select
                    value={bulkAssign.exam_id}
                    onChange={e => setBulkAssign({ ...bulkAssign, exam_id: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-zinc-900 dark:text-zinc-100 text-sm"
                    required
                  >
                    <option value="">Choose a version...</option>
                    {exams.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Internal Session Name</label>
                  <input
                    type="text"
                    value={bulkAssign.session_name}
                    onChange={e => setBulkAssign({ ...bulkAssign, session_name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-sm placeholder-zinc-400 dark:placeholder-zinc-600"
                    placeholder="e.g. Batch 01 - Morning"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button type="submit" className="w-full py-4 bg-zinc-900 dark:bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-all shadow-xl flex items-center justify-center gap-3 text-lg active:scale-[0.99]">
                Schedule Session & Assign Students <Send className="w-5 h-5" />
              </button>
              <p className="text-center text-zinc-400 dark:text-zinc-500 text-xs mt-3 font-medium">This will automatically map all {stats?.totalStudents || 0} students to this specific date and time slot.</p>
            </div>
          </form>
        </motion.div>
      )}

      {activeTab === 'assign-teachers' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <UserIcon className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Assign Teachers to Session</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Manually distribute submitted exams from a session to a specific teacher.</p>
            </div>
          </div>

          <form onSubmit={handleAssignTeacher} className="space-y-8 text-left">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Select Session</label>
                  <select
                    value={teacherAssign.session_id}
                    onChange={e => setTeacherAssign({ ...teacherAssign, session_id: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-zinc-900 dark:text-zinc-100 text-sm"
                    required
                  >
                    <option value="">Choose a session...</option>
                    {sessions.map(s => <option key={s.id} value={s.id}>{s.name} - #{s.session_number} ({s.exam_date})</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Select Teacher</label>
                  <select
                    value={teacherAssign.teacher_id}
                    onChange={e => setTeacherAssign({ ...teacherAssign, teacher_id: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-zinc-900 dark:text-zinc-100 text-sm"
                  >
                    <option value="">Choose a teacher...</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.username} (P:{t.pending})</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button type="submit" className="w-full py-4 bg-zinc-900 dark:bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-all shadow-xl flex items-center justify-center gap-3 text-lg active:scale-[0.99]">
                Assign Teacher to Session <Send className="w-5 h-5" />
              </button>

              <div className="relative flex items-center py-6">
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800"></div>
                <span className="flex-shrink-0 mx-4 text-zinc-400 dark:text-zinc-500 font-bold text-xs uppercase tracking-widest">OR</span>
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800"></div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  type="button"
                  onClick={async () => {
                    if (!teacherAssign.session_id) return alert('Please select a session first!');
                    const res = await fetch('/api/admin/preview-distribution', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ session_id: teacherAssign.session_id })
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                      const applyRes = await fetch('/api/admin/apply-distribution', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ session_id: teacherAssign.session_id, plan: data.plan })
                      });
                      const applyData = await applyRes.json();
                      if (applyRes.ok && applyData.success) {
                        alert('Success! Papers have been distributed to the teachers in One-Click.');
                        fetchSessionsAndTeachers();
                        setTeacherAssign({ session_id: '', teacher_id: '' });
                      } else {
                        alert(applyData.message || 'Failed to apply distribution.');
                      }
                    } else {
                      alert(data.message || 'Auto-distribution failed.');
                    }
                  }}
                  className="flex-1 py-4 bg-indigo-600 dark:bg-indigo-500 text-white font-bold rounded-2xl hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all shadow-lg flex items-center justify-center gap-3 text-sm active:scale-[0.99]"
                >
                  Quick Auto-Distribute <Send className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleAutoDistribute}
                  className="flex-1 py-4 bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-300 font-bold rounded-2xl hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all flex items-center justify-center gap-3 text-sm active:scale-[0.99]"
                >
                  Preview & Adjust Plan <UserIcon className="w-4 h-4" />
                </button>
              </div>
              <p className="text-center text-zinc-400 dark:text-zinc-500 text-[10px] mt-4 font-medium uppercase tracking-wide">Use One-Click for instant fair assignment, or Preview to tweak limits manually.</p>
            </div>
          </form>

          {/* Session Overview specifically for tracking teacher workloads */}
          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
            <h3 className="text-xs font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter mb-4 ml-1">Session Workload Tracker</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sessions.slice(0, 6).map(s => (
                <div key={s.id} className="flex flex-col bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl gap-2 hover:border-indigo-500 transition-colors group">
                  <div className="flex justify-between items-start">
                    <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate pr-2">{s.name}</div>
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded shrink-0">#{s.session_number}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-tighter">
                    <span>S: {s.submitted_students || 0} / T: {s.total_students || 0}</span>
                    <button onClick={() => fetchSessionWorkload(s.id, s.name)} className="text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">Details →</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Auto Distribute Modal */}
      <AnimatePresence>
        {isPreviewModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                <div>
                  <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">Review Distribution Plan</h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Adjust paper allocations before committing. Max 2 per teacher recommended.</p>
                </div>
                <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-4 py-2 rounded-xl text-center">
                  <div className="text-xs font-bold uppercase tracking-wider">Total Papers</div>
                  <div className="text-xl font-black">{previewPlan.reduce((sum, p) => sum + Number(p.count), 0)} / {originalSubsCount}</div>
                </div>
              </div>

              <div className="p-6 overflow-y-auto flex-1 bg-zinc-50/50 dark:bg-zinc-950/50">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {previewPlan.map(pt => (
                    <div key={pt.teacher_id} className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-4 rounded-xl flex items-center justify-between">
                      <span className="font-bold text-zinc-700 dark:text-zinc-300 truncate">{pt.username}</span>
                      <input
                        type="number"
                        min="0"
                        max={originalSubsCount}
                        value={pt.count}
                        onChange={e => {
                          const newVal = parseInt(e.target.value) || 0;
                          setPreviewPlan(prev => prev.map(p => p.teacher_id === pt.teacher_id ? { ...p, count: newVal } : p));
                        }}
                        className="w-16 px-2 py-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded text-center font-bold text-indigo-600 dark:text-indigo-400 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex justify-end gap-4">
                <button onClick={() => setIsPreviewModalOpen(false)} className="px-6 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
                  Cancel
                </button>
                <button onClick={handleApplyDistribution} disabled={previewPlan.reduce((sum, p) => sum + Number(p.count), 0) !== originalSubsCount} className="px-8 py-3 bg-indigo-600 dark:bg-indigo-500 text-white font-bold rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Confirm & Assign Papers
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {viewingWorkloadSession && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                <div>
                  <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">Teacher Workload</h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{viewingWorkloadSession.name}</p>
                </div>
                <button onClick={() => setViewingWorkloadSession(null)} className="p-2 bg-white dark:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700"><LogOut className="w-5 h-5 text-zinc-500 dark:text-zinc-400" /></button>
              </div>
              <div className="p-0 overflow-y-auto max-h-[60vh]">
                <table className="w-full text-left">
                  <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-widest font-bold sticky top-0">
                    <tr>
                      <th className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">Teacher</th>
                      <th className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">Assigned</th>
                      <th className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">Completed</th>
                      <th className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {workloads.map((wl, i) => (
                      <tr key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                        <td className="px-6 py-4 font-bold text-zinc-700 dark:text-zinc-300">{wl.username}</td>
                        <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">{wl.assigned_count}</td>
                        <td className="px-6 py-4 font-medium text-emerald-600 dark:text-emerald-400">{wl.completed_count || 0}</td>
                        <td className="px-6 py-4 text-xs font-bold text-zinc-400 dark:text-zinc-500">
                          {wl.assigned_count > 0 ? Math.round(((wl.completed_count || 0) / wl.assigned_count) * 100) : 0}%
                        </td>
                      </tr>
                    ))}
                    {workloads.length === 0 && (
                      <tr><td colSpan={4} className="p-8 text-center text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">No assignments found for this session yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {activeTab === 'publish' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Publish Results</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Review and synchronize checked papers to the Support Desk for feedback addition.</p>
              </div>
              <button
                onClick={async () => {
                  const checkedIds = pendingSubmissions.filter(s => s.status === 'checked').map(s => s.id);
                  if (checkedIds.length === 0) return alert('No papers to publish.');
                  if (!confirm(`Publish ${checkedIds.length} papers?`)) return;

                  for (const id of checkedIds) {
                    await fetch('/api/admin/publish', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ submission_id: id })
                    });
                  }
                  fetchPendingSubmissions();
                  alert('Bulk publication successful.');
                }}
                className="px-6 py-2 bg-emerald-600 text-white text-xs font-black rounded hover:bg-emerald-700 transition-all uppercase tracking-widest shadow-md"
              >
                Publish All Ready
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingSubmissions.filter(s => s.status === 'checked').map(sub => (
                <div key={sub.id} className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-4 rounded-xl flex flex-col justify-between group hover:border-indigo-500 transition-all">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate pr-2">{sub.student_name}</h3>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-500 mt-1">{sub.exam_title}</p>
                    <div className="mt-3 text-[9px] font-black text-indigo-500 uppercase tracking-tighter opacity-60">Teacher: {sub.teacher_name}</div>
                  </div>
                  <button
                    onClick={async () => {
                      const res = await fetch('/api/admin/publish', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ submission_id: sub.id })
                      });
                      if (res.ok) fetchPendingSubmissions();
                    }}
                    className="mt-4 w-full py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[10px] font-black text-zinc-600 dark:text-zinc-300 rounded hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all uppercase tracking-tighter"
                  >
                    Sync to Support
                  </button>
                </div>
              ))}
              {pendingSubmissions.filter(s => s.status === 'checked').length === 0 && (
                <div className="col-span-full py-12 text-center text-[11px] text-zinc-400 dark:text-zinc-600 font-bold uppercase tracking-tighter border-2 border-dashed border-zinc-100 dark:border-zinc-800/50 rounded-xl">
                  No papers ready for publication.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'students' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <UserIcon className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Add New Student</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Register a new student account to the database.</p>
            </div>
          </div>

          <form onSubmit={handleCreateStudent} className="space-y-6 text-left">
            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Username</label>
              <input
                type="text"
                value={newStudent.username}
                onChange={e => setNewStudent({ ...newStudent, username: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-sm"
                placeholder="e.g. HZ71"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Password</label>
              <input
                type="password"
                value={newStudent.password}
                onChange={e => setNewStudent({ ...newStudent, password: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 text-sm"
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl flex items-center justify-center gap-3 text-lg">
              Register Student <UserIcon className="w-5 h-5" />
            </button>
          </form>
        </motion.div>
      )}

      {activeTab === 'reports' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-end">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                <div>
                  <label className="block text-[9px] uppercase font-black text-zinc-400 dark:text-zinc-500 tracking-tighter mb-1">Search Database</label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Session or student..." className="w-full pl-9 pr-3 py-1.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-xs outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100" />
                  </div>
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-black text-zinc-400 dark:text-zinc-500 tracking-tighter mb-1">Filter Date</label>
                  <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="w-full px-3 py-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-xs outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 dark:[color-scheme:dark]" />
                </div>
              </div>
              <button onClick={handleExportPDF} className="px-4 py-2 bg-zinc-900 dark:bg-zinc-800 text-white text-[11px] font-black rounded hover:bg-indigo-600 transition-all flex items-center gap-2 uppercase tracking-tighter shadow-md">
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/30">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 italic">Global Results Report</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
                    <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Student</th>
                    <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Session Info</th>
                    <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Exam Version</th>
                    <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter">Date</th>
                    <th className="px-4 py-2.5 text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-tighter text-center">Band</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {filteredReports.map((report, i) => (
                    <tr key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                      <td className="px-4 py-1.5 font-bold text-zinc-900 dark:text-zinc-100 text-[11px]">{report.student_name}</td>
                      <td className="px-4 py-1.5">
                        <div className="text-zinc-900 dark:text-zinc-100 font-bold text-[10px]">{report.session_name}</div>
                        <div className="text-[9px] text-indigo-600 dark:text-indigo-400 font-black tracking-tighter">{report.slot_type}</div>
                      </td>
                      <td className="px-4 py-1.5 text-zinc-600 dark:text-zinc-400 text-[11px]">{report.exam_title}</td>
                      <td className="px-4 py-1.5 text-zinc-500 text-[10px]">{report.exam_date}</td>
                      <td className="px-4 py-1.5 text-center">
                        <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-black rounded text-[11px] border border-indigo-100/50 dark:border-indigo-800/30">{report.avg_score?.toFixed(1) || '-'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredReports.length === 0 && <div className="p-10 text-center text-[11px] text-zinc-400 dark:text-zinc-600 font-bold uppercase tracking-widest italic">No match.</div>}
          </div>
        </motion.div>
      )}
    </div>
  );
};

const MarkingInterface = ({ user, submissionId, onBack, onFinish }: { user: User; submissionId: number; onBack: () => void; onFinish: () => void }) => {
  const [data, setData] = useState<Submission | null>(null);
  const [activeTask, setActiveTask] = useState<1 | 2>(1);
  const [scores, setScores] = useState({
    criteria_ta: 6.0,
    criteria_cc: 6.0,
    criteria_lr: 6.0,
    criteria_gra: 6.0,
    feedback: '',
    annotations: '[]'
  });
  const [selection, setSelection] = useState<{ text: string, start: number, end: number } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/submissions/${submissionId}`).then(res => res.json()).then(sub => {
      setData(sub);
      const existingMark = sub.marks?.find((m: Mark) => m.task_number === activeTask);
      if (existingMark) {
        setScores({
          criteria_ta: existingMark.criteria_ta,
          criteria_cc: existingMark.criteria_cc,
          criteria_lr: existingMark.criteria_lr,
          criteria_gra: existingMark.criteria_gra,
          feedback: existingMark.feedback,
          annotations: existingMark.annotations || '[]'
        });
      } else {
        setScores({ criteria_ta: 6.0, criteria_cc: 6.0, criteria_lr: 6.0, criteria_gra: 6.0, feedback: '', annotations: '[]' });
      }
    });
  }, [submissionId, activeTask]);

  const handleSelection = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      // Check if the selection is within the student response container
      const container = document.getElementById('student-response-container');
      if (container) {
        // More robust check for selection container
        const range = sel.getRangeAt(0);
        const commonAncestor = range.commonAncestorContainer;
        if (container.contains(commonAncestor)) {
          setSelection({
            text: sel.toString().trim(),
            start: 0,
            end: 0
          });
          return;
        }
      }
    }
    setSelection(null);
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", handleSelection);
    return () => document.removeEventListener("selectionchange", handleSelection);
  }, [handleSelection]);

  const addAnnotation = () => {
    if (!selection) return;
    const currentAnnotations = JSON.parse(scores.annotations);
    const newAnnotation = {
      id: Date.now(),
      text: selection.text,
      note: '',
      timestamp: new Date().toISOString()
    };
    setScores(prev => ({ ...prev, annotations: JSON.stringify([...currentAnnotations, newAnnotation]) }));
    setSelection(null);
  };

  const updateAnnotationNote = (id: number, note: string) => {
    const currentAnnotations = JSON.parse(scores.annotations);
    const updated = currentAnnotations.map((a: any) => a.id === id ? { ...a, note } : a);
    setScores(prev => ({ ...prev, annotations: JSON.stringify(updated) }));
  };

  const removeAnnotation = (id: number) => {
    const currentAnnotations = JSON.parse(scores.annotations);
    const updated = currentAnnotations.filter((a: any) => a.id !== id);
    setScores(prev => ({ ...prev, annotations: JSON.stringify(updated) }));
  };

  const calculateBand = () => {
    const avg = (scores.criteria_ta + scores.criteria_cc + scores.criteria_lr + scores.criteria_gra) / 4;
    // IELTS Rounding: 6.25 -> 6.5, 6.75 -> 7.0
    const decimal = avg - Math.floor(avg);
    if (decimal < 0.25) return Math.floor(avg);
    if (decimal < 0.75) return Math.floor(avg) + 0.5;
    return Math.ceil(avg);
  };

  const handleSaveMark = async () => {
    setIsSaving(true);
    try {
      const band = calculateBand();
      const res = await fetch('/api/marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submission_id: submissionId,
          teacher_id: user.id,
          task_number: activeTask,
          ...scores,
          band_score: band,
          // Sending an empty array since mistake tags feature is removed
          mistake_tags: []
        })
      });
      if (res.ok) {
        const result = await res.json();
        if (result.completed) {
          onFinish();
        } else {
          alert('Task ' + activeTask + ' marks saved! Please complete the other task.');
          fetch(`/api/submissions/${submissionId}`).then(res => res.json()).then(setData);
        }
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save marks. Please check your connection.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!data) return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4 mesh-bg">
      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs animate-pulse">Initializing Interface...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col transition-colors duration-300 mesh-bg">
      <header className="glass-card !bg-white/80 dark:!bg-zinc-900/80 px-4 md:px-8 py-3 flex justify-between items-center sticky top-0 z-50 rounded-none border-t-0 border-x-0">
        <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
          <button onClick={onBack} className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all hover:scale-110 active:scale-90 text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-800">
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 leading-none mb-1">Marking Portal</div>
            <h1 className="font-black text-sm md:text-base text-zinc-900 dark:text-zinc-100 truncate">{data.student_name} — {data.exam_title}</h1>
          </div>
          <div className="hidden sm:flex bg-zinc-100/50 dark:bg-zinc-800/50 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-700/50 ml-4">
            {[1, 2].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTask(t as 1 | 2)}
                className={`px-6 py-1.5 text-xs font-black rounded-lg transition-all ${activeTask === t ? 'bg-white dark:bg-zinc-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                TASK {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button
            onClick={handleSaveMark}
            disabled={isSaving}
            className="px-8 py-2.5 premium-gradient text-white font-black rounded-xl hover:scale-105 transition-all shadow-xl shadow-indigo-500/20 active:scale-95 disabled:opacity-50 flex items-center gap-2 text-sm"
          >
            {isSaving ? 'Processing...' : 'Submit Evaluaton'} <Save className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        <div className="w-full lg:w-1/2 bg-white dark:bg-zinc-900/40 overflow-y-auto p-6 md:p-12 border-r border-zinc-200 dark:border-zinc-800/50">
          <div className="max-w-2xl mx-auto space-y-12">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-4xl font-black text-zinc-900 dark:text-zinc-100 tracking-tighter">Student Response</h2>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-indigo-500/10 text-indigo-500 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-500/10">Task {activeTask}</span>
                    <span className="text-zinc-400 dark:text-zinc-500 text-xs font-bold flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> {activeTask === 1 ? '20' : '40'} min suggest
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 text-center min-w-[100px]">
                  <div className="text-xl font-black text-zinc-900 dark:text-zinc-100">
                    {(() => {
                      const content = activeTask === 1 ? data.task1_content : data.task2_content;
                      return content?.trim() ? content.trim().split(/\s+/).length : 0;
                    })()}
                  </div>
                  <div className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Words</div>
                </div>
              </div>

              <div className="glass-card !p-8 !bg-indigo-50/30 dark:!bg-indigo-500/5 border-indigo-500/10 rounded-[2.5rem] relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                  <BookOpen className="w-12 h-12 text-indigo-500" />
                </div>
                <h3 className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                  <span className="w-5 h-px bg-indigo-500/30" /> Question Prompt
                </h3>
                <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200 italic leading-relaxed font-serif">
                  {activeTask === 1 ? (data.task1_prompt || 'Task prompt missing...') : (data.task2_prompt || 'Task prompt missing...')}
                </p>
                {activeTask === 1 && data.image_url && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-700 shadow-2xl">
                    <img src={data.image_url} alt="Reference" className="w-full h-auto" />
                  </motion.div>
                )}
              </div>

              <div id="student-response-container" className="prose prose-zinc dark:prose-invert max-w-none relative">
                <div className="bg-white/50 dark:bg-zinc-950/30 backdrop-blur-sm p-10 rounded-[3rem] border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                  <p className="text-2xl leading-[1.8] text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap font-serif selection:bg-indigo-500/20">
                    {activeTask === 1 ? data.task1_content : data.task2_content}
                  </p>
                </div>

                <AnimatePresence>
                  {selection && (
                    <motion.div
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 20, scale: 0.8 }}
                      className="fixed bottom-12 left-1/4 -translate-x-1/2 z-[100]"
                    >
                      <button
                        onMouseDown={(e: any) => { e.preventDefault(); addAnnotation(); }}
                        className="premium-gradient text-white px-8 py-4 rounded-full text-sm font-black shadow-2xl flex items-center gap-3 hover:scale-105 transition-all border border-white/20"
                      >
                        <Highlighter className="w-5 h-5 text-emerald-300" /> Annotate Selection
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-6 pt-12 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500 rounded-lg text-white shadow-lg shadow-indigo-500/20"><StickyNote className="w-4 h-4" /></div>
                  <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Active Annotations</h3>
                </div>
                <div className="grid gap-4">
                  {JSON.parse(scores.annotations).map((anno: any) => (
                    <motion.div
                      key={anno.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card !p-6 rounded-[2rem] relative group border-indigo-500/5 hover:border-indigo-500/20 transition-all"
                    >
                      <button
                        onClick={() => removeAnnotation(anno.id)}
                        className="absolute top-4 right-4 text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="text-sm font-black text-indigo-500 mb-4 flex items-center gap-3 italic">
                        <span className="w-1 h-1 bg-indigo-500 rounded-full" />
                        "{anno.text.substring(0, 100)}{anno.text.length > 100 ? '...' : ''}"
                      </div>
                      <textarea
                        value={anno.note}
                        onChange={(e) => updateAnnotationNote(anno.id, e.target.value)}
                        placeholder="Add your note here..."
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 text-sm font-medium outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/40 resize-none h-28 transition-all dark:text-zinc-300"
                      />
                    </motion.div>
                  ))}
                  {JSON.parse(scores.annotations).length === 0 && (
                    <div className="p-12 text-center bg-zinc-50/50 dark:bg-zinc-950/20 rounded-[2.5rem] border-2 border-dashed border-zinc-200 dark:border-zinc-800">
                      <Highlighter className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
                      <p className="text-sm text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest">Select text to begin annotating</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="w-full lg:w-1/2 overflow-y-auto p-6 md:p-12 bg-zinc-50/50 dark:bg-zinc-950/30 backdrop-blur-md">
          <div className="max-w-xl mx-auto space-y-10">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card !p-10 !bg-white/95 dark:!bg-zinc-900 rounded-[3rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8">
                <div className="w-28 h-28 rounded-full border-[6px] border-indigo-500/10 flex items-center justify-center bg-indigo-500/5">
                  <div className="text-center">
                    <motion.div key={calculateBand()} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-5xl font-black text-indigo-600 leading-none tracking-tighter">{calculateBand().toFixed(1)}</motion.div>
                    <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mt-1">Final Band</div>
                  </div>
                </div>
              </div>

              <h2 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 mb-12 tracking-tighter">Assessment</h2>

              <div className="space-y-10">
                {[
                  { id: 'criteria_ta', label: activeTask === 1 ? 'Task Achievement' : 'Task Response', icon: <Target className="w-4 h-4" /> },
                  { id: 'criteria_cc', label: 'Coherence & Cohesion', icon: <LayoutDashboard className="w-4 h-4" /> },
                  { id: 'criteria_lr', label: 'Lexical Resource', icon: <BookOpen className="w-4 h-4" /> },
                  { id: 'criteria_gra', label: 'Grammar Accuracy', icon: <Highlighter className="w-4 h-4" /> },
                ].map(crit => (
                  <div key={crit.id} className="group">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-500 dark:text-zinc-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">{(crit as any).icon}</div>
                        <label className="text-sm font-black text-zinc-900 dark:text-zinc-100 tracking-tight">{crit.label}</label>
                      </div>
                      <div className="px-4 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xl font-black text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 min-w-[50px] text-center">
                        {(scores as any)[crit.id]}
                      </div>
                    </div>
                    <div className="relative h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <input
                        type="range"
                        min="0" max="9" step="0.5"
                        value={(scores as any)[crit.id]}
                        onChange={(e) => setScores(prev => ({ ...prev, [crit.id]: parseFloat(e.target.value) }))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                      />
                      <motion.div
                        className="absolute top-0 left-0 h-full premium-gradient rounded-full"
                        initial={false}
                        animate={{ width: `${((scores as any)[crit.id] / 9) * 100}%` }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    </div>
                    <div className="flex justify-between mt-3 px-1">
                      <span className="text-[10px] font-black text-zinc-300 dark:text-zinc-600 uppercase tracking-widest">Low</span>
                      <span className="text-[10px] font-black text-zinc-300 dark:text-zinc-600 uppercase tracking-widest">Fluent</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card !p-10 !bg-white/95 dark:!bg-zinc-900 rounded-[3rem] shadow-2xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-zinc-900 dark:text-zinc-100 tracking-tighter leading-none">Executive Feedback</h3>
                  <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 mt-2 uppercase tracking-widest">Constructive Development</p>
                </div>
              </div>

              <div className="relative">
                <textarea
                  value={scores.feedback}
                  onChange={(e) => setScores(prev => ({ ...prev, feedback: e.target.value }))}
                  className="w-full h-64 p-8 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none resize-none text-base font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed transition-all shadow-inner"
                  placeholder="Analyze the student's performance..."
                />
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'exam' | 'marking' | 'thanks'>('dashboard');
  const [activeSubmission, setActiveSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    if (view === 'exam' || (view === 'thanks' && user?.role === 'student')) {
      window.history.pushState(null, '', window.location.href);
      const handlePopState = () => {
        window.history.pushState(null, '', window.location.href);
        if (view === 'exam') {
          alert("Navigation is locked during the exam. Please submit your work.");
        }
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [view, user]);

  const handleLogout = () => {
    setUser(null);
    setView('dashboard');
    setActiveSubmission(null);
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
        {!user ? (
          <Login onLogin={setUser} />
        ) : (
          <>
            {view === 'dashboard' && (
              <>
                <Navbar user={user} onLogout={handleLogout} />
                {user.role === 'student' ? (
                  <StudentDashboard
                    user={user}
                    onStartExam={(sub) => {
                      setActiveSubmission(sub);
                      setView('exam');
                    }}
                  />
                ) : user.role === 'teacher' ? (
                  <TeacherDashboard
                    user={user}
                    onMark={(sub) => {
                      setActiveSubmission(sub);
                      setView('marking');
                    }}
                  />
                ) : user.role === 'support' ? (
                  <SupportDashboard user={user} onLogout={handleLogout} />
                ) : (
                  <AdminDashboard user={user} />
                )}
              </>
            )}

            {view === 'exam' && activeSubmission && (
              <ExamMode
                user={user}
                submission={activeSubmission}
                onFinish={() => {
                  setView('thanks');
                }}
              />
            )}

            {view === 'thanks' && (
              <ThankYouPage
                user={user}
                onBack={() => {
                  setView('dashboard');
                  setActiveSubmission(null);
                }}
              />
            )}

            {view === 'marking' && activeSubmission && (
              <MarkingInterface
                user={user}
                submissionId={activeSubmission.id}
                onBack={() => {
                  setView('dashboard');
                  setActiveSubmission(null);
                }}
                onFinish={() => {
                  setView('thanks');
                }}
              />
            )}
          </>
        )}
      </div>
    </ThemeProvider>
  );
}
