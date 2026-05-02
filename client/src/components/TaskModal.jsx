import { useState, useEffect } from 'react';

export default function TaskModal({ open, onClose, onSubmit, task, members = [] }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    dueDate: '',
    assignee: '',
  });
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        assignee: task.assignee?._id || task.assignee || '',
      });
    } else {
      setForm({ title: '', description: '', status: 'todo', dueDate: '', assignee: '' });
    }
    setErrors([]);
  }, [task, open]);

  const validate = () => {
    const errs = [];
    if (!form.title.trim()) errs.push('Title is required');
    setErrors(errs);
    return errs.length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      assignee: form.assignee || null,
      dueDate: form.dueDate || null,
    });
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-slate-100 mb-4">
          {task ? 'Edit Task' : 'Create Task'}
        </h3>

        {errors.length > 0 && (
          <div className="bg-danger/10 border border-danger/30 text-danger text-sm rounded-lg p-3 mb-4">
            {errors.join('. ')}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="task-title">Title *</label>
            <input
              id="task-title"
              type="text"
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Enter task title"
              autoFocus
            />
          </div>

          <div>
            <label className="label" htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              className="input min-h-[80px] resize-y"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional description"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="task-status">Status</label>
              <select
                id="task-status"
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          </div>

          {members.length > 0 && (
            <div>
              <label className="label" htmlFor="task-assignee">Assign To</label>
              <select
                id="task-assignee"
                className="input"
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="btn btn-primary flex-1" id="task-submit-btn">
              {task ? 'Update Task' : 'Create Task'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
