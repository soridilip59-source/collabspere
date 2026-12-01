import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import { useAuth } from '../context/AuthContext';
import * as projectService from '../services/projectService';

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', scope: '' });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchProjects = async () => {
    try {
      setError('');
      const res = await projectService.getProjects();
      setProjects(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setCreating(true);

    try {
      const res = await projectService.createProject(form);
      setProjects((prev) => [res.data, ...prev]);
      setForm({ name: '', description: '', scope: '' });
      setShowCreate(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create project.');
    } finally {
      setCreating(false);
    }
  };

  const ownedCount = projects.filter(
    (p) => String(p.owner?._id || p.owner) === String(user?._id)
  ).length;
  const sharedCount = projects.length - ownedCount;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, <span className="gradient-text">{user?.name}</span>
          </h1>
          <p className="text-sm text-slate-500">
            Manage your development projects, collaborators, and documentation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <Link
            to="/ai"
            className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-semibold transition"
          >
            Gemini AI Assistant
          </Link>
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl gradient-btn text-sm font-semibold cursor-pointer"
          >
            {showCreate ? 'Cancel' : '+ New Project'}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 card-animated bg-gradient-to-br from-white to-indigo-50/70">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Projects</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{projects.length}</p>
        </div>
        <div className="rounded-2xl p-5 card-animated bg-gradient-to-br from-white to-fuchsia-50/70">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Owned by You</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{ownedCount}</p>
        </div>
        <div className="rounded-2xl p-5 card-animated bg-gradient-to-br from-white to-teal-50/70">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Shared with You</p>
          <p className="text-3xl font-extrabold text-teal-600 mt-1">{sharedCount}</p>
        </div>
      </div>

      {/* Create Project Form */}
      {showCreate && (
        <section className="rounded-2xl p-6 card-static">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Create New Project</h2>
          {formError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="proj-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Project Name
                </label>
                <input
                  id="proj-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g., CollabSphere API"
                />
              </div>
              <div>
                <label htmlFor="proj-scope" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Scope (optional)
                </label>
                <input
                  id="proj-scope"
                  type="text"
                  value={form.scope}
                  onChange={(e) => setForm({ ...form, scope: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g., Backend REST API & Docs"
                />
              </div>
            </div>
            <div>
              <label htmlFor="proj-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
                Description (optional)
              </label>
              <textarea
                id="proj-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                placeholder="Briefly describe what your team is building..."
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 rounded-xl gradient-btn disabled:opacity-60 text-sm font-semibold cursor-pointer"
              >
                {creating ? 'Creating...' : 'Create Project'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Projects List */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-slate-500 text-sm">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
          <p className="text-slate-700 font-semibold mb-1">No projects yet</p>
          <p className="text-sm text-slate-500">
            Click &ldquo;+ New Project&rdquo; above to create your first workspace.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, index) => (
            <ProjectCard
              key={project._id}
              project={project}
              currentUserId={user?._id}
              index={index}
            />
          ))}
        </div>
      )}
    </main>
  );
}
