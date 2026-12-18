import { FormEvent, useEffect, useState, type ReactNode } from 'react';
import {
  LayoutDashboard, Users, Building2, Clock3, CalendarDays, FileText,
  BriefcaseBusiness, Bell, BarChart3, ShieldCheck, Settings, Menu,
  Search, Plus, Download, Moon, Sun, ChevronDown, CheckCircle2,
  UserRound, LogOut, X,
} from 'lucide-react';

type User = { id: number; name: string; email: string; role: string };
type Employee = {
  id: number; employeeCode: string; firstName: string; lastName: string; email: string;
  department: string; designation: string; status: 'Active' | 'On leave' | 'Inactive'; joiningDate: string;
};

const nav = [
  { label: 'Workspace', items: [
    ['Dashboard', LayoutDashboard], ['Employees', Users], ['Departments', Building2],
    ['Organization chart', Building2], ['Attendance', Clock3], ['Leave requests', CalendarDays],
  ] },
  { label: 'People & Operations', items: [
    ['Onboarding', BriefcaseBusiness], ['Documents', FileText], ['Performance', BarChart3],
    ['Announcements', Bell], ['Reports', BarChart3],
  ] },
  { label: 'Administration', items: [
    ['Users', Users], ['Roles & permissions', ShieldCheck], ['Audit logs', FileText], ['Settings', Settings],
  ] },
];

let accessToken = '';
async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}`, ...options.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(body.message ?? 'Request failed');
  }
  return response.json();
}

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('hr@peoplehub.local');
  const [password, setPassword] = useState('PeopleHub!2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError('');
    try {
      const response = await api('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      accessToken = response.data.accessToken;
      onLogin(response.data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally { setLoading(false); }
  }
  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand"><span className="brand-mark">P</span><span>PeopleHub</span></div>
        <form className="login-form" onSubmit={submit}>
          <div><h1>Welcome back</h1><p>Sign in to your HR workspace.</p></div>
          {error && <div className="alert error">{error}</div>}
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          <button className="primary" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          <div className="demo-note"><strong>Demo account</strong><span>hr@peoplehub.local / PeopleHub!2026</span></div>
        </form>
      </section>
      <aside className="login-visual">
        <div className="visual-copy">
          <span className="eyebrow">People operations, simplified</span>
          <h2>One place to manage your team.</h2>
          <p>Empower people, streamline HR workflows, and keep every employee detail in one secure workspace.</p>
          <div className="visual-card">
            <div className="visual-card-head"><span>Team overview</span><span className="status-green">Live</span></div>
            <div className="visual-stats"><div><strong>248</strong><span>Employees</span></div><div><strong>94%</strong><span>Retention</span></div><div><strong>12</strong><span>On leave</span></div></div>
          </div>
        </div>
      </aside>
    </main>
  );
}

function Status({ value }: { value: string }) {
  const tone = /active|approved|present/i.test(value) ? 'green' : /leave|pending|review/i.test(value) ? 'amber' : /inactive|rejected/i.test(value) ? 'red' : 'gray';
  return <span className={`badge ${tone}`}>{value}</span>;
}

function Dashboard() {
  const [data, setData] = useState<{ metrics: Record<string, number>; departments: { name: string; count: number }[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/api/v1/dashboard').then(r => setData(r.data)).catch(e => setError(e.message));
  }, []);
  if (error) return <div className="alert error">{error}</div>;
  if (!data) return <div className="loading">Loading dashboard...</div>;
  const metrics = [
    ['Total employees', data.metrics.totalEmployees, 'All employment records', Users],
    ['Active employees', data.metrics.activeEmployees, 'Currently active', CheckCircle2],
    ['On leave today', data.metrics.onLeave, 'Approved leave', CalendarDays],
    ['Pending requests', data.metrics.pendingLeaves, 'Needs review', Clock3],
  ] as const;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your people operations at a glance" actions={<button className="primary"><Download size={16}/>Export report</button>} />
      <div className="metric-grid">
        {metrics.map(([label, value, detail, Icon]) => (
          <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={18}/></span></div><strong>{value}</strong><small>{detail}</small></article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="card chart-card">
          <CardHeader title="Department distribution" subtitle="Employees by department"/>
          <div className="bars">
            {data.departments.map((department, index) => (
              <div className="bar-column" key={department.name}>
                <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(18, department.count * 12)}%` }}/></div>
                <span>{department.name.length > 12 ? department.name.slice(0, 11) : department.name}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <CardHeader title="Recent activity" subtitle="Latest organization updates"/>
          <div className="activity-list">
            {['New employee added','Leave request submitted','Attendance reviewed','Policy updated'].map((item, i) => (
              <div className="activity" key={item}><span className={`activity-dot dot-${i}`}/><div><strong>{item}</strong><small>{i + 1} hour{i ? 's' : ''} ago</small></div></div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return <header className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{actions && <div className="page-actions">{actions}</div>}</header>;
}
function CardHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return <div className="card-header"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button">•••</button></div>;
}

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try {
      const response = await api(`/api/v1/employees?limit=100&search=${encodeURIComponent(search)}&department=${encodeURIComponent(department)}`);
      setEmployees(response.data);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load employees'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [search, department]);
  async function createEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api('/api/v1/employees', { method: 'POST', body: JSON.stringify({
        employeeCode: form.get('employeeCode'), firstName: form.get('firstName'), lastName: form.get('lastName'),
        email: form.get('email'), department: form.get('department'), designation: form.get('designation'),
        joiningDate: form.get('joiningDate'), status: 'Active',
      }) });
      setShowForm(false); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not create employee'); }
  }
  return (
    <>
      <PageHeader title="Employees" subtitle="Manage employee profiles and employment information" actions={<><button><Download size={16}/>Export</button><button className="primary" onClick={() => setShowForm(true)}><Plus size={16}/>Add employee</button></>} />
      {error && <div className="alert error">{error}</div>}
      <section className="card">
        <div className="table-toolbar">
          <label className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employees..."/></label>
          <select value={department} onChange={e => setDepartment(e.target.value)}><option value="">All departments</option>{['Engineering','Human Resources','Product','Design','Finance','Operations'].map(d => <option key={d}>{d}</option>)}</select>
        </div>
        {loading ? <div className="loading">Loading employees...</div> : (
          <div className="table-wrap"><table><thead><tr><th>Employee</th><th>Employee code</th><th>Department</th><th>Designation</th><th>Status</th><th></th></tr></thead><tbody>
            {employees.map(employee => <tr key={employee.id}>
              <td><div className="person"><span className="avatar">{employee.firstName[0]}{employee.lastName[0]}</span><div><strong>{employee.firstName} {employee.lastName}</strong><small>{employee.email}</small></div></div></td>
              <td>{employee.employeeCode}</td><td>{employee.department}</td><td>{employee.designation}</td><td><Status value={employee.status}/></td><td><button className="icon-button">•••</button></td>
            </tr>)}
          </tbody></table></div>
        )}
        <div className="pagination"><span>{employees.length} records</span><div><button disabled>Previous</button><button>Next</button></div></div>
      </section>
      {showForm && <div className="modal-backdrop"><form className="modal" onSubmit={createEmployee}><div className="modal-header"><div><h2>Add employee</h2><p>Create a new employee record</p></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={18}/></button></div><div className="modal-body form-grid">
        {['employeeCode','firstName','lastName','email','department','designation','joiningDate'].map(field => <label key={field}>{field.replace(/([A-Z])/g,' $1').replace(/^./, s=>s.toUpperCase())}<input name={field} type={field === 'joiningDate' ? 'date' : field === 'email' ? 'email' : 'text'} required/></label>)}
      </div><div className="modal-footer"><button type="button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" type="submit">Create employee</button></div></form></div>}
    </>
  );
}

type ModuleRecord = { id: number; title: string; status: string; details: Record<string, string | number | boolean | null>; createdAt: string };

const moduleFields: Record<string, string[]> = {
  'Departments': ['Department head'],
  'Organization chart': ['Reporting level', 'Parent department'],
  'Attendance': ['Employee', 'Date', 'Clock in', 'Clock out'],
  'Leave requests': ['Employee', 'Leave type', 'Start date', 'End date', 'Reason'],
  'Onboarding': ['Employee', 'Template', 'Due date'],
  'Documents': ['Employee', 'Category', 'Document name', 'Expiry date'],
  'Performance': ['Employee', 'Review cycle', 'Rating'],
  'Announcements': ['Audience', 'Publish date', 'Expiry date', 'Message'],
  'Reports': ['Report type', 'Date from', 'Date to', 'Department'],
  'Users': ['Full name', 'Email', 'Role'],
  'Roles & permissions': ['Role name', 'Permission'],
  'Audit logs': ['Actor', 'Action', 'Resource'],
  'Settings': ['Setting name', 'Value'],
};

function WorkingModule({ title, subtitle }: { title: string; subtitle: string }) {
  const [records, setRecords] = useState<ModuleRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const fields = moduleFields[title] ?? ['Description'];

  async function load() {
    setLoading(true);
    try {
      const response = await api(`/api/v1/records/${encodeURIComponent(slug)}`);
      setRecords(response.data);
      setError('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load records'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [slug]);

  async function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const titleValue = String(form.get('title') ?? '').trim();
    const details = Object.fromEntries(fields.map(field => [field, String(form.get(field) ?? '')]));
    try {
      await api(`/api/v1/records/${encodeURIComponent(slug)}`, {
        method: 'POST',
        body: JSON.stringify({ title: titleValue, status: String(form.get('status') ?? 'Active'), details }),
      });
      setShowForm(false);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not create record'); }
  }

  async function removeRecord(id: number) {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api(`/api/v1/records/${encodeURIComponent(slug)}/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not delete record'); }
  }

  return <>
    <PageHeader title={title} subtitle={subtitle} actions={<button className="primary" onClick={() => setShowForm(true)}><Plus size={16}/>Add {title.replace(/s$/, '').toLowerCase()}</button>} />
    {error && <div className="alert error">{error}</div>}
    <section className="card">
      {loading ? <div className="loading">Loading {title.toLowerCase()}...</div> : records.length === 0 ? (
        <div className="empty-card"><div className="empty-icon"><BriefcaseBusiness size={28}/></div><h2>No {title.toLowerCase()} records</h2><p>Create the first record using the button above.</p><button className="primary" onClick={() => setShowForm(true)}><Plus size={16}/>Add record</button></div>
      ) : <div className="table-wrap"><table><thead><tr><th>Name</th><th>Status</th>{fields.slice(0, 3).map(field => <th key={field}>{field}</th>)}<th></th></tr></thead><tbody>
        {records.map(record => <tr key={record.id}><td><strong>{record.title}</strong></td><td><Status value={record.status}/></td>{fields.slice(0, 3).map(field => <td key={field}>{String(record.details[field] ?? '-')}</td>)}<td><button className="icon-button" onClick={() => removeRecord(record.id)}>Delete</button></td></tr>)}
      </tbody></table></div>}
    </section>
    {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
      <form className="modal" onSubmit={createRecord}>
        <div className="modal-header"><div><h2>Add {title.replace(/s$/, '').toLowerCase()}</h2><p>Create a database-backed record</p></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={18}/></button></div>
        <div className="modal-body form-grid">
          <label>Name / title<input name="title" required minLength={2} placeholder={`Enter ${title.toLowerCase()} name`}/></label>
          <label>Status<select name="status"><option>Active</option><option>Draft</option><option>Pending</option><option>Completed</option><option>Inactive</option></select></label>
          {fields.map(field => <label key={field}>{field}<input name={field} type={/date/i.test(field) ? 'date' : 'text'} required={field !== 'Message' && field !== 'Reason'} /></label>)}
        </div>
        <div className="modal-footer"><button type="button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" type="submit">Create record</button></div>
      </form>
    </div>}
  </>;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState('Dashboard');
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useEffect(() => { document.body.classList.toggle('dark', dark); }, [dark]);
  if (!user) return <Login onLogin={setUser}/>;
  function navigate(label: string) { setPage(label); setSidebarOpen(false); }
  const main = page === 'Dashboard' ? <Dashboard/> : page === 'Employees' ? <Employees/> : <WorkingModule title={page} subtitle={`Manage ${page.toLowerCase().replace(/ & /g, ' and ')}`} />;
  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark">P</span><span>PeopleHub</span></div>
        <div className="workspace"><span className="workspace-logo">AC</span><div><strong>Acme Corporation</strong><small>Human resources</small></div><ChevronDown size={15}/></div>
        <nav>{nav.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(([label, Icon]) => <button key={String(label)} className={page === label ? 'active' : ''} onClick={() => navigate(String(label))}><Icon size={17}/><span>{String(label)}</span></button>)}</div>)}</nav>
        <div className="sidebar-user"><span className="avatar">AK</span><div><strong>{user.name}</strong><small>{user.role.replace('_',' ')}</small></div><button className="icon-button" onClick={() => setUser(null)} title="Sign out"><LogOut size={16}/></button></div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)}><Menu size={19}/></button><div className="breadcrumb"><span>Workspace</span><span>/</span><strong>{page}</strong></div></div><div className="topbar-right"><button className="icon-button" onClick={() => setDark(v => !v)}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="icon-button"><Bell size={18}/></button><span className="avatar">AK</span></div></header>
        <div className="content">{main}</div>
      </main>
    </div>
  );
}
