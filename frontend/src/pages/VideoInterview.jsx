import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';

const QUESTIONS = [
  'Tell me about yourself and your technical background.',
  'What is Object-Oriented Programming? Explain with an example.',
  'What is the difference between SQL and NoSQL databases?',
  'Explain the concept of RESTful APIs and how they work.',
  'How does garbage collection work in modern programming languages?',
  'What is time complexity and why does it matter?',
  'Describe a challenging project you worked on and how you overcame obstacles.',
  'What are your greatest strengths as a developer?',
  'Where do you see yourself in 5 years?',
  'Why do you want to work at this company?',
];

const EMOTION_COLOR = { confident: '#22c55e', nervous: '#ef4444', neutral: '#94a3b8' };
const EMOTION_ICON  = { confident: '😊', nervous: '😰', neutral: '😐' };

export default function VideoInterview() {
  const webcamRef   = useRef(null);
  const intervalRef = useRef(null);
  const recognRef   = useRef(null);

  const [sessionId,    setSessionId]    = useState(null);
  const [isRunning,    setIsRunning]    = useState(false);
  const [emotion,      setEmotion]      = useState({ label: 'neutral', confidence: 0.5 });
  const [transcript,   setTranscript]   = useState('');
  const [speechResult, setSpeechResult] = useState(null);
  const [nlpResult,    setNlpResult]    = useState(null);
  const [qIndex,       setQIndex]       = useState(0);
  const [analyzing,    setAnalyzing]    = useState(false);
  const [emotionLog,   setEmotionLog]   = useState([]);
  const startTime = useRef(Date.now());

  const currentQ = QUESTIONS[qIndex];

  const startInterview = async () => {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/session`, { type: 'video' });
      setSessionId(res.data._id);
      setIsRunning(true);
      startTime.current = Date.now();
      startEmotionCapture(res.data._id);
      startSpeech();
      toast.success('Interview started! Answer the question aloud.');
    } catch {
      toast.error('Failed to start session. Check backend connection.');
    }
  };

  const startEmotionCapture = (sid) => {
    intervalRef.current = setInterval(async () => {
      if (!webcamRef.current) return;
      const frame = webcamRef.current.getScreenshot();
      if (!frame) return;
      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/session/emotion/analyze`, {
          frame, sessionId: sid
        });
        const { emotion: em, confidence } = res.data;
        setEmotion({ label: em, confidence });
        setEmotionLog(prev => [...prev, em]);
      } catch { /* silent — emotion is non-critical */ }
    }, 3000);
  };

  const startSpeech = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast.error('Use Chrome for speech recognition.'); return; }
    const rec = new SR();
    rec.continuous     = true;
    rec.interimResults = true;
    rec.lang           = 'en-US';
    rec.onresult = (e) => {
      let full = '';
      for (let i = 0; i < e.results.length; i++) full += e.results[i][0].transcript + ' ';
      setTranscript(full.trim());
    };
    rec.onerror = () => {};
    rec.start();
    recognRef.current = rec;
  };

  const stopAndAnalyze = async () => {
    clearInterval(intervalRef.current);
    if (recognRef.current) try { recognRef.current.stop(); } catch {}

    if (sessionId) await axios.put(`${import.meta.env.VITE_API_URL}/session/${sessionId}/end`).catch(() => {});

    setIsRunning(false);
    setAnalyzing(true);

    const durationSec = Math.round((Date.now() - startTime.current) / 1000);

    try {
      const [speechRes, nlpRes] = await Promise.all([
        axios.post(`${import.meta.env.VITE_API_URL}/session/speech/analyze`, {
          transcript, sessionId, duration_seconds: durationSec
        }),
        axios.post(`${import.meta.env.VITE_API_URL}/nlp/evaluate`, {
          question: currentQ, answer: transcript
        }).catch(() => ({ data: null }))
      ]);
      setSpeechResult(speechRes.data);
      if (nlpRes.data) setNlpResult(nlpRes.data);
      toast.success('Analysis complete!');
    } catch {
      toast.error('Analysis failed — check AI service connection.');
    } finally {
      setAnalyzing(false);
    }
  };

  const nextQuestion = () => {
    setQIndex(i => Math.min(i + 1, QUESTIONS.length - 1));
    setTranscript('');
    setSpeechResult(null);
    setNlpResult(null);
  };

  const resetInterview = () => {
    setQIndex(0);
    setTranscript('');
    setSpeechResult(null);
    setNlpResult(null);
    setEmotionLog([]);
    setSessionId(null);
  };

  const dominantEmotion = emotionLog.length
    ? Object.entries(emotionLog.reduce((acc, e) => ({ ...acc, [e]: (acc[e] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0][0]
    : 'neutral';

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={s.main}>
        <div style={s.layout}>
          {/* Left column */}
          <div style={s.leftCol}>
            {/* Webcam */}
            <div style={s.camWrap}>
              <Webcam ref={webcamRef} screenshotFormat="image/jpeg"
                style={{ width: '100%', display: 'block', borderRadius: 12 }} mirrored />
              <div style={{ ...s.emotionBadge, background: EMOTION_COLOR[emotion.label] }}>
                {EMOTION_ICON[emotion.label]} {emotion.label}
                {isRunning && <span style={{ opacity: 0.7, marginLeft: 4 }}>({Math.round(emotion.confidence * 100)}%)</span>}
              </div>
              {isRunning && <div style={s.recDot}><span style={s.recCircle} /> Recording</div>}
            </div>

            {/* Controls */}
            <div style={s.controls}>
              {!isRunning
                ? <button onClick={startInterview} style={s.startBtn}>▶ Start Interview</button>
                : <button onClick={stopAndAnalyze} style={s.stopBtn}>⏹ Stop & Analyze</button>
              }
              <button onClick={nextQuestion} disabled={isRunning} style={s.nextBtn}>
                Next Question ({qIndex + 1}/{QUESTIONS.length})
              </button>
              <button onClick={resetInterview} disabled={isRunning} style={s.resetBtn}>↺ Reset</button>
            </div>

            {/* Transcript */}
            <div style={s.transcriptBox}>
              <div style={s.transcriptLabel}>Live Transcript</div>
              <p style={s.transcriptText}>
                {transcript || 'Your speech will appear here in real time...'}
              </p>
            </div>

            {/* Emotion summary */}
            {emotionLog.length > 0 && (
              <div style={s.emotionSummary}>
                <div style={s.transcriptLabel}>Emotion Summary</div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 6 }}>
                  {['confident', 'neutral', 'nervous'].map(em => {
                    const count = emotionLog.filter(e => e === em).length;
                    const pct   = Math.round((count / emotionLog.length) * 100);
                    return (
                      <div key={em} style={{ ...s.emotionChip, background: EMOTION_COLOR[em] + '22', color: EMOTION_COLOR[em] }}>
                        {EMOTION_ICON[em]} {em}: {pct}%
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right column */}
          <div style={s.rightCol}>
            {/* Progress */}
            <div style={s.progressWrap}>
              <div style={{ ...s.progressBar, width: `${((qIndex + 1) / QUESTIONS.length) * 100}%` }} />
            </div>

            {/* Current Question */}
            <div style={s.questionCard}>
              <div style={s.questionNum}>Question {qIndex + 1} of {QUESTIONS.length}</div>
              <h3 style={s.questionText}>{currentQ}</h3>
              <div style={s.questionHint}>Speak your answer clearly. The system will analyze it automatically.</div>
            </div>

            {/* Tips while interviewing */}
            {isRunning && !speechResult && (
              <div style={s.tipsCard}>
                <div style={s.tipsTitle}>💡 Tips while you answer</div>
                <ul style={s.tipsList}>
                  <li>Structure: Situation → Task → Action → Result</li>
                  <li>Avoid filler words like "um", "uh", "like"</li>
                  <li>Maintain eye contact with the camera</li>
                  <li>Speak at a steady pace — not too fast, not too slow</li>
                </ul>
              </div>
            )}

            {/* Analyzing */}
            {analyzing && (
              <div style={s.analyzingCard}>
                <div style={s.spinner} />
                <span>Analyzing your response with AI...</span>
              </div>
            )}

            {/* Speech Results */}
            {speechResult && (
              <div style={s.resultCard}>
                <h4 style={s.resultTitle}>🎤 Speech Analysis</h4>
                <div style={s.metrics}>
                  <Metric label="Speaking Speed" value={`${speechResult.speakingSpeed} WPM`} color="#22d3ee"
                    note={speechResult.speakingSpeed > 160 ? 'Too fast' : speechResult.speakingSpeed < 100 ? 'Too slow' : 'Good pace'} />
                  <Metric label="Clarity Score" value={`${speechResult.clarityScore}%`} color="#a3e635"
                    note={speechResult.clarityScore >= 80 ? 'Excellent' : speechResult.clarityScore >= 60 ? 'Good' : 'Needs work'} />
                </div>
                {speechResult.fillerWords?.length > 0 && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <div style={s.subLabel}>Filler Words Detected</div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: 4 }}>
                      {speechResult.fillerWords.map(f => (
                        <span key={f.word} style={s.fillerTag}>"{f.word}" ×{f.count}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ marginTop: '0.75rem' }}>
                  {speechResult.suggestions?.map((s, i) => <Suggestion key={i} text={s} />)}
                </div>
              </div>
            )}

            {/* NLP Results */}
            {nlpResult && (
              <div style={s.resultCard}>
                <h4 style={s.resultTitle}>🧠 Answer Evaluation (NLP)</h4>
                <div style={s.metrics}>
                  <Metric label="Relevance" value={`${nlpResult.relevanceScore}%`} color="#6366f1"
                    note={nlpResult.relevanceScore >= 70 ? 'On-topic' : 'Off-topic'} />
                  <Metric label="Clarity" value={`${nlpResult.clarityScore}%`} color="#a3e635"
                    note={nlpResult.clarityScore >= 70 ? 'Clear' : 'Improve structure'} />
                </div>
                <p style={s.feedback}>{nlpResult.feedback}</p>
                {nlpResult.suggestions?.map((s, i) => <Suggestion key={i} text={s} />)}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Metric({ label, value, color, note }) {
  return (
    <div style={{ background: '#0f172a', borderRadius: 8, padding: '0.75rem 1rem', flex: 1 }}>
      <div style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 4 }}>{label}</div>
      <div style={{ color, fontSize: '1.5rem', fontWeight: 800 }}>{value}</div>
      <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{note}</div>
    </div>
  );
}

function Suggestion({ text }) {
  return (
    <div style={{ background: '#0f172a', borderRadius: 6, padding: '0.5rem 0.75rem', marginBottom: '0.4rem', color: '#94a3b8', fontSize: '0.85rem' }}>
      💡 {text}
    </div>
  );
}

const s = {
  main:           { flex: 1, padding: '1.5rem', overflowY: 'auto', minHeight: '100vh' },
  layout:         { display: 'grid', gridTemplateColumns: '420px 1fr', gap: '1.5rem' },
  leftCol:        { display: 'flex', flexDirection: 'column', gap: '1rem' },
  rightCol:       { display: 'flex', flexDirection: 'column', gap: '1rem' },
  camWrap:        { position: 'relative', background: '#1e293b', borderRadius: 12, overflow: 'hidden', border: '1px solid #334155' },
  emotionBadge:   { position: 'absolute', bottom: 10, left: 10, padding: '4px 12px', borderRadius: 99, color: '#fff', fontSize: '0.82rem', fontWeight: 600, backdropFilter: 'blur(4px)' },
  recDot:         { position: 'absolute', top: 10, right: 10, display: 'flex', alignItems: 'center', gap: 6, color: '#f1f5f9', fontSize: '0.8rem', background: '#00000080', padding: '3px 10px', borderRadius: 99 },
  recCircle:      { width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block', animation: 'pulse 1s infinite' },
  controls:       { display: 'flex', gap: '0.5rem' },
  startBtn:       { flex: 1, padding: '0.7rem', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  stopBtn:        { flex: 1, padding: '0.7rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  nextBtn:        { flex: 1, padding: '0.7rem', background: '#1e293b', color: '#94a3b8', border: '1px solid #334155', borderRadius: 8, cursor: 'pointer' },
  resetBtn:       { padding: '0.7rem 1rem', background: 'transparent', color: '#64748b', border: '1px solid #334155', borderRadius: 8, cursor: 'pointer' },
  transcriptBox:  { background: '#1e293b', borderRadius: 10, padding: '1rem', border: '1px solid #334155', minHeight: 80 },
  transcriptLabel:{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 },
  transcriptText: { color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 },
  emotionSummary: { background: '#1e293b', borderRadius: 10, padding: '1rem', border: '1px solid #334155' },
  emotionChip:    { padding: '3px 10px', borderRadius: 99, fontSize: '0.82rem', fontWeight: 600 },
  progressWrap:   { background: '#1e293b', borderRadius: 99, height: 5 },
  progressBar:    { background: '#6366f1', height: 5, borderRadius: 99, transition: 'width 0.4s' },
  questionCard:   { background: '#1e293b', borderRadius: 12, padding: '1.5rem', border: '1px solid #334155' },
  questionNum:    { color: '#6366f1', fontSize: '0.8rem', fontWeight: 600, marginBottom: 8 },
  questionText:   { color: '#f1f5f9', fontSize: '1.15rem', fontWeight: 600, margin: 0, marginBottom: 10, lineHeight: 1.5 },
  questionHint:   { color: '#64748b', fontSize: '0.82rem' },
  tipsCard:       { background: '#1e293b', borderRadius: 10, padding: '1.25rem', border: '1px solid #334155' },
  tipsTitle:      { color: '#f1f5f9', fontWeight: 600, marginBottom: 8 },
  tipsList:       { color: '#94a3b8', fontSize: '0.88rem', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' },
  analyzingCard:  { background: '#1e293b', borderRadius: 10, padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', color: '#94a3b8', border: '1px solid #334155' },
  spinner:        { width: 20, height: 20, border: '3px solid #334155', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', flexShrink: 0 },
  resultCard:     { background: '#1e293b', borderRadius: 12, padding: '1.25rem', border: '1px solid #334155' },
  resultTitle:    { color: '#f1f5f9', marginTop: 0, marginBottom: '1rem', fontSize: '1rem' },
  metrics:        { display: 'flex', gap: '0.75rem' },
  subLabel:       { color: '#64748b', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' },
  fillerTag:      { background: '#7f1d1d', color: '#fca5a5', borderRadius: 4, padding: '1px 7px', fontSize: '0.8rem' },
  feedback:       { color: '#94a3b8', fontSize: '0.88rem', marginBottom: '0.75rem' },
};
