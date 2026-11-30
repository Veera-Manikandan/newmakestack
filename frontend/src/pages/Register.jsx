import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
export default function Register() {
 const [form,setForm]=useState({name:'',email:'',password:''}); const [error,setError]=useState(''); const [busy,setBusy]=useState(false); const navigate=useNavigate();
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 async function submit(e){e.preventDefault();setError('');setBusy(true);try{await api.post('/auth/register',form);navigate('/login');}catch(err){setError(err.response?.data?.message||'Registration failed');}finally{setBusy(false);}}
 return <main className="auth-wrap"><form className="auth-card" onSubmit={submit}><div className="brand-mark">S</div><p className="eyebrow">STACKLAB WORKSPACE</p><h1>Create account</h1><p className="muted">Public sign-up creates an Employee account.</p>{error&&<div className="alert">{error}</div>}<label>Full name<input name="name" required value={form.name} onChange={change}/></label><label>Email<input name="email" type="email" required value={form.email} onChange={change}/></label><label>Password<input name="password" type="password" minLength="8" required value={form.password} onChange={change}/></label><button className="primary full" disabled={busy}>{busy?'Creating…':'Create account'}</button><p className="muted center">Already registered? <Link to="/login">Sign in</Link></p></form></main>;
}
