import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { usersAPI } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersAPI.getAll({ page, limit: 15 });
      setUsers(data.data);
      setMeta(data.meta);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleChange = async (id, role) => {
    try {
      const { data } = await usersAPI.updateRole(id, role);
      setUsers(u => u.map(x => x.id === id ? { ...x, role: data.data.user.role } : x));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this user?')) return;
    try {
      await usersAPI.deactivate(id);
      setUsers(u => u.map(x => x.id === id ? { ...x, is_active: false } : x));
      toast.success('User deactivated');
    } catch { toast.error('Failed to deactivate user'); }
  };

  return (
    <div style={{ maxWidth: 960 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.2rem' }}>User Management</h1>
        <p style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>{meta.total} registered users</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 700 }}>
                      {u.name}
                      {u.id === currentUser.id && (
                        <span style={{ marginLeft: '0.4rem', fontSize: '0.7rem', color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>you</span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>{u.email}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: u.is_active ? 'var(--accent3)' : 'var(--text3)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                        {u.is_active ? '● active' : '○ inactive'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      {u.id !== currentUser.id && (
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            className="btn-ghost"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                            onClick={() => handleRoleChange(u.id, u.role === 'admin' ? 'user' : 'admin')}
                            disabled={!u.is_active}
                          >
                            {u.role === 'admin' ? '⬇ Make User' : '⬆ Make Admin'}
                          </button>
                          {u.is_active && (
                            <button
                              className="btn-danger"
                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                              onClick={() => handleDeactivate(u.id)}
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem', alignItems: 'center' }}>
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ color: 'var(--text2)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>{page} / {meta.totalPages}</span>
          <button className="btn-ghost" disabled={page >= meta.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
