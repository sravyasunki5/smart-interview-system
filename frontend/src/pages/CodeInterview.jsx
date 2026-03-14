import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';

const LANGUAGES = [
  { id: 71, name: 'Python 3',   ext: 'python'     },
  { id: 63, name: 'JavaScript', ext: 'javascript'  },
  { id: 54, name: 'C++',        ext: 'cpp'         },
  { id: 62, name: 'Java',       ext: 'java'        },
];

const STARTER = {
  71: '# Write your Python solution here\n\ndef solution():\n    pass\n',
  63: '// Write your JavaScript solution here\n\nfunction solution() {\n\n}\n',
  54: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your C++ solution here\n    return 0;\n}\n',
  62: 'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        // Write your Java solution here\n    }\n}\n',
};

export default function CodeInterview() {
  const [questions,  setQuestions]  = useState([]);
  const [selected,   setSelected]   = useState(null);
  const [code,       setCode]       = useState(STARTER[71]);
  const [langId,     setLangId]     = useState(71);
  const [output,     setOutput]     = useState('');
  const [results,    setResults]    = useState([]);
  const [timeLeft,   setTimeLeft]   = useState(45 * 60);
  const [running,    setRunning]    = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [score,      setScore]      = useState(null);
  const startTime = useRef(Date.now());

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/code/questions`)
      .then(res => { setQuestions(res.data); setSelected(res.data[0]); })
      .catch(() => toast.error('Could not load questions'));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTimeLeft(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const changeLang = (id) => { setLangId(+id); setCode(STARTER[+id]); };

  const selectQuestion = (q) => {
    setSelected(q);
    setResults([]);
    setOutput('');
    setSubmitted(false);
    setScore(null);
    startTime.current = Date.now();
  };

  const handleRun = async () => {
    setRunning(true);
    setOutput('Running...');
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/code/run`, {
        code, languageId: langId, stdin: ''
      });
      const out = res.data.stdout || res.data.stderr || res.data.compile_output || 'No output';
      setOutput(out);
    } catch {
      setOutput('Error: Could not connect to code runner. Check your JUDGE0_API_KEY in backend/.env');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/code/submit`, {
        questionId: selected.id, code, languageId: langId, timeTaken
      });
      setResults(res.data.results);
      setScore(res.data.score);
      setSubmitted(true);
      toast.success(`Score: ${res.data.score}% — ${res.data.passed}/${res.data.total} tests passed`);
    } catch {
      toast.error('Submission failed. Check backend connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const diffColor = { Easy: '#166534', Medium: '#92400e', Hard: '#7f1d1d' };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />

      {/* Left: Question Panel */}
      <div style={s.left}>
        <div style={s.qHeader}>Select Question</div>
        <div style={s.qList}>
          {questions.map((q, i) => (
            <button key={q.id} onClick={() => selectQuestion(q)}
              style={{ ...s.qBtn, background: selected?.id === q.id ? '#6366f120' : 'transparent', borderColor: selected?.id === q.id ? '#6366f1' : '#334155' }}>
              <span>Q{i + 1}: {q.title}</span>
              <span style={{ ...s.badge, background: diffColor[q.difficulty] || '#1e293b' }}>{q.difficulty}</span>
            </button>
          ))}
        </div>

        {selected && (
          <div style={s.qDetail}>
            <h3 style={s.qTitle}>{selected.title}</h3>
            <p style={s.qDesc}>{selected.description}</p>
            <div style={s.sectionLabel}>Examples</div>
            {selected.examples?.map((ex, i) => (
              <div key={i} style={s.example}>
                <div><span style={s.exLabel}>Input: </span><code style={s.exCode}>{ex.input}</code></div>
                <div><span style={s.exLabel}>Output: </span><code style={{ ...s.exCode, color: '#22d3ee' }}>{ex.output}</code></div>
              </div>
            ))}
            <div style={s.sectionLabel}>Constraints</div>
            <p style={s.constraint}>{selected.constraints}</p>
          </div>
        )}

        {/* Test Results */}
        {submitted && results.length > 0 && (
          <div style={s.resultsBox}>
            <div style={s.sectionLabel}>Test Results — Score: <span style={{ color: score >= 70 ? '#22c55e' : '#ef4444' }}>{score}%</span></div>
            {results.map((r, i) => (
              <div key={i} style={{ ...s.testRow, borderLeft: `3px solid ${r.passed ? '#22c55e' : '#ef4444'}` }}>
                <span style={{ color: r.passed ? '#22c55e' : '#ef4444', fontWeight: 600 }}>{r.passed ? '✓ PASS' : '✗ FAIL'}</span>
                <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 3 }}>
                  Expected: <code style={{ color: '#94a3b8' }}>{r.expectedOutput}</code> | Got: <code style={{ color: '#94a3b8' }}>{r.actualOutput || 'No output'}</code>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Editor Panel */}
      <div style={s.right}>
        {/* Toolbar */}
        <div style={s.toolbar}>
          <select value={langId} onChange={e => changeLang(e.target.value)} style={s.select}>
            {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <div style={{ ...s.timer, color: timeLeft < 300 ? '#ef4444' : '#f59e0b' }}>
            ⏱ {fmt(timeLeft)}
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
            <button onClick={handleRun} disabled={running} style={s.runBtn}>
              {running ? '⏳ Running…' : '▶ Run'}
            </button>
            <button onClick={handleSubmit} disabled={submitting || submitted} style={s.submitBtn}>
              {submitting ? 'Submitting…' : submitted ? '✓ Submitted' : '⬆ Submit'}
            </button>
          </div>
        </div>

        {/* Monaco Editor */}
        <Editor
          height="58vh"
          language={LANGUAGES.find(l => l.id === langId)?.ext}
          theme="vs-dark"
          value={code}
          onChange={v => setCode(v)}
          options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 12 } }}
        />

        {/* Output */}
        <div style={s.outputBox}>
          <div style={s.outputLabel}>Output</div>
          <pre style={s.outputPre}>{output || 'Click ▶ Run to execute your code...'}</pre>
        </div>
      </div>
    </div>
  );
}

const s = {
  left:        { width: 360, background: '#1e293b', borderRight: '1px solid #334155', overflowY: 'auto', display: 'flex', flexDirection: 'column' },
  qHeader:     { padding: '1rem 1rem 0.5rem', color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
  qList:       { display: 'flex', flexDirection: 'column', gap: '0.3rem', padding: '0 0.75rem 0.75rem' },
  qBtn:        { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', border: '1px solid', borderRadius: 8, color: '#cbd5e1', cursor: 'pointer', fontSize: '0.88rem', textAlign: 'left' },
  badge:       { fontSize: '0.7rem', padding: '2px 8px', borderRadius: 99, color: '#fff', flexShrink: 0 },
  qDetail:     { padding: '0 1rem 1rem', borderTop: '1px solid #334155', marginTop: '0.5rem', flex: 1 },
  qTitle:      { color: '#f1f5f9', fontSize: '1rem', marginTop: '1rem', marginBottom: '0.5rem' },
  qDesc:       { color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.6 },
  sectionLabel:{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.75rem', marginBottom: '0.4rem' },
  example:     { background: '#0f172a', borderRadius: 8, padding: '0.6rem 0.8rem', marginBottom: '0.4rem', fontSize: '0.85rem' },
  exLabel:     { color: '#64748b' },
  exCode:      { color: '#a3e635', fontFamily: 'monospace' },
  constraint:  { color: '#64748b', fontSize: '0.82rem' },
  resultsBox:  { padding: '0.75rem 1rem', borderTop: '1px solid #334155' },
  testRow:     { background: '#0f172a', borderRadius: 6, padding: '0.5rem 0.75rem', marginBottom: '0.4rem' },
  right:       { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  toolbar:     { display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', background: '#1e293b', borderBottom: '1px solid #334155', flexShrink: 0 },
  select:      { background: '#0f172a', color: '#f1f5f9', border: '1px solid #334155', padding: '0.4rem 0.75rem', borderRadius: 6, fontSize: '0.9rem' },
  timer:       { fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 700 },
  runBtn:      { padding: '0.45rem 1.1rem', background: 'transparent', color: '#22d3ee', border: '1px solid #22d3ee', borderRadius: 6, cursor: 'pointer', fontWeight: 600 },
  submitBtn:   { padding: '0.45rem 1.1rem', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 },
  outputBox:   { flex: 1, background: '#0a0f1e', padding: '0.75rem 1rem', borderTop: '1px solid #334155', overflow: 'auto' },
  outputLabel: { color: '#64748b', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' },
  outputPre:   { color: '#a3e635', fontFamily: 'monospace', fontSize: '0.9rem', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
};
