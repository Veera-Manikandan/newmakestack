import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CheckCircle2, Clock3, ListTodo, LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
const Stat=({icon:Icon,label,value})=><div className="stat-card"><div className="stat-icon"><Icon size={20}/></div><p>{label}</p><strong>{value ?? '—'}</strong></div>;
export default function Dashboard(){
 const {user,logout}=useAuth(); const [stats,setStats]=useState(null); const [tasks,setTasks]=useState([]); const [error,setError]=useState('');
 async function load(){setError('');try{const taskRes=await api.get('/tasks?limit=8&sort=deadline&order=asc');setTasks(taskRes.data.data);if(user.role!=='Employee'){const res=await api.get('/analytics');setStats(res.data.data);}else{const list=taskRes.data.data;setStats({totalTasks:taskRes.data.pagination.total,completedTasks:list.filter(t=>t.status==='Completed').length,overdueTasks:list.filter(t=>t.isOverdue).length});}}catch(e){setError(e.response?.data?.message||'Could not load dashboard');}}
 useEffect(()=>{load();},[]);
 return <div className="app-shell"><aside className="sidebar"><div className="brand"><span className="brand-mark small">S</span><b>stacklab</b></div><div className="side-label">WORKSPACE</div><div className="nav-item active"><BriefcaseBusiness size={18}/> Overview</div><div className="nav-item"><ListTodo size={18}/> My tasks</div><div className="side-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="profile"><b>{user.name}</b><small>{user.role}</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div></aside>
 <main className="main"><header className="topbar"><div><p className="eyebrow">OVERVIEW</p><h1>Good to see you, {user.name.split(' ')[0]}</h1></div><button className="secondary" onClick={load}><RefreshCw size={16}/> Refresh</button></header>
 {error&&<div className="alert">{error}</div>}
 <section className="stats-grid"><Stat icon={BriefcaseBusiness} label="Total projects" value={stats?.totalProjects ?? (user.role==='Employee'?'Assigned projects':'—')}/><Stat icon={ListTodo} label="Total tasks" value={stats?.totalTasks}/><Stat icon={CheckCircle2} label="Completed tasks" value={stats?.completedTasks}/><Stat icon={Clock3} label="Overdue tasks" value={stats?.overdueTasks}/></section>
 <section className="panel"><div className="panel-head"><div><h2>Tasks to focus on</h2><p className="muted">Your latest assigned work and upcoming deadlines.</p></div></div>
 <div className="table-wrap"><table><thead><tr><th>TASK</th><th>PROJECT</th><th>PRIORITY</th><th>STATUS</th><th>DEADLINE</th></tr></thead><tbody>{tasks.map(t=><tr key={t._id}><td><b>{t.title}</b><small className="subline">{t.description||'No description'}</small></td><td>{t.project?.name||'—'}</td><td><span className={'priority '+t.priority?.toLowerCase()}>{t.priority}</span></td><td><span className="status">{t.status}</span></td><td>{new Date(t.deadline).toLocaleDateString()}</td></tr>)}{!tasks.length&&<tr><td colSpan="5" className="empty">No tasks found yet. Ask your manager to assign a task.</td></tr>}</tbody></table></div></section>
 <p className="footer-note">Stacklab Workspace · Project and task operations</p></main></div>;
}
