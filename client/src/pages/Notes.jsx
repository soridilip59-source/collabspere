import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as geminiService from '../services/geminiService';
import * as noteService from '../services/noteService';
import * as projectService from '../services/projectService';

export default function Notes() {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [viewMode, setViewMode] = useState('split');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      projectService.getProjectById(projectId),
      noteService.getProjectNotes(projectId),
    ])
      .then(([projRes, notesRes]) => {
        if (!active) return;
        setProject(projRes.data);
        const list = notesRes.data || [];
        setNotes(list);
        if (list.length > 0) {
          setSelectedNote(list[0]);
          setTitle(list[0].title);
          setContent(list[0].content || '');
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load project notes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const handleSelectNote = (note) => {
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content || '');
    setError('');
    setFeedback('');
  };

  const handleNewNote = () => {
    setSelectedNote(null);
    setTitle('');
    setContent('');
    setError('');
    setFeedback('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Note title is required.');
      return;
    }

    setError('');
    setFeedback('');
    setSaving(true);

    try {
      if (selectedNote) {
        const res = await noteService.updateNote(selectedNote._id, { title, content });
        const updated = res.data;
        setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
        setSelectedNote(updated);
        setFeedback('Note updated.');
      } else {
        const res = await noteService.createNote(projectId, { title, content });
        const created = res.data;
        setNotes((prev) => [created, ...prev]);
        setSelectedNote(created);
        setFeedback('Note created.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Delete this note?')) return;
    setError('');
    setFeedback('');

    try {
      await noteService.deleteNote(noteId);
      const remaining = notes.filter((n) => n._id !== noteId);
      setNotes(remaining);
      if (selectedNote?._id === noteId) {
        if (remaining.length > 0) {
          handleSelectNote(remaining[0]);
        } else {
          handleNewNote();
        }
      }
      setFeedback('Note deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete note.');
    }
  };

  const handleNoteAi = async (mode) => {
    if (!content.trim()) {
      setError('Write some note content first to use Gemini AI.');
      return;
    }
    setError('');
    setAiLoading(true);
    try {
      const res =
        mode === 'explain'
          ? await geminiService.explainContent({ content, type: 'note' })
          : await geminiService.improveNote({ title, content });
      setAiOutput(res.data?.result || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Gemini AI request failed.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-slate-500">
        Loading Markdown notes...
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to={`/projects/${projectId}`} className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
            &larr; Back to {project?.name || 'Project'}
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Markdown Notes</h1>
        </div>

        <button
          type="button"
          onClick={handleNewNote}
          className="px-4 py-2 rounded-xl gradient-btn text-sm font-semibold cursor-pointer self-start sm:self-auto"
        >
          + New Note
        </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Notes List */}
        <aside className="lg:col-span-1 rounded-2xl p-4 space-y-2 h-fit card-static">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-2 mb-2">
            Project Notes ({notes.length})
          </h2>

          {notes.length === 0 ? (
            <p className="text-xs text-slate-500 px-2 py-4">
              No notes yet. Create one using the editor.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {notes.map((note) => {
                const isActive = selectedNote?._id === note._id;
                return (
                  <li key={note._id}>
                    <button
                      type="button"
                      onClick={() => handleSelectNote(note)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'text-slate-700 hover:bg-slate-100/80'
                      }`}
                    >
                      <p className="font-semibold truncate">{note.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        By {note.createdBy?.name || 'Member'}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Editor & Preview */}
        <section className="lg:col-span-3 rounded-2xl p-6 card-static">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title (e.g., API Architecture)"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-900 font-medium focus:border-indigo-500 focus:outline-none"
              />

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
                {['write', 'split', 'preview'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`px-3 py-1.5 rounded-lg capitalize transition cursor-pointer ${
                      viewMode === mode
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`grid gap-4 ${
                viewMode === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {viewMode !== 'preview' && (
                <textarea
                  rows={16}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your Markdown documentation here..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none resize-y"
                />
              )}

              {viewMode !== 'write' && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 min-h-[24rem] overflow-auto text-sm text-slate-800 space-y-3 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:bg-slate-200/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_a]:text-indigo-600 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-indigo-300 [&_blockquote]:pl-3 [&_blockquote]:text-slate-600">
                  {content.trim() ? (
                    <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
                  ) : (
                    <p className="text-slate-400 italic">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              {selectedNote ? (
                <button
                  type="button"
                  onClick={() => handleDelete(selectedNote._id)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-sm font-medium cursor-pointer"
                >
                  Delete Note
                </button>
              ) : (
                <span />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleNoteAi('explain')}
                  className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-medium cursor-pointer disabled:opacity-60"
                >
                  {aiLoading ? 'Thinking...' : 'AI Explain'}
                </button>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleNoteAi('improve')}
                  className="px-3.5 py-2 rounded-xl border border-fuchsia-200 bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 text-sm font-medium cursor-pointer disabled:opacity-60"
                >
                  {aiLoading ? 'Thinking...' : 'AI Improve'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl gradient-btn disabled:opacity-60 text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : selectedNote ? 'Save Changes' : 'Create Note'}
                </button>
              </div>
            </div>
          </form>

          {aiOutput && (
            <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                  Gemini AI Suggestion
                </span>
                <button
                  type="button"
                  onClick={() => setAiOutput('')}
                  className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              <div className="text-sm text-slate-800 space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_code]:bg-white [&_code]:px-1 [&_code]:rounded">
                <Markdown remarkPlugins={[remarkGfm]}>{aiOutput}</Markdown>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
