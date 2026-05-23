import { useState, useEffect } from 'react';
import { tasksAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const StatCard = ({ label, value, color, emoji }) => (
  <div className="card" style={{ flex: 1, minWidth: 140, borderColor: color + '44', animation: 'fadeUp 0.3s ease both' }}>
    <div style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>{emoji}</div>
    <div style={{ fontSize: '2rem', fontWeight: 800, color, fontFamily: 'var(--font-mono)' }}>{value ?? '—'}</div>
    <div style={{ fontSize: '0.8rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>{label}</div>
  </div>
);

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tasksAPI.getStats()
      .then(r => setStats(r.data.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 900 }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>
          {/* Hey, {user?.name?.split(' ')[0]} 👋 */}
          Welcome, {user?.name}👋
        </h1>
        <p style={{ color: 'var(--text2)' }}>
          {isAdmin ? 'You have admin access — manage everything from here.' : "Here's your task overview."}
        </p>
      </div>

      {/* Stats */}
      {loading ? (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          {[1,2,3,4].map(i => <div key={i} className="card" style={{ flex: 1, minWidth: 140, height: 100, background: 'var(--bg2)' }} />)}
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <StatCard label="Total Tasks"   value={stats?.total}       color="var(--text)"    emoji="📋" />
          <StatCard label="Pending"       value={stats?.pending}     color="#ffc107"        emoji="⏳" />
          <StatCard label="In Progress"   value={stats?.in_progress} color="var(--accent)"  emoji="⚡" />
          <StatCard label="Completed"     value={stats?.completed}   color="var(--accent3)" emoji="✅" />
        </div>
      )}

      {/* Quick actions */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/tasks">
            <button className="btn-primary">+ New Task</button>
          </Link>
          <Link to="/tasks">
            <button className="btn-ghost">View All Tasks</button>
          </Link>
          {isAdmin && (
            <Link to="/admin/users">
              <button className="btn-ghost">Manage Users</button>
            </Link>
          )}
        </div>
      </div>

      {/* Info card */}
      <div className="card" style={{ borderColor: 'rgba(108,99,255,0.3)' }}>
        <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--accent)' }}>🔑 Your Account</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.88rem' }}>
          {[
            ['Name', user?.name],
            ['Email', user?.email],
            ['Role', user?.role],
            ['Member since', user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'],
          ].map(([k, v]) => (
            <div key={k}>
              <span style={{ color: 'var(--text2)', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.06em' }}>{k}</span>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
