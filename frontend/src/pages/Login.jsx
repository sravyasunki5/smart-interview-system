import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, form);
      login(res.data.token, res.data.user);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logoWrap}>
          <span style={s.logoIcon}>🎯</span>
          <h1 style={s.title}>SmartInterview AI</h1>
        </div>
        <p style={s.subtitle}>Sign in to your account</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" placeholder="you@email.com"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />

          <label style={s.label}>Password</label>
          <input style={s.input} type="password" placeholder="••••••••"
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />

          <button style={{ ...s.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={s.footer}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: '#818cf8' }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  page:     { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', padding: '1rem' },
  card:     { background: '#1e293b', padding: '2.5rem', borderRadius: 16, width: '100%', maxWidth: 420, border: '1px solid #334155' },
  logoWrap: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', justifyContent: 'center' },
  logoIcon: { fontSize: '2rem' },
  title:    { color: '#f1f5f9', fontSize: '1.5rem', fontWeight: 700 },
  subtitle: { color: '#64748b', textAlign: 'center', marginBottom: '2rem', fontSize: '0.95rem' },
  form:     { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label:    { color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500 },
  input:    { padding: '0.75rem 1rem', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: '1rem', marginBottom: '0.75rem', outline: 'none' },
  btn:      { marginTop: '0.5rem', padding: '0.85rem', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontSize: '1rem', fontWeight: 600, cursor: 'pointer' },
  footer:   { color: '#64748b', textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' },
};
