import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/',       icon: '🏠', label: 'Dashboard'         },
  { path: '/code',   icon: '💻', label: 'Coding Interview'  },
  { path: '/video',  icon: '🎥', label: 'Video Interview'   },
  { path: '/report', icon: '📊', label: 'Performance Report'},
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const location = useLocation();

  return (
    <aside style={s.sidebar}>
      <div style={s.logo}>🎯 SmartInterview</div>
      <div style={s.userInfo}>
        <div style={s.avatar}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
        <div>
          <div style={s.userName}>{user?.name}</div>
          <div style={s.userEmail}>{user?.email}</div>
        </div>
      </div>
      <nav style={s.nav}>
        {NAV.map(({ path, icon, label }) => (
          <Link key={path} to={path}
            style={{ ...s.link, ...(location.pathname === path ? s.active : {}) }}>
            <span style={s.icon}>{icon}</span> {label}
          </Link>
        ))}
      </nav>
      <button onClick={logout} style={s.logout}>🚪 Logout</button>
    </aside>
  );
}

const s = {
  sidebar:   { width: 230, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', padding: '1.5rem 1rem', gap: '0.5rem', minHeight: '100vh' },
  logo:      { fontSize: '1.1rem', fontWeight: 700, color: '#6366f1', marginBottom: '1.5rem', paddingLeft: '0.5rem' },
  userInfo:  { display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#0f172a', borderRadius: 10, padding: '0.75rem', marginBottom: '1.5rem' },
  avatar:    { width: 36, height: 36, borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 },
  userName:  { color: '#f1f5f9', fontSize: '0.9rem', fontWeight: 600 },
  userEmail: { color: '#64748b', fontSize: '0.75rem' },
  nav:       { display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 },
  link:      { display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.65rem 0.9rem', color: '#94a3b8', borderRadius: 8, fontSize: '0.92rem', textDecoration: 'none', transition: 'all 0.15s' },
  active:    { background: '#6366f120', color: '#818cf8', fontWeight: 600 },
  icon:      { fontSize: '1rem' },
  logout:    { marginTop: 'auto', padding: '0.65rem', background: 'transparent', color: '#ef4444', border: '1px solid #ef444440', borderRadius: 8, fontSize: '0.92rem', cursor: 'pointer' },
};
