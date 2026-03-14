const axios     = require('axios');
const questions = require('../data/questions');
const Session   = require('../models/Session');

const JUDGE0_URL = () => process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = () => process.env.JUDGE0_API_KEY || '';

const judge0Headers = () => ({
  'Content-Type': 'application/json',
  'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
  'X-RapidAPI-Key': JUDGE0_KEY(),
});

// GET /api/code/questions
exports.getQuestions = (req, res) => {
  // Strip test cases from response (keep them server-side for judging)
  const safe = questions.map(({ testCases: _tc, ...q }) => q);
  res.json(safe);
};

// POST /api/code/run  — run code against empty stdin (quick check)
exports.runCode = async (req, res) => {
  const { code, languageId, stdin = '' } = req.body;
  if (!code || !languageId)
    return res.status(400).json({ message: 'code and languageId required' });

  if (!JUDGE0_KEY()) {
    return res.status(503).json({
      stdout: '',
      stderr: 'JUDGE0_API_KEY not configured. Add it to backend/.env to enable code execution.',
    });
  }

  try {
    // Submit
    const submit = await axios.post(
      `${JUDGE0_URL()}/submissions?base64_encoded=false&wait=true`,
      { source_code: code, language_id: languageId, stdin },
      { headers: judge0Headers() }
    );
    res.json(submit.data);
  } catch (err) {
    res.status(500).json({ message: 'Judge0 error', error: err.message });
  }
};

// POST /api/code/submit — run against all test cases and score
exports.submitSolution = async (req, res) => {
  const { questionId, code, languageId, timeTaken } = req.body;
  if (!questionId || !code || !languageId)
    return res.status(400).json({ message: 'questionId, code, and languageId required' });

  const question = questions.find((q) => q.id === questionId);
  if (!question) return res.status(404).json({ message: 'Question not found' });

  if (!JUDGE0_KEY()) {
    return res.status(503).json({ message: 'JUDGE0_API_KEY not configured' });
  }

  try {
    const results = await Promise.all(
      question.testCases.map(async (tc) => {
        try {
          const { data } = await axios.post(
            `${JUDGE0_URL()}/submissions?base64_encoded=false&wait=true`,
            { source_code: code, language_id: languageId, stdin: tc.input },
            { headers: judge0Headers() }
          );
          const actual = (data.stdout || '').trim();
          const expected = tc.expectedOutput.trim();
          return { passed: actual === expected, expectedOutput: expected, actualOutput: actual };
        } catch {
          return { passed: false, expectedOutput: tc.expectedOutput, actualOutput: 'Error' };
        }
      })
    );

    const passed = results.filter((r) => r.passed).length;
    const score  = Math.round((passed / results.length) * 100);

    // Save to DB
    await Session.create({
      userId:        req.user.id,
      type:          'code',
      questionId,
      questionTitle: question.title,
      code,
      languageId,
      score,
      timeTaken:     timeTaken || 0,
      status:        'completed',
      endedAt:       new Date(),
    });

    res.json({ score, passed, total: results.length, results });
  } catch (err) {
    res.status(500).json({ message: 'Submission error', error: err.message });
  }
};
