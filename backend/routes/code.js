const router = require('express').Router();
const auth   = require('../middleware/authMiddleware');
const { runCode, submitSolution, getQuestions } = require('../controllers/codeController');

router.get('/questions', auth, getQuestions);
router.post('/run',      auth, runCode);
router.post('/submit',   auth, submitSolution);

module.exports = router;
