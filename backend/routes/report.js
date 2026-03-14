const router = require('express').Router();
const auth   = require('../middleware/authMiddleware');
const { getDashboard } = require('../controllers/reportController');

router.get('/dashboard', auth, getDashboard);

module.exports = router;
