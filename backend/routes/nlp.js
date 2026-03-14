const router = require('express').Router();
const auth   = require('../middleware/authMiddleware');
const axios  = require('axios');

// Proxy NLP evaluate requests to the Python AI service
router.post('/evaluate', auth, async (req, res) => {
  try {
    const response = await axios.post(
      `${process.env.AI_SERVICE_URL}/nlp/evaluate`,
      req.body
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ message: 'NLP service error', error: err.message });
  }
});

module.exports = router;
