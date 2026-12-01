import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as projectService from '../services/projectService';

export default function PublicProject() {
  const { token } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    projectService
      .getPublicProject(token)
      .then((res) => {
        if (active) setProject(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'This public project link is invalid or sharing has been disabled.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 text-slate-500">
        Loading public project...
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900 mb-2">Project Unavailable</h1>
          <p className="text-sm text-rose-700">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="rounded-2xl p-6 sm:p-8 space-y-3 card-static">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-900 decoder-reveal">{project.name}</h1>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Public Read-Only
          </span>
        </div>
        <p className="text-sm text-slate-600">
          {project.description || 'No description provided.'}
        </p>
        <div className="text-xs text-slate-500 flex flex-wrap gap-4 pt-2">
          <span>Owner: {project.ownerName}</span>
          {project.scope && <span>Scope: {project.scope}</span>}
        </div>
      </section>

      {/* Public Notes */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Documentation Notes ({project.notes?.length || 0})
        </h2>
        {!project.notes?.length ? (
          <p className="text-sm text-slate-500">No notes published.</p>
        ) : (
          <div className="space-y-4">
            {project.notes.map((note) => (
              <article
                key={note._id}
                className="rounded-2xl p-6 space-y-3 card-animated"
              >
                <h3 className="text-base font-bold text-indigo-700">{note.title}</h3>
                <div className="text-sm text-slate-700 space-y-2 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_code]:bg-slate-200/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto">
                  <Markdown remarkPlugins={[remarkGfm]}>{note.content || ''}</Markdown>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Public Files */}
      <section className="rounded-2xl p-6 space-y-3 card-static">
        <h2 className="text-lg font-bold text-slate-900">
          Shared Files ({project.files?.length || 0})
        </h2>
        {!project.files?.length ? (
          <p className="text-sm text-slate-500">No files shared.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {project.files.map((file) => (
              <li key={file._id} className="py-3 flex items-center justify-between gap-4">
                <span className="text-slate-800 font-medium truncate">{file.originalName}</span>
                <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 shrink-0"
                >
                  Open / Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
