import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [email,setEmail] = useState(''); const [password,setPassword] = useState('');
  const [error,setError] = useState(''); const [busy,setBusy] = useState(false);
  async function submit(e) { e.preventDefault(); setError(''); setBusy(true); try { await login(email,password); navigate('/'); } catch (err) { setError(err.response?.data?.message || 'Unable to sign in'); } finally { setBusy(false); } }
  return <main className="auth-wrap"><form className="auth-card" onSubmit={submit}>
    <div className="brand-mark">S</div><p className="eyebrow">STACKLAB WORKSPACE</p><h1>Welcome back</h1><p className="muted">Sign in to manage your projects and tasks.</p>
    {error && <div className="alert">{error}</div>}
    <label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com" /></label>
    <label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" /></label>
    <button className="primary full" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
    <p className="muted center">New employee? <Link to="/register">Create an account</Link></p>
  </form></main>;
}
