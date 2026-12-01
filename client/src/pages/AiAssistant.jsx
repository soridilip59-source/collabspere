import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as geminiService from '../services/geminiService';
import * as noteService from '../services/noteService';
import * as projectService from '../services/projectService';

const TABS = [
  { id: 'explain', label: 'Explain Code / Note' },
  { id: 'improve', label: 'Improve Note' },
  { id: 'docs', label: 'Generate Docs' },
  { id: 'readme', label: 'Generate README' },
];

export default function AiAssistant() {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [activeTab, setActiveTab] = useState('explain');

  const [explainType, setExplainType] = useState('code');
  const [contentInput, setContentInput] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [readmeForm, setReadmeForm] = useState({
    projectName: '',
    description: '',
    features: '',
    techStack: 'React, Node.js, Express, MongoDB, Gemini AI',
  });

  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!projectId) return;
    let active = true;

    Promise.all([
      projectService.getProjectById(projectId),
      noteService.getProjectNotes(projectId),
    ])
      .then(([projRes, notesRes]) => {
        if (!active) return;
        const proj = projRes.data;
        setProject(proj);
        setNotes(notesRes.data || []);
        setReadmeForm((prev) => ({
          ...prev,
          projectName: proj?.name || '',
          description: proj?.description || '',
        }));
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load project context.');
        }
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const handleLoadNote = (noteId) => {
    const found = notes.find((n) => n._id === noteId);
    if (!found) return;
    setNoteTitle(found.title);
    setContentInput(found.content || '');
  };

  const handleRunAi = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setLoading(true);

    try {
      let res;
      if (activeTab === 'explain') {
        res = await geminiService.explainContent({
          content: contentInput,
          type: explainType,
        });
      } else if (activeTab === 'improve') {
        res = await geminiService.improveNote({
          title: noteTitle,
          content: contentInput,
        });
      } else if (activeTab === 'docs') {
        res = await geminiService.generateDocs({
          code: contentInput,
          language,
        });
      } else {
        res = await geminiService.generateReadme(readmeForm);
      }

      setResult(res.data?.result || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Gemini AI request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setFeedback('Copied AI output to clipboard.');
  };

  const handleSaveAsNote = async () => {
    if (!result) return;
    setError('');
    setFeedback('');

    const defaultTitle =
      activeTab === 'readme'
        ? 'README.md (AI Generated)'
        : activeTab === 'docs'
          ? 'Technical Documentation (AI)'
          : 'AI Assistant Output';

    try {
      await noteService.createNote(projectId, {
        title: defaultTitle,
        content: result,
      });
      setFeedback(`Saved as "${defaultTitle}" in Project Notes.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save output as note.');
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <Link
          to={projectId ? `/projects/${projectId}` : '/dashboard'}
          className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
        >
          &larr; Back to {projectId ? project?.name || 'Project' : 'Dashboard'}
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">
          <span className="gradient-text">Gemini AI</span> Assistant
        </h1>
        <p className="text-sm text-slate-500">
          Explain code or notes, improve documentation, and generate READMEs securely via the backend.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setError('');
              setFeedback('');
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === tab.id
                ? 'gradient-btn'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <section className="rounded-2xl p-6 card-static">
          <form onSubmit={handleRunAi} className="space-y-4">
            {(activeTab === 'explain' || activeTab === 'improve') && notes.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Load from Project Notes (optional)
                </label>
                <select
                  onChange={(e) => handleLoadNote(e.target.value)}
                  defaultValue=""
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="" disabled>
                    Select a project note...
                  </option>
                  {notes.map((n) => (
                    <option key={n._id} value={n._id}>
                      {n.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {activeTab === 'explain' && (
              <div className="flex items-center gap-4 text-sm">
                <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="explainType"
                    value="code"
                    checked={explainType === 'code'}
                    onChange={() => setExplainType('code')}
                  />
                  Source Code
                </label>
                <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="explainType"
                    value="note"
                    checked={explainType === 'note'}
                    onChange={() => setExplainType('note')}
                  />
                  Markdown Note
                </label>
              </div>
            )}

            {activeTab === 'docs' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Language
                </label>
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="e.g., JavaScript, Python"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            {activeTab === 'readme' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Project Name
                  </label>
                  <input
                    type="text"
                    required
                    value={readmeForm.projectName}
                    onChange={(e) =>
                      setReadmeForm({ ...readmeForm, projectName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={readmeForm.description}
                    onChange={(e) =>
                      setReadmeForm({ ...readmeForm, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Key Features
                  </label>
                  <textarea
                    rows={3}
                    value={readmeForm.features}
                    onChange={(e) =>
                      setReadmeForm({ ...readmeForm, features: e.target.value })
                    }
                    placeholder="e.g., Auth, Markdown notes, Gemini AI, File uploads"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Tech Stack
                  </label>
                  <input
                    type="text"
                    value={readmeForm.techStack}
                    onChange={(e) =>
                      setReadmeForm({ ...readmeForm, techStack: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {activeTab === 'improve'
                    ? 'Note Content'
                    : activeTab === 'docs'
                      ? 'Source Code'
                      : explainType === 'note'
                        ? 'Note Content'
                        : 'Source Code'}
                </label>
                <textarea
                  rows={14}
                  required
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Paste code or Markdown content here..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none resize-y"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl gradient-btn disabled:opacity-60 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {loading ? 'Generating with Gemini...' : 'Run Gemini AI'}
            </button>
          </form>
        </section>

        {/* Output Panel */}
        <section className="rounded-2xl p-6 flex flex-col card-static">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              AI Output
            </h2>
            {result && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Copy
                </button>
                {projectId && (
                  <button
                    type="button"
                    onClick={handleSaveAsNote}
                    className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-700 cursor-pointer"
                  >
                    Save as Note
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 p-4 min-h-[24rem] max-h-[36rem] overflow-auto text-sm text-slate-800 space-y-3 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:bg-slate-200/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto">
            {result ? (
              <Markdown remarkPlugins={[remarkGfm]}>{result}</Markdown>
            ) : (
              <p className="text-slate-400 italic">
                Submit a request on the left to view Gemini AI&apos;s response here.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
