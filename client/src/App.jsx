import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import DecoderText from './components/DecoderText';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollHideSeek from './components/ScrollHideSeek';
import { AuthProvider, useAuth } from './context/AuthContext';
import AiAssistant from './pages/AiAssistant';
import Analytics from './pages/Analytics';
import Dashboard from './pages/Dashboard';
import Files from './pages/Files';
import Login from './pages/Login';
import Notes from './pages/Notes';
import ProjectDetails from './pages/ProjectDetails';
import PublicProject from './pages/PublicProject';
import Register from './pages/Register';
import api from './services/api';

const FEATURES = [
  {
    tag: '01 / AUTH',
    title: 'Secure JWT & Roles',
    desc: 'Bcrypt-hashed passwords, HTTP-only JWT cookies, and Owner/Member project permissions.',
    tint: 'from-white to-indigo-50/70',
  },
  {
    tag: '02 / PROJECTS',
    title: 'Team Collaboration',
    desc: 'Create scoped workspaces, invite registered teammates by email, and manage access.',
    tint: 'from-white to-fuchsia-50/70',
  },
  {
    tag: '03 / DOCS',
    title: 'Markdown Notes',
    desc: 'Write, split-edit, and preview GitHub-flavored Markdown documentation safely.',
    tint: 'from-white to-teal-50/70',
  },
  {
    tag: '04 / GEMINI AI',
    title: 'AI Code & READMEs',
    desc: 'Explain code snippets, improve notes, generate technical docs, and draft READMEs.',
    tint: 'from-white to-amber-50/70',
  },
  {
    tag: '05 / FILES',
    title: 'Cloud File Previews',
    desc: 'Upload code, Markdown, and images to Cloudinary with instant in-app previews.',
    tint: 'from-white to-sky-50/70',
  },
  {
    tag: '06 / INSIGHTS',
    title: 'Analytics & Sharing',
    desc: 'Track member contributions with MongoDB aggregations and share read-only links.',
    tint: 'from-white to-rose-50/70',
  },
];

function Home() {
  const { user } = useAuth();
  const [status, setStatus] = useState('checking');
  const [message, setMessage] = useState('Checking API connection...');

  useEffect(() => {
    let active = true;

    api
      .get('/health')
      .then((res) => {
        if (!active) return;
        setStatus('connected');
        setMessage(res.data?.message || 'API connected');
      })
      .catch(() => {
        if (!active) return;
        setStatus('offline');
        setMessage('Backend API not reachable (start server on port 5000)');
      });

    return () => {
      active = false;
    };
  }, []);

  const badgeColor =
    status === 'connected'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : status === 'offline'
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-24">
      {/* Hero Card */}
      <section className="min-h-[70vh] flex items-center justify-center">
        <div className="max-w-2xl w-full rounded-3xl p-8 sm:p-10 card-animated">
          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="decoder-badge text-xs font-mono font-semibold px-3 py-1 rounded-full text-indigo-700">
              <DecoderText text="AI WORKSPACE v1.0" speed={25} />
            </span>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${badgeColor}`}>
              {status === 'connected' ? 'API Online' : status === 'offline' ? 'API Offline' : 'Checking...'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
            Build together in{' '}
            <span className="gradient-text">
              <DecoderText text="CollabSphere" speed={35} />
            </span>
          </h1>
          <p className="text-slate-600 leading-relaxed mb-6">
            Manage developer projects, collaborate on Markdown documentation, preview code files, and unlock Gemini AI assistance in one bright, unified workspace.
          </p>

          <p className="text-xs sm:text-sm text-slate-700 font-mono bg-gradient-to-r from-indigo-50/80 via-white to-teal-50/80 border border-slate-200 rounded-xl px-4 py-3 mb-6">
            {message}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-xl gradient-btn text-sm font-semibold"
              >
                Go to Dashboard &rarr;
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl gradient-btn text-sm font-semibold"
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Scroll Hide-and-Seek + Text Decoder Feature Grid */}
      <section className="space-y-10 pb-16">
        <ScrollHideSeek className="text-center space-y-2">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-indigo-600">
            <DecoderText text="PLATFORM CAPABILITIES" triggerOnScroll speed={22} />
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Everything your dev team needs
          </h2>
        </ScrollHideSeek>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((item, index) => (
            <ScrollHideSeek key={item.tag} delay={(index % 3) * 80}>
              <div className={`h-full rounded-2xl p-6 card-animated bg-gradient-to-br ${item.tint}`}>
                <span className="inline-block text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full decoder-badge text-indigo-700 mb-3">
                  <DecoderText text={item.tag} triggerOnScroll speed={24} />
                </span>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  <DecoderText text={item.title} triggerOnScroll speed={26} />
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </ScrollHideSeek>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/public/project/:token" element={<PublicProject />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/projects/:id/notes" element={<Notes />} />
            <Route path="/projects/:id/ai" element={<AiAssistant />} />
            <Route path="/projects/:id/files" element={<Files />} />
            <Route path="/projects/:id/analytics" element={<Analytics />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
