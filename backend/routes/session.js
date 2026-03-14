const router = require('express').Router();
const auth   = require('../middleware/authMiddleware');
const { createSession, endSession, analyzeEmotion, analyzeSpeech } = require('../controllers/sessionController');

router.post('/',                auth, createSession);
router.put('/:id/end',          auth, endSession);
router.post('/emotion/analyze', auth, analyzeEmotion);
router.post('/speech/analyze',  auth, analyzeSpeech);

module.exports = router;
