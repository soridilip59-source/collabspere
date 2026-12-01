import { Link } from 'react-router-dom';

export default function ProjectCard({ project, currentUserId, index = 0 }) {
  const isOwner = String(project.owner?._id || project.owner) === String(currentUserId);
  const memberCount = project.members?.length || 1;

  return (
    <Link
      to={`/projects/${project._id}`}
      style={{ animationDelay: `${Math.min(index * 60, 300)}ms` }}
      className="group block rounded-2xl p-6 card-animated"
    >
      <div className="h-1 w-12 rounded-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-teal-500 mb-4 group-hover:w-20 transition-all duration-300" />

      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition line-clamp-1">
          {project.name}
        </h3>
        <span
          className={`shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
            isOwner
              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
              : 'bg-teal-50 text-teal-700 border-teal-200'
          }`}
        >
          {isOwner ? 'Owner' : 'Member'}
        </span>
      </div>

      <p className="text-sm text-slate-600 line-clamp-2 min-h-[2.5rem] mb-4">
        {project.description || 'No description provided.'}
      </p>

      {project.scope && (
        <p className="text-xs text-slate-500 mb-4 line-clamp-1">
          Scope: <span className="text-slate-700 font-medium">{project.scope}</span>
        </p>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
        <span>By {project.owner?.name || 'Unknown'}</span>
        <span className="font-medium text-slate-600">
          {memberCount} {memberCount === 1 ? 'member' : 'members'}
        </span>
      </div>
    </Link>
  );
}
