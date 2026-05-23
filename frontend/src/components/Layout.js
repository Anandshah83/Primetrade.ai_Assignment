import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navStyle = ({ isActive }) => ({
  display: 'flex', alignItems: 'center', gap: '0.6rem',
  padding: '0.65rem 1rem', borderRadius: '8px',
  fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none',
  transition: 'all 0.18s ease',
  color: isActive ? '#fff' : 'var(--text2)',
  background: isActive ? 'var(--accent)' : 'transparent',
  boxShadow: isActive ? '0 4px 14px rgba(108,99,255,0.35)' : 'none',
});

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '240px', minHeight: '100vh', background: 'var(--bg2)',
        borderRight: '1.5px solid var(--border)', padding: '1.5rem 1rem',
        display: 'flex', flexDirection: 'column', gap: '0.4rem',
        position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ marginBottom: '1.5rem', padding: '0 0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff', fontSize: '1rem' }}>T</div>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.03em' }}>TaskFlow</span>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
          <NavLink to="/dashboard" style={navStyle}>📊 Dashboard</NavLink>
          <NavLink to="/tasks"     style={navStyle}>✅ My Tasks</NavLink>
          {isAdmin && <NavLink to="/admin/users" style={navStyle}>👥 Users</NavLink>}
        </nav>

        {/* User info + logout */}
        <div style={{ borderTop: '1.5px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
          <div style={{ padding: '0 0.5rem', marginBottom: '0.75rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
              <span className={`badge badge-${user?.role}`}>{user?.role}</span>
            </div>
          </div>
          <button
            className="btn-ghost"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '2rem', overflow: 'auto', maxWidth: 'calc(100vw - 240px)' }}>
        <Outlet />
      </main>
    </div>
  );
}
