import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DecoderText from '../components/DecoderText';
import { useAuth } from '../context/AuthContext';
import * as projectService from '../services/projectService';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', scope: '' });
  const [saving, setSaving] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [sharingBusy, setSharingBusy] = useState(false);

  useEffect(() => {
    let active = true;

    projectService
      .getProjectById(id)
      .then((res) => {
        if (!active) return;
        setProject(res.data);
        setEditForm({
          name: res.data.name || '',
          description: res.data.description || '',
          scope: res.data.scope || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load project.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 text-slate-500">
        Loading project...
      </main>
    );
  }

  if (error && !project) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
        <Link to="/dashboard" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
          &larr; Back to Dashboard
        </Link>
      </main>
    );
  }

  const isOwner = String(project.owner?._id || project.owner) === String(user?._id);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSaving(true);

    try {
      const res = await projectService.updateProject(id, editForm);
      setProject(res.data);
      setEditing(false);
      setFeedback('Project updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this project? This action cannot be undone.')) return;
    try {
      await projectService.deleteProject(id);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project.');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setInviting(true);

    try {
      const res = await projectService.addMember(id, inviteEmail);
      setProject(res.data);
      setInviteEmail('');
      setFeedback(res.message || 'Member added.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to invite member.');
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    setError('');
    setFeedback('');
    try {
      const res = await projectService.removeMember(id, memberId);
      setProject(res.data);
      setFeedback('Member removed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove member.');
    }
  };

  const handleToggleSharing = async () => {
    setError('');
    setFeedback('');
    setSharingBusy(true);
    try {
      const res = project.isPublic
        ? await projectService.disableSharing(id)
        : await projectService.enableSharing(id);
      setProject((prev) => ({
        ...prev,
        isPublic: res.data.isPublic,
        shareToken: res.data.shareToken,
      }));
      setFeedback(res.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update public sharing.');
    } finally {
      setSharingBusy(false);
    }
  };

  const publicUrl = project.shareToken
    ? `${window.location.origin}/public/project/${project.shareToken}`
    : '';

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <Link to="/dashboard" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
          &larr; Back to Dashboard
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}

      {/* Project Header / Edit Card */}
      <section className="rounded-2xl p-6 sm:p-8 card-static">
        {editing ? (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Project Name</label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Scope</label>
              <input
                type="text"
                value={editForm.scope}
                onChange={(e) => setEditForm({ ...editForm, scope: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl gradient-btn text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  <DecoderText text={project.name} speed={28} />
                </h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {isOwner ? 'Owner' : 'Member'}
                </span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">
                {project.description || 'No description provided.'}
              </p>
              {project.scope && (
                <p className="text-xs text-slate-500">
                  Scope: <span className="text-slate-800 font-medium">{project.scope}</span>
                </p>
              )}
            </div>

            {isOwner && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-sm font-medium cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Team Members */}
      <section className="rounded-2xl p-6 space-y-5 card-static">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Team Members</h2>
            <p className="text-xs text-slate-500">
              Owner: {project.owner?.name} ({project.owner?.email})
            </p>
          </div>

          {isOwner && (
            <form onSubmit={handleInvite} className="flex gap-2 w-full sm:w-auto">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Invite registered user by email"
                className="flex-1 sm:w-64 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={inviting}
                className="px-4 py-1.5 rounded-xl gradient-btn text-sm font-semibold cursor-pointer"
              >
                {inviting ? 'Inviting...' : 'Invite'}
              </button>
            </form>
          )}
        </div>

        <ul className="divide-y divide-slate-100">
          {(project.members || []).map((member) => {
            const memberUser = member.user || {};
            const memberId = memberUser._id || member.user;
            const memberIsOwner = String(memberId) === String(project.owner?._id || project.owner);

            return (
              <li key={memberId} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{memberUser.name || 'User'}</p>
                  <p className="text-xs text-slate-500">{memberUser.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                    {member.role}
                  </span>
                  {isOwner && !memberIsOwner && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(memberId)}
                      className="text-xs font-medium text-rose-600 hover:text-rose-500 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Workspace Modules */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to={`/projects/${project._id}/notes`}
          className="rounded-2xl p-6 card-animated bg-gradient-to-br from-white to-indigo-50/70"
        >
          <h3 className="text-base font-bold text-slate-900 mb-1">Markdown Notes &rarr;</h3>
          <p className="text-sm text-slate-600">
            Create, edit, and preview collaborative project documentation.
          </p>
        </Link>
        <Link
          to={`/projects/${project._id}/ai`}
          className="rounded-2xl p-6 card-animated bg-gradient-to-br from-white to-fuchsia-50/70"
        >
          <h3 className="text-base font-bold text-slate-900 mb-1">Gemini AI Assistant &rarr;</h3>
          <p className="text-sm text-slate-600">
            Explain code, improve notes, generate docs, and draft READMEs.
          </p>
        </Link>
        <Link
          to={`/projects/${project._id}/files`}
          className="rounded-2xl p-6 card-animated bg-gradient-to-br from-white to-teal-50/70"
        >
          <h3 className="text-base font-bold text-slate-900 mb-1">Project Files &rarr;</h3>
          <p className="text-sm text-slate-600">
            Upload, preview, and download code files, Markdown docs, and images.
          </p>
        </Link>
        <Link
          to={`/projects/${project._id}/analytics`}
          className="rounded-2xl p-6 card-animated bg-gradient-to-br from-white to-amber-50/70"
        >
          <h3 className="text-base font-bold text-slate-900 mb-1">Contribution Analytics &rarr;</h3>
          <p className="text-sm text-slate-600">
            Track member notes, file uploads, and recent project activity.
          </p>
        </Link>
      </section>

      {/* Public Sharing (Owner Only) */}
      {isOwner && (
        <section className="rounded-2xl p-6 space-y-4 card-static">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Public Project Sharing</h2>
              <p className="text-xs text-slate-500">
                Allow anyone with the link to view read-only project info, notes, and shared files.
              </p>
            </div>
            <button
              type="button"
              disabled={sharingBusy}
              onClick={handleToggleSharing}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                project.isPublic
                  ? 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700'
                  : 'gradient-btn'
              }`}
            >
              {sharingBusy
                ? 'Updating...'
                : project.isPublic
                  ? 'Disable Public Link'
                  : 'Enable Public Link'}
            </button>
          </div>

          {project.isPublic && publicUrl && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                readOnly
                value={publicUrl}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(publicUrl);
                  setFeedback('Public link copied to clipboard.');
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Copy Link
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
