import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as activityService from '../services/activityService';
import * as projectService from '../services/projectService';

const ACTION_LABELS = {
  NOTE_CREATED: 'created a note',
  NOTE_UPDATED: 'updated a note',
  NOTE_DELETED: 'deleted a note',
  FILE_UPLOADED: 'uploaded a file',
  FILE_DELETED: 'deleted a file',
};

export default function Analytics() {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      projectService.getProjectById(projectId),
      activityService.getProjectAnalytics(projectId),
      activityService.getProjectActivities(projectId),
    ])
      .then(([projRes, analyticsRes, activitiesRes]) => {
        if (!active) return;
        setProject(projRes.data);
        setAnalytics(analyticsRes.data);
        setActivities(activitiesRes.data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load project analytics.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-slate-500">
        Loading analytics...
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <Link to={`/projects/${projectId}`} className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
          &larr; Back to {project?.name || 'Project'}
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1 decoder-reveal">Contribution Analytics</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {analytics && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl p-5 card-animated bg-gradient-to-br from-white to-indigo-50/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Notes</p>
              <p className="text-3xl font-extrabold text-indigo-600 mt-1">{analytics.totalNotes}</p>
            </div>
            <div className="rounded-2xl p-5 card-animated bg-gradient-to-br from-white to-teal-50/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Files</p>
              <p className="text-3xl font-extrabold text-teal-600 mt-1">{analytics.totalFiles}</p>
            </div>
            <div className="rounded-2xl p-5 card-animated bg-gradient-to-br from-white to-fuchsia-50/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Members</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">{analytics.members?.length || 0}</p>
            </div>
          </div>

          {/* Member Contribution Breakdown */}
          <section className="rounded-2xl p-6 space-y-4 card-static">
            <h2 className="text-lg font-bold text-slate-900">Member Contributions</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Member</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 px-4">Notes Created</th>
                    <th className="py-2.5 pl-4">Files Uploaded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(analytics.members || []).map((m) => (
                    <tr key={m.userId}>
                      <td className="py-3 pr-4 font-semibold text-slate-800">{m.name}</td>
                      <td className="py-3 px-4 capitalize text-slate-500">{m.role}</td>
                      <td className="py-3 px-4 text-indigo-600 font-bold">{m.notesCreated}</td>
                      <td className="py-3 pl-4 text-teal-600 font-bold">{m.filesUploaded}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Recent Activity */}
      <section className="rounded-2xl p-6 space-y-4 card-static">
        <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
        {activities.length === 0 ? (
          <p className="text-sm text-slate-500">No activity recorded yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {activities.map((act) => (
              <li key={act._id} className="py-3 flex items-center justify-between gap-4">
                <p className="text-slate-700">
                  <span className="font-semibold text-slate-900">{act.user?.name || 'Member'}</span>{' '}
                  {ACTION_LABELS[act.action] || act.action}
                </p>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(act.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
