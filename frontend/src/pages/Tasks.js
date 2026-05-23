import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { tasksAPI } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUSES  = ['pending', 'in_progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];

const emptyForm = { title: '', description: '', status: 'pending', priority: 'medium', due_date: '' };

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task ? { ...task, due_date: task.due_date?.split('T')[0] || '' } : emptyForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title?.trim() || form.title.length < 3) e.title = 'Title must be at least 3 characters';
    return e;
  };

  const submit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const payload = { ...form, due_date: form.due_date || undefined };
      if (task) {
        const { data } = await tasksAPI.update(task.id, payload);
        onSave(data.data.task, 'update');
        toast.success('Task updated!');
      } else {
        const { data } = await tasksAPI.create(payload);
        onSave(data.data.task, 'create');
        toast.success('Task created!');
      }
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setErrors(er => ({ ...er, [k]: '' })); };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card fade-up" style={{ width: '100%', maxWidth: 500 }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>{task ? 'Edit Task' : 'New Task'}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label>Title *</label>
            <input value={form.title} onChange={set('title')} placeholder="Task title" />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={set('description')} placeholder="Optional description" style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={set('status')}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input type="date" value={form.due_date} onChange={set('due_date')} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={submit} disabled={loading}>{loading ? 'Saving…' : 'Save Task'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Tasks() {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [modalTask, setModalTask] = useState(undefined); // undefined=closed, null=new, obj=edit
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1 });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 15 };
      if (filters.status)   params.status   = filters.status;
      if (filters.priority) params.priority  = filters.priority;
      if (filters.search)   params.search    = filters.search;
      const { data } = await tasksAPI.getAll(params);
      setTasks(data.data);
      setMeta(data.meta);
    } catch { toast.error('Failed to load tasks'); }
    finally  { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSave = (task, type) => {
    if (type === 'create') setTasks(t => [task, ...t]);
    else setTasks(t => t.map(x => x.id === task.id ? task : x));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      setTasks(t => t.filter(x => x.id !== id));
      toast.success('Task deleted');
    } catch { toast.error('Delete failed'); }
  };

  const setFilter = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value, page: 1 }));

  return (
    <div style={{ maxWidth: 1000 }}>
      {modalTask !== undefined && (
        <TaskModal task={modalTask} onClose={() => setModalTask(undefined)} onSave={handleSave} />
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.2rem' }}>{isAdmin ? 'All Tasks' : 'My Tasks'}</h1>
          <p style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>{meta.total} total</p>
        </div>
        <button className="btn-primary" onClick={() => setModalTask(null)}>+ New Task</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input placeholder="🔍 Search tasks…" value={filters.search} onChange={setFilter('search')} style={{ maxWidth: 220 }} />
        <select value={filters.status} onChange={setFilter('status')} style={{ maxWidth: 160 }}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select value={filters.priority} onChange={setFilter('priority')} style={{ maxWidth: 160 }}>
          <option value="">All priorities</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        {(filters.status || filters.priority || filters.search) && (
          <button className="btn-ghost" onClick={() => setFilters({ status: '', priority: '', search: '', page: 1 })}>Clear</button>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📭</div>
            <h3 style={{ marginBottom: '0.5rem' }}>No tasks found</h3>
            <p>Create your first task to get started</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(t => (
                  <tr key={t.id}>
                    <td>
                      <div style={{ fontWeight: 700, marginBottom: 2 }}>{t.title}</div>
                      {t.description && <div style={{ fontSize: '0.78rem', color: 'var(--text2)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</div>}
                    </td>
                    <td><span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span></td>
                    <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
                      {t.due_date ? new Date(t.due_date).toLocaleDateString() : '—'}
                    </td>
                    {isAdmin && <td style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>{t.owner_name}</td>}
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn-ghost" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => setModalTask(t)}>✏️</button>
                        <button className="btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleDelete(t.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem', alignItems: 'center' }}>
          <button className="btn-ghost" disabled={filters.page <= 1} onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}>← Prev</button>
          <span style={{ color: 'var(--text2)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
            {filters.page} / {meta.totalPages}
          </span>
          <button className="btn-ghost" disabled={filters.page >= meta.totalPages} onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}>Next →</button>
        </div>
      )}
    </div>
  );
}
