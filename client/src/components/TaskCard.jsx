import { useAuth } from '../context/AuthContext';

const statusLabels = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const statusClasses = { todo: 'badge-todo', in_progress: 'badge-in-progress', done: 'badge-done' };

export default function TaskCard({ task, onStatusChange, onDelete, onEdit }) {
  const { isAdmin, user } = useAuth();

  const isOverdue =
    task.dueDate &&
    task.status !== 'done' &&
    new Date(task.dueDate) < new Date();

  const isAssignee = task.assignee?._id === user?.id || task.assignee === user?.id;

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className={`card group ${isOverdue ? 'border-danger/40' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-100 truncate">{task.title}</h4>
          {task.description && (
            <p className="text-sm text-slate-400 mt-1 line-clamp-2">{task.description}</p>
          )}
        </div>
        <span className={`badge ${statusClasses[task.status]} shrink-0`}>
          {statusLabels[task.status]}
        </span>
      </div>

      <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
        {task.assignee && (
          <span className="flex items-center gap-1">
            <span className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
              {task.assignee.name?.charAt(0)?.toUpperCase()}
            </span>
            {task.assignee.name}
          </span>
        )}
        {task.dueDate && (
          <span className={`flex items-center gap-1 ${isOverdue ? 'text-danger font-medium' : ''}`}>
            📅 {formatDate(task.dueDate)}
            {isOverdue && <span className="badge badge-overdue ml-1">Overdue</span>}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
        {(isAdmin || isAssignee) && (
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            className="input text-xs py-1 px-2 w-auto"
            id={`task-status-${task._id}`}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        )}
        {isAdmin && onEdit && (
          <button onClick={() => onEdit(task)} className="btn btn-secondary btn-sm">
            Edit
          </button>
        )}
        {isAdmin && onDelete && (
          <button onClick={() => onDelete(task._id)} className="btn btn-danger btn-sm">
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
