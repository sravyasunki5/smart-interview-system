import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import Sidebar from '../components/Sidebar';

const EMOTION_COLORS = { confident: '#22c55e', neutral: '#94a3b8', nervous: '#ef4444', happy: '#f59e0b' };

export default function PerformanceReport() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/report/dashboard`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading report...</div>;

  if (!data) return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={s.main}>
        <p style={{ color: '#94a3b8' }}>Could not load report. Make sure the backend is running.</p>
      </main>
    </div>
  );

  const readiness = data.readinessScore || 0;
  const readColor = readiness >= 70 ? '#22c55e' : readiness >= 40 ? '#f59e0b' : '#ef4444';
  const readLabel = readiness >= 70 ? '🎉 Interview Ready!' : readiness >= 40 ? '📈 Keep Practicing' : '🔧 Needs Improvement';

  const emotionPie = Object.entries(data.emotionCounts || {}).map(([name, value]) => ({ name, value }));
  const codeBar    = (data.codeHistory || []).map((h, i) => ({ name: `Q${i + 1}`, score: h.score, title: h.title }));
  const speechLine = (data.speechHistory || []).map((h, i) => ({ name: `S${i + 1}`, wpm: h.speed || 0, clarity: h.clarity || 0 }));

  const tips = [
    data.avgCodingScore < 50  && { icon: '💻', text: 'Practice more DSA. Focus on arrays, two-pointer, trees, and dynamic programming.' },
    data.avgClarity < 60      && { icon: '🎤', text: 'Reduce filler words. Practice speaking slowly and deliberately.' },
    (data.emotionCounts?.nervous || 0) > (data.emotionCounts?.confident || 0) && { icon: '😌', text: 'Work on confidence. Daily mock interviews will make you more comfortable on camera.' },
    readiness >= 70            && { icon: '🎉', text: 'Great job! You are interview-ready. Start applying and keep practicing.' },
    readiness < 40             && { icon: '📚', text: 'Dedicate 2 hours daily: 1 hr coding problems + 30 min mock video interview + 30 min review.' },
    data.speechHistory?.length === 0 && { icon: '🎥', text: 'You have not done a video interview yet. Try one to get speech and emotion feedback.' },
  ].filter(Boolean);

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={s.main}>
        <h2 style={s.heading}>📊 Performance Report</h2>
        <p style={s.sub}>Your complete interview readiness analysis</p>

        {/* Hero readiness score */}
        <div style={{ ...s.heroCard, borderColor: readColor }}>
          <div style={s.heroLeft}>
            <div style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: 6 }}>Overall Interview Readiness</div>
            <div style={{ fontSize: '4.5rem', fontWeight: 800, color: readColor, lineHeight: 1 }}>{readiness}%</div>
            <div style={{ fontSize: '1.2rem', color: readColor, marginTop: 8 }}>{readLabel}</div>
          </div>
          <div style={s.heroRight}>
            {[
              { label: 'Coding Score',   value: `${data.avgCodingScore}%`,         color: '#22d3ee' },
              { label: 'Speech Clarity', value: `${data.avgClarity}%`,             color: '#a3e635' },
              { label: 'Sessions Done',  value: data.recentSessions?.length || 0,  color: '#f59e0b' },
              { label: 'Dominant Emotion',
                value: Object.entries(data.emotionCounts || {}).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'N/A',
                color: '#6366f1' },
            ].map(m => (
              <div key={m.label} style={s.heroMetric}>
                <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{m.label}</div>
                <div style={{ color: m.color, fontSize: '1.3rem', fontWeight: 700 }}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={s.grid2}>
          {/* Coding bar chart */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>💻 Coding Scores by Question</h3>
            {codeBar.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={codeBar}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9', borderRadius: 8 }}
                    formatter={(v, n, props) => [`${v}%`, props.payload.title]}
                  />
                  <Bar dataKey="score" fill="#6366f1" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState msg="No coding submissions yet. Try the Coding Interview!" to="/code" />}
          </div>

          {/* Emotion pie chart */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>😊 Emotion Breakdown</h3>
            {emotionPie.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={emotionPie} cx="50%" cy="50%" outerRadius={75} dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}>
                      {emotionPie.map(e => <Cell key={e.name} fill={EMOTION_COLORS[e.name] || '#6366f1'} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: 4 }}>
                  {emotionPie.map(e => (
                    <span key={e.name} style={{ color: EMOTION_COLORS[e.name] || '#6366f1', fontSize: '0.82rem' }}>● {e.name}: {e.value}</span>
                  ))}
                </div>
              </>
            ) : <EmptyState msg="No emotion data. Try the Video Interview!" to="/video" />}
          </div>

          {/* Speech line chart */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>🎤 Speech Performance Over Time</h3>
            {speechLine.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={speechLine}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9', borderRadius: 8 }} />
                  <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '0.85rem' }} />
                  <Line type="monotone" dataKey="wpm"     name="Words/min" stroke="#22d3ee" strokeWidth={2} dot={{ fill: '#22d3ee', r: 3 }} />
                  <Line type="monotone" dataKey="clarity" name="Clarity %"  stroke="#a3e635" strokeWidth={2} dot={{ fill: '#a3e635', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyState msg="No speech sessions yet. Try the Video Interview!" to="/video" />}
          </div>

          {/* Tips */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>📝 Personalised Improvement Tips</h3>
            {tips.length > 0
              ? tips.map((t, i) => (
                  <div key={i} style={s.tip}>
                    <span style={{ fontSize: '1.1rem' }}>{t.icon}</span>
                    <span style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.5 }}>{t.text}</span>
                  </div>
                ))
              : <p style={{ color: '#64748b' }}>Complete at least one coding and one video interview to get tips.</p>
            }
          </div>
        </div>

        {/* Recent sessions table */}
        {data.recentSessions?.length > 0 && (
          <div style={s.card}>
            <h3 style={s.cardTitle}>📋 Recent Sessions</h3>
            <table style={s.table}>
              <thead>
                <tr>
                  {['Type', 'Status', 'Started', 'Duration'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentSessions.map(sess => {
                  const start = new Date(sess.startTime);
                  const end   = sess.endTime ? new Date(sess.endTime) : null;
                  const dur   = end ? Math.round((end - start) / 60000) + ' min' : '—';
                  return (
                    <tr key={sess._id}>
                      <td style={s.td}>{sess.type === 'code' ? '💻 Coding' : '🎥 Video'}</td>
                      <td style={s.td}><span style={{ color: sess.status === 'completed' ? '#22c55e' : '#f59e0b' }}>{sess.status}</span></td>
                      <td style={s.td}>{start.toLocaleDateString()} {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                      <td style={s.td}>{dur}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ msg }) {
  return <p style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0', fontSize: '0.9rem' }}>{msg}</p>;
}

const s = {
  main:       { flex: 1, padding: '2rem', overflowY: 'auto', minHeight: '100vh' },
  heading:    { fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.3rem' },
  sub:        { color: '#64748b', marginBottom: '2rem' },
  heroCard:   { background: '#1e293b', borderRadius: 16, padding: '2rem', marginBottom: '2rem', border: '2px solid', display: 'flex', gap: '3rem', alignItems: 'center', flexWrap: 'wrap' },
  heroLeft:   { flexShrink: 0 },
  heroRight:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', flex: 1 },
  heroMetric: { background: '#0f172a', borderRadius: 10, padding: '0.9rem 1.1rem' },
  grid2:      { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' },
  card:       { background: '#1e293b', borderRadius: 12, padding: '1.5rem', border: '1px solid #334155', marginBottom: '1.5rem' },
  cardTitle:  { color: '#f1f5f9', marginTop: 0, marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 },
  tip:        { display: 'flex', gap: '0.75rem', alignItems: 'flex-start', background: '#0f172a', borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '0.6rem' },
  table:      { width: '100%', borderCollapse: 'collapse' },
  th:         { color: '#64748b', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.6rem 0.75rem', textAlign: 'left', borderBottom: '1px solid #334155' },
  td:         { color: '#cbd5e1', fontSize: '0.9rem', padding: '0.7rem 0.75rem', borderBottom: '1px solid #1e293b' },
};
