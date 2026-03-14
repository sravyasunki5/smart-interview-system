require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/code',    require('./routes/code'));
app.use('/api/session', require('./routes/session'));
app.use('/api/report',  require('./routes/report'));
app.use('/api/nlp',     require('./routes/nlp'));

app.get('/', (req, res) => res.json({ message: 'Smart Interview API running 🚀' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
