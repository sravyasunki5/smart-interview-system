import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, RadialBarChart, RadialBar, Legend
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user }          = useAuth();
  const [data, setData]   = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/report/dashboard`)
      .then(res => setData(res.data))
      .catch(() => setError('Could not load dashboard. Make sure the backend is running.'));
  }, []);

  if (error) return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={s.main}>
        <div style={s.errorBox}>{error}</div>
        <div style={s.quickStart}>
          <QuickCard to="/code" icon="💻" label="Start Coding Interview" desc="Solve DSA problems with live code runner and test cases" />
          <QuickCard to="/video" icon="🎥" label="Start Video Interview" desc="Practice with webcam — get emotion and speech analysis" />
        </div>
      </main>
    </div>
  );

  if (!data) return <div className="loader">Loading dashboard...</div>;

  const radialData = [
    { name: 'Readiness', value: data.readinessScore, fill: '#6366f1' },
    { name: 'Coding',    value: data.avgCodingScore,  fill: '#22d3ee' },
    { name: 'Clarity',   value: data.avgClarity,      fill: '#a3e635' },
  ];

  const codeChartData = (data.codeHistory || []).map((h, i) => ({ name: `Q${i + 1}`, score: h.score }));

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={s.main}>
        <h2 style={s.heading}>Welcome back, {user?.name} 👋</h2>
        <p style={s.sub}>Here's your interview readiness overview</p>

        {/* Score Cards */}
        <div style={s.grid3}>
          {[
            { label: 'Interview Readiness', value: `${data.readinessScore}%`, color: '#6366f1', icon: '🏆' },
            { label: 'Avg Coding Score',    value: `${data.avgCodingScore}%`,  color: '#22d3ee', icon: '💻' },
            { label: 'Speech Clarity',       value: `${data.avgClarity}%`,     color: '#a3e635', icon: '🎤' },
          ].map(c => (
            <div key={c.label} style={{ ...s.card, borderTop: `3px solid ${c.color}` }}>
              <div style={s.cardIcon}>{c.icon}</div>
              <p style={s.cardLabel}>{c.label}</p>
              <p style={{ ...s.cardValue, color: c.color }}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={s.grid2}>
          <div style={s.card}>
            <h3 style={s.chartTitle}>Coding Performance History</h3>
            {codeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={codeChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} fontSize={12} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }} />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p style={s.empty}>No coding sessions yet. <Link to="/code">Start one!</Link></p>}
          </div>

          <div style={s.card}>
            <h3 style={s.chartTitle}>Overall Score Breakdown</h3>
            <ResponsiveContainer width="100%" height={180}>
              <RadialBarChart innerRadius="30%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={5} background={{ fill: '#334155' }} />
                <Tooltip formatter={v => `${v}%`} contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={s.legend}>
              {radialData.map(d => (
                <span key={d.name} style={{ color: d.fill, marginRight: 12, fontSize: 12 }}>● {d.name}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Start */}
        <h3 style={{ color: '#94a3b8', marginBottom: '1rem', fontWeight: 500 }}>Start a Session</h3>
        <div style={s.quickStart}>
          <QuickCard to="/code"  icon="💻" label="Coding Interview"  desc="DSA problems, timer, live code runner, test cases" />
          <QuickCard to="/video" icon="🎥" label="Video Interview"   desc="Webcam emotion detection + speech analysis + NLP feedback" />
          <QuickCard to="/report" icon="📊" label="Performance Report" desc="Detailed graphs and improvement recommendations" />
        </div>
      </main>
    </div>
  );
}

function QuickCard({ to, icon, label, desc }) {
  return (
    <Link to={to} style={s.quickCard}>
      <span style={{ fontSize: '1.8rem' }}>{icon}</span>
      <div>
        <div style={{ color: '#f1f5f9', fontWeight: 600, marginBottom: 4 }}>{label}</div>
        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{desc}</div>
      </div>
    </Link>
  );
}

const s = {
  main:      { flex: 1, padding: '2rem', overflowY: 'auto', minHeight: '100vh' },
  heading:   { fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.3rem' },
  sub:       { color: '#64748b', marginBottom: '2rem' },
  grid3:     { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.25rem', marginBottom: '1.5rem' },
  grid2:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '2rem' },
  card:      { background: '#1e293b', borderRadius: 12, padding: '1.5rem', border: '1px solid #334155' },
  cardIcon:  { fontSize: '1.5rem', marginBottom: '0.5rem' },
  cardLabel: { color: '#94a3b8', fontSize: '0.82rem', margin: 0, marginBottom: '0.3rem' },
  cardValue: { fontSize: '2.2rem', fontWeight: 800, margin: 0 },
  chartTitle:{ color: '#f1f5f9', marginTop: 0, marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 },
  legend:    { textAlign: 'center', marginTop: '0.5rem' },
  quickStart:{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem' },
  quickCard: { display: 'flex', alignItems: 'flex-start', gap: '1rem', background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: '1.25rem', textDecoration: 'none', transition: 'border-color 0.2s' },
  empty:     { color: '#64748b', textAlign: 'center', padding: '2rem 0' },
  errorBox:  { background: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: 10, padding: '1rem 1.5rem', marginBottom: '2rem' },
};
