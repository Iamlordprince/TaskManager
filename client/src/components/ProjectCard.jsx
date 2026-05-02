import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  const memberCount = project.members?.length || 0;

  return (
    <Link to={`/projects/${project._id}`} className="block">
      <div className="card group cursor-pointer">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-100 text-lg group-hover:text-accent-light transition-colors truncate">
              {project.name}
            </h3>
            {project.description && (
              <p className="text-sm text-slate-400 mt-1 line-clamp-2">{project.description}</p>
            )}
          </div>
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-purple-500/20 flex items-center justify-center text-accent-light text-lg shrink-0">
            ◧
          </div>
        </div>

        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-800 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-700 flex items-center justify-center text-[9px]">👥</span>
            {memberCount} member{memberCount !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-700 flex items-center justify-center text-[9px]">📋</span>
            {project.taskCount ?? 0} task{(project.taskCount ?? 0) !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </Link>
  );
}
