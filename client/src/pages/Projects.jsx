import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ProjectCard from '../components/ProjectCard';

export default function Projects() {
  const { apiFetch, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchProjects = () => {
    apiFetch('/projects').then(setProjects).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(() => { fetchProjects(); }, [apiFetch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Project name is required'); return; }
    setCreating(true); setError('');
    try {
      await apiFetch('/projects', { method: 'POST', body: JSON.stringify(form) });
      setForm({ name: '', description: '' }); setShowCreate(false); fetchProjects();
    } catch (err) { setError(err.message); } finally { setCreating(false); }
  };

  if (loading) return (<><Navbar /><div className="flex items-center justify-center flex-1"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div></>);

  return (
    <><Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1">
        <div className="flex items-center justify-between mb-8">
          <div><h1 className="text-2xl font-bold text-slate-100">Projects</h1><p className="text-slate-400 mt-1 text-sm">{projects.length} project{projects.length !== 1 ? 's' : ''}</p></div>
          {isAdmin && <button onClick={() => setShowCreate(!showCreate)} className="btn btn-primary" id="create-project-btn">+ New Project</button>}
        </div>
        {showCreate && (
          <div className="card mb-6">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">Create New Project</h3>
            {error && <div className="bg-danger/10 border border-danger/30 text-danger text-sm rounded-lg p-3 mb-4">{error}</div>}
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="label" htmlFor="project-name">Project Name *</label><input id="project-name" type="text" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Website Redesign" autoFocus /></div>
              <div><label className="label" htmlFor="project-desc">Description</label><textarea id="project-desc" className="input min-h-[60px] resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional" /></div>
              <div className="flex gap-3"><button type="submit" disabled={creating} className="btn btn-primary" id="project-submit-btn">{creating ? 'Creating...' : 'Create Project'}</button><button type="button" onClick={() => { setShowCreate(false); setError(''); }} className="btn btn-secondary">Cancel</button></div>
            </form>
          </div>
        )}
        {projects.length === 0 ? (
          <div className="text-center py-20 text-slate-500"><p className="text-5xl mb-4">◧</p><p className="text-lg font-medium">No projects yet</p><p className="text-sm mt-1">{isAdmin ? 'Click "New Project" to get started!' : "You haven't been added to any projects yet."}</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{projects.map((p) => <ProjectCard key={p._id} project={p} />)}</div>
        )}
      </main>
    </>
  );
}
