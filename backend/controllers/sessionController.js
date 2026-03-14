const axios   = require('axios');
const Session = require('../models/Session');

const AI_URL = () => process.env.AI_SERVICE_URL || 'http://localhost:8000';

// POST /api/session
exports.createSession = async (req, res) => {
  const { type } = req.body;
  if (!['video', 'code'].includes(type))
    return res.status(400).json({ message: 'type must be "video" or "code"' });

  try {
    const session = await Session.create({ userId: req.user.id, type });
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/session/:id/end
exports.endSession = async (req, res) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { status: 'completed', endedAt: new Date() },
      { new: true }
    );
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/session/emotion/analyze
exports.analyzeEmotion = async (req, res) => {
  const { frame, sessionId } = req.body;
  if (!frame) return res.status(400).json({ message: 'frame required' });

  try {
    const { data } = await axios.post(`${AI_URL()}/emotion/analyze`, { frame });

    // Append emotion to session log
    if (sessionId) {
      await Session.findByIdAndUpdate(sessionId, {
        $push: { emotionLog: data.emotion },
      });
    }

    res.json(data);
  } catch (err) {
    // Return a neutral fallback so the frontend never breaks
    res.json({ emotion: 'neutral', confidence: 0.5, raw: {} });
  }
};

// POST /api/session/speech/analyze
exports.analyzeSpeech = async (req, res) => {
  const { transcript, sessionId, duration_seconds } = req.body;
  if (transcript === undefined)
    return res.status(400).json({ message: 'transcript required' });

  try {
    const { data } = await axios.post(`${AI_URL()}/speech/analyze`, {
      transcript,
      duration_seconds: duration_seconds || 60,
    });

    // Persist speech result
    if (sessionId) {
      await Session.findByIdAndUpdate(sessionId, {
        transcript,
        speechResult: data,
        status: 'completed',
        endedAt: new Date(),
      });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'AI service error', error: err.message });
  }
};
