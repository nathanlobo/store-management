import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createEmployee, updateEmployee, deleteEmployee, getEmployees } from '../api.js';
import FloatingField from './FloatingField.jsx';
import useSortableRows from '../hooks/useSortableRows.js';

const emptyEmployeeForm = {
  name: '',
  username: '',
  role: 'CASHIER',
  password: ''
};

export default function EmployeeManager({ token, user, initialEmployees = [], onRefreshAll, onBackToAdmin, onLogout }) {
  const [employees, setEmployees] = useState(initialEmployees || []);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(emptyEmployeeForm);
  const [editForm, setEditForm] = useState({ employee_id: null, name: '', username: '', role: 'CASHIER', password: '', open: false });
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { sortedRows: sortedEmployees, sortConfig: employeeSort, handleSort: handleEmployeeSort } = useSortableRows(
    employees,
    {
      name: (employee) => String(employee.name || ''),
      role: (employee) => String(employee.role || '')
    },
    'role',
    'asc'
  );

  useEffect(() => {
    setEmployees(initialEmployees || []);
  }, [initialEmployees]);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location?.state?.openCreate) {
      setShowCreateModal(true);
      // clear state so modal doesn't reopen on navigation
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  async function reload() {
    setLoading(true);
    setError('');
    try {
      const emps = await getEmployees(token);
      setEmployees(emps);
      if (onRefreshAll) onRefreshAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(emp) {
    setEditForm({
      employee_id: emp.employee_id,
      name: emp.name,
      username: emp.username || '',
      role: emp.role,
      password: '',
      open: true
    });
  }

  function clearCreateForm() {
    setCreateForm(emptyEmployeeForm);
  }

  function closeCreateModal() {
    setShowCreateModal(false);
    clearCreateForm();
  }

  function cancelEdit() {
    setEditForm({ employee_id: null, name: '', username: '', role: 'CASHIER', password: '', open: false });
  }

  function setEmployeeSortField(key) {
    handleEmployeeSort(key);
    setSortMenuOpen(false);
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = { name: createForm.name.trim(), username: createForm.username.trim(), role: createForm.role, password: createForm.password };

    try {
      await createEmployee(token, payload);
      await reload();
      closeCreateModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
      name: editForm.name.trim(),
      username: editForm.username.trim(),
      role: editForm.role
    };

    if (editForm.password) {
      payload.password = editForm.password;
    }

    try {
      await updateEmployee(token, editForm.employee_id, payload);
      await reload();
      cancelEdit();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this employee?')) return;
    setLoading(true);
    setError('');
    try {
      await deleteEmployee(token, id);
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="neon-grid min-h-screen p-4 sm:p-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-title text-xs uppercase tracking-[0.4em] text-neonCyan">Employee Management</p>
          <h1 className="font-title text-2xl uppercase text-white sm:text-3xl">{user ? `${user.role} • ${user.name}` : 'Employee Manager'}</h1>
        </div>
      </header>

      {showCreateModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-6">
          <div className="w-full max-w-xl rounded-2xl border border-neonCyan/30 bg-[#071018] p-5 shadow-[0_0_40px_rgba(0,240,255,0.2)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-xs uppercase tracking-[0.35em] text-neonCyan">Create Employee</p>
                <h3 className="font-title text-xl uppercase text-white">New Account</h3>
              </div>
              <button type="button" onClick={closeCreateModal} className="rounded-md border border-neonPink/45 bg-neonPink/10 px-3 py-2 text-sm uppercase tracking-widest text-neonPink">
                Close
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FloatingField label="Employee name" value={createForm.name} onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))} required wrapperClassName="sm:col-span-2" />
              <FloatingField label="Username" value={createForm.username} onChange={(e) => setCreateForm((p) => ({ ...p, username: String(e.target.value || '').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_.]/g, '') }))} required />
              <FloatingField label="Role" as="select" value={createForm.role} onChange={(e) => setCreateForm((p) => ({ ...p, role: e.target.value }))}>
                <option value="CASHIER">Cashier</option>
                <option value="MANAGER">Manager</option>
                <option value="ACCOUNTANT">Accountant</option>
              </FloatingField>
              <FloatingField label="Password" value={createForm.password} onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))} type="password" required wrapperClassName="sm:col-span-2" />
              <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                <button type="button" onClick={closeCreateModal} className="rounded-md border border-neonPink/45 bg-neonPink/10 px-4 py-2 text-sm uppercase tracking-widest text-neonPink">
                  Cancel
                </button>
                <button type="submit" className="rounded-md border border-neonGreen/45 bg-neonGreen/10 px-4 py-2 text-sm uppercase tracking-widest text-neonGreen shadow-[0_0_14px_rgba(57,255,20,0.28)]">
                  Create Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <div className="neon-scroll min-h-0 flex-1 overflow-auto pr-1">
        <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center gap-2 rounded-md border border-neonCyan/20 bg-[#081019] p-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortMenuOpen((prev) => !prev)}
                className="flex min-w-[110px] items-center justify-between rounded-md px-3 py-1 text-xs uppercase tracking-widest font-medium text-neonCyan hover:bg-neonCyan/10"
                aria-haspopup="menu"
                aria-expanded={sortMenuOpen}
              >
                <span>{employeeSort.key === 'name' ? 'Name' : 'Role'}</span>
                <span className="ml-2 text-neonCyan/90">▾</span>
              </button>
              {sortMenuOpen ? (
                <div className="absolute left-0 top-[calc(100%+0.35rem)] z-20 w-full overflow-hidden rounded-md border border-neonCyan/25 bg-[#0b1219] shadow-[0_0_18px_rgba(0,240,255,0.18)]">
                  <button
                    type="button"
                    onClick={() => setEmployeeSortField('name')}
                    className={`block w-full px-3 py-2 text-left text-xs uppercase tracking-widest transition ${employeeSort.key === 'name' ? 'bg-neonCyan/20 text-neonCyan' : 'text-cyan-100/80 hover:bg-neonCyan/10'}`}
                  >
                    Name
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmployeeSortField('role')}
                    className={`block w-full px-3 py-2 text-left text-xs uppercase tracking-widest transition ${employeeSort.key === 'role' ? 'bg-neonGreen/20 text-neonGreen' : 'text-cyan-100/80 hover:bg-neonGreen/10'}`}
                  >
                    Role
                  </button>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => handleEmployeeSort(employeeSort.key)}
              className="rounded-md px-3 py-1 text-xs uppercase tracking-widest font-medium text-neonGreen hover:bg-neonGreen/10"
              title="Toggle ascending / descending"
            >
              {employeeSort.direction === 'asc' ? 'A-Z' : 'Z-A'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="rounded-md bg-neonCyan/20 px-3 py-1 text-xs font-medium uppercase tracking-widest text-neonCyan"
          >
            Add
          </button>
        </div>
        {employees.length === 0 ? (
          <p className="text-sm text-cyan-100/60">No employees yet.</p>
        ) : (
          <ul className="space-y-3">
            {sortedEmployees.map((emp) => (
              <li key={emp.employee_id} className="rounded-xl border border-neonCyan/20 bg-[#0a1119] p-4 shadow-[0_0_20px_rgba(0,240,255,0.08)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-title text-sm uppercase text-white">{emp.name}</p>
                    <p className="text-xs text-cyan-100/70">@{emp.username} • {emp.role}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => startEdit(emp)} className="rounded-md border border-neonCyan/40 bg-neonCyan/10 px-3 py-1.5 text-xs uppercase tracking-widest text-neonCyan">
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(emp.employee_id)} className="rounded-md border border-neonPink/40 bg-neonPink/10 px-3 py-1.5 text-xs uppercase tracking-widest text-neonPink">
                      Delete
                    </button>
                  </div>
                </div>

                {editForm.open && editForm.employee_id === emp.employee_id ? (
                  <form onSubmit={handleEditSubmit} className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-neonCyan/15 bg-[#081019] p-4 sm:grid-cols-2">
                    <FloatingField label="Employee name" value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))} required wrapperClassName="sm:col-span-2" />
                    <FloatingField label="Username" value={editForm.username} onChange={(e) => setEditForm((p) => ({ ...p, username: String(e.target.value || '').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_.]/g, '') }))} required />
                    <FloatingField label="Role" as="select" value={editForm.role} onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value }))}>
                      <option value="CASHIER">Cashier</option>
                      <option value="MANAGER">Manager</option>
                      <option value="ACCOUNTANT">Accountant</option>
                    </FloatingField>
                    <FloatingField label="Password" value={editForm.password} onChange={(e) => setEditForm((p) => ({ ...p, password: e.target.value }))} type="password" wrapperClassName="sm:col-span-2" />
                    <p className="-mt-1 text-xs text-cyan-100/55 sm:col-span-2">Leave blank to keep the current password.</p>
                    <div className="sm:col-span-2 flex justify-end gap-2">
                      <button type="button" onClick={cancelEdit} className="rounded-md border border-neonPink/45 bg-neonPink/10 px-4 py-2 text-sm uppercase tracking-widest text-neonPink">
                        Cancel
                      </button>
                      <button type="submit" className="rounded-md border border-neonGreen/45 bg-neonGreen/10 px-4 py-2 text-sm uppercase tracking-widest text-neonGreen shadow-[0_0_14px_rgba(57,255,20,0.28)]">
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      {error ? <p className="mt-2 text-sm text-neonPink">{error}</p> : null}
      {loading ? <p className="mt-2 text-xs text-cyan-100/70">Working...</p> : null}
    </div>
  );
}
