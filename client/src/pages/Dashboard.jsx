import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import Navbar from '../components/Navbar';

const statusLabels = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const statusClasses = { todo: 'badge-todo', in_progress: 'badge-in-progress', done: 'badge-done' };

export default function Dashboard() {
  const { apiFetch, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/dashboard')
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [apiFetch]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center flex-1">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-100">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 mt-1">Here&apos;s your task overview</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard label="Total Tasks" value={stats?.total ?? 0} icon="📋" color="slate" />
          <StatCard label="To Do" value={stats?.todo ?? 0} icon="📝" color="accent" />
          <StatCard label="In Progress" value={stats?.inProgress ?? 0} icon="⚡" color="warning" />
          <StatCard label="Done" value={stats?.done ?? 0} icon="✅" color="success" />
          <StatCard label="Overdue" value={stats?.overdue ?? 0} icon="🔴" color="danger" />
        </div>

        {/* Recent Tasks */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-100">Recent Tasks</h2>
            <Link to="/projects" className="text-sm text-accent-light hover:text-accent transition-colors">
              View all →
            </Link>
          </div>

          {(!stats?.recentTasks || stats.recentTasks.length === 0) ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-4xl mb-3">📋</p>
              <p className="font-medium">No tasks yet</p>
              <p className="text-sm mt-1">
                {user?.role === 'admin' ? 'Create a project and add some tasks!' : 'Tasks assigned to you will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentTasks.map((task) => {
                const isOverdue = task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date();
                return (
                  <div
                    key={task._id}
                    className={`flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-800 hover:border-slate-700 transition-colors ${isOverdue ? 'border-danger/30' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`badge ${statusClasses[task.status]}`}>
                        {statusLabels[task.status]}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">{task.title}</p>
                        <p className="text-xs text-slate-500">
                          {task.project?.name}
                          {task.dueDate && <> · Due {formatDate(task.dueDate)}</>}
                          {isOverdue && <span className="text-danger ml-1">⚠ Overdue</span>}
                        </p>
                      </div>
                    </div>
                    {task.assignee && (
                      <span className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0" title={task.assignee.name}>
                        {task.assignee.name?.charAt(0)?.toUpperCase()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
