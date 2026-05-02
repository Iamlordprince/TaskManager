import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { apiFetch, isAdmin, user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState({ open: false, task: null });
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [showMembers, setShowMembers] = useState(false);

  const fetchProject = useCallback(() => {
    apiFetch(`/projects/${id}`)
      .then((data) => { setProject(data); setLoading(false); })
      .catch(() => { navigate('/projects'); });
  }, [apiFetch, id, navigate]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  const handleTaskSubmit = async (form) => {
    try {
      if (taskModal.task) {
        await apiFetch(`/tasks/${taskModal.task._id}`, { method: 'PUT', body: JSON.stringify(form) });
      } else {
        await apiFetch('/tasks', { method: 'POST', body: JSON.stringify({ ...form, project: id }) });
      }
      setTaskModal({ open: false, task: null });
      fetchProject();
    } catch (err) { alert(err.message); }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await apiFetch(`/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify({ status }) });
      fetchProject();
    } catch (err) { alert(err.message); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try { await apiFetch(`/tasks/${taskId}`, { method: 'DELETE' }); fetchProject(); }
    catch (err) { alert(err.message); }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    setAddingMember(true); setMemberError('');
    try {
      await apiFetch(`/projects/${id}/members`, { method: 'POST', body: JSON.stringify({ email: memberEmail }) });
      setMemberEmail(''); fetchProject();
    } catch (err) { setMemberError(err.message); }
    finally { setAddingMember(false); }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try { await apiFetch(`/projects/${id}/members/${userId}`, { method: 'DELETE' }); fetchProject(); }
    catch (err) { alert(err.message); }
  };

  const handleDeleteProject = async () => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try { await apiFetch(`/projects/${id}`, { method: 'DELETE' }); navigate('/projects'); }
    catch (err) { alert(err.message); }
  };

  if (loading) return (<><Navbar /><div className="flex items-center justify-center flex-1"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div></>);
  if (!project) return null;

  const tasks = project.tasks || [];
  const columns = [
    { key: 'todo', label: 'To Do', color: 'accent' },
    { key: 'in_progress', label: 'In Progress', color: 'warning' },
    { key: 'done', label: 'Done', color: 'success' },
  ];
  const allMembers = [...(project.members || [])];
  if (project.owner && !allMembers.find((m) => m._id === project.owner._id)) {
    allMembers.unshift(project.owner);
  }

  return (
    <><Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
          <div>
            <button onClick={() => navigate('/projects')} className="text-sm text-slate-500 hover:text-slate-300 transition-colors mb-2">← Back to Projects</button>
            <h1 className="text-2xl font-bold text-slate-100">{project.name}</h1>
            {project.description && <p className="text-slate-400 mt-1 text-sm">{project.description}</p>}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setShowMembers(!showMembers)} className="btn btn-secondary btn-sm">👥 Members ({project.members?.length || 0})</button>
            {isAdmin && <button onClick={() => setTaskModal({ open: true, task: null })} className="btn btn-primary btn-sm" id="add-task-btn">+ Add Task</button>}
            {isAdmin && <button onClick={handleDeleteProject} className="btn btn-danger btn-sm" id="delete-project-btn">Delete</button>}
          </div>
        </div>

        {/* Members Panel */}
        {showMembers && (
          <div className="card mb-6">
            <h3 className="font-semibold text-slate-100 mb-3">Team Members</h3>
            {isAdmin && (
              <form onSubmit={handleAddMember} className="flex gap-2 mb-3">
                <input type="email" className="input flex-1" placeholder="Add member by email" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} id="member-email-input" />
                <button type="submit" disabled={addingMember} className="btn btn-primary btn-sm" id="add-member-btn">{addingMember ? '...' : 'Add'}</button>
              </form>
            )}
            {memberError && <p className="text-sm text-danger mb-2">{memberError}</p>}
            <div className="space-y-2">
              {project.owner && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                  <div className="flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center text-xs text-white font-bold">{project.owner.name?.charAt(0)?.toUpperCase()}</span><span className="text-sm text-slate-200">{project.owner.name}</span><span className="badge badge-admin">Owner</span></div>
                </div>
              )}
              {(project.members || []).map((m) => (
                <div key={m._id} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                  <div className="flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs text-slate-300 font-bold">{m.name?.charAt(0)?.toUpperCase()}</span><span className="text-sm text-slate-200">{m.name}</span><span className="text-xs text-slate-500">{m.email}</span></div>
                  {isAdmin && <button onClick={() => handleRemoveMember(m._id)} className="btn btn-danger btn-sm">Remove</button>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Task Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key}>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className={`font-semibold text-sm text-${col.color}`}>{col.label}</h3>
                  <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{colTasks.length}</span>
                </div>
                <div className="space-y-3">
                  {colTasks.length === 0 ? (
                    <div className="text-center py-8 text-slate-600 text-sm border border-dashed border-slate-800 rounded-lg">No tasks</div>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} onEdit={isAdmin ? (t) => setTaskModal({ open: true, task: t }) : undefined} />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <TaskModal open={taskModal.open} onClose={() => setTaskModal({ open: false, task: null })} onSubmit={handleTaskSubmit} task={taskModal.task} members={allMembers} />
    </>
  );
}
