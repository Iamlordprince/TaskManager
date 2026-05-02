import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-7xl font-bold bg-gradient-to-r from-accent to-purple-500 bg-clip-text text-transparent">404</p>
        <h1 className="text-xl font-semibold text-slate-100 mt-4">Page not found</h1>
        <p className="text-slate-400 text-sm mt-2">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/dashboard" className="btn btn-primary mt-6 inline-flex">Go to Dashboard</Link>
      </div>
    </div>
  );
}
