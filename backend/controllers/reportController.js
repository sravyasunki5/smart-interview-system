const Session = require('../models/Session');

// GET /api/report/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const sessions = await Session.find({ userId, status: 'completed' })
      .sort({ endedAt: -1 })
      .lean();

    const codeSessions  = sessions.filter((s) => s.type === 'code');
    const videoSessions = sessions.filter((s) => s.type === 'video');

    // --- Coding stats ---
    const avgCodingScore = codeSessions.length
      ? Math.round(codeSessions.reduce((sum, s) => sum + (s.score || 0), 0) / codeSessions.length)
      : 0;

    const codeHistory = codeSessions.slice(0, 10).map((s) => ({
      title: s.questionTitle,
      score: s.score,
      date:  s.endedAt,
    }));

    // --- Speech stats ---
    const speechSessions = videoSessions.filter((s) => s.speechResult);
    const avgClarity = speechSessions.length
      ? Math.round(
          speechSessions.reduce((sum, s) => sum + (s.speechResult.clarityScore || 0), 0) /
            speechSessions.length
        )
      : 0;

    const speechHistory = speechSessions.slice(0, 10).map((s) => ({
      speed:   s.speechResult.speakingSpeed,
      clarity: s.speechResult.clarityScore,
      date:    s.endedAt,
    }));

    // --- Emotion stats ---
    const emotionCounts = {};
    videoSessions.forEach((s) => {
      (s.emotionLog || []).forEach((em) => {
        emotionCounts[em] = (emotionCounts[em] || 0) + 1;
      });
    });

    // --- Readiness score (weighted composite) ---
    const emotionBonus =
      (emotionCounts.confident || 0) > (emotionCounts.nervous || 0) ? 10 : 0;
    const readinessScore = Math.min(
      100,
      Math.round(avgCodingScore * 0.5 + avgClarity * 0.4 + emotionBonus)
    );

    res.json({
      readinessScore,
      avgCodingScore,
      avgClarity,
      emotionCounts,
      codeHistory,
      speechHistory,
      recentSessions: sessions.slice(0, 5),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
