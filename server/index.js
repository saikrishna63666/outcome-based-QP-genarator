const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env'), override: true });

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || '';

const showMongo = () => {
  if (!MONGO_URI) return 'unset';
  const srv = MONGO_URI.startsWith('mongodb+srv://');
  const basic = MONGO_URI.startsWith('mongodb://');
  if (!(srv || basic)) return 'invalid';
  const withoutCreds = MONGO_URI.replace(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?/, 'mongodb://');
  const host = withoutCreds.split('/')[2] || withoutCreds.split('/')[0];
  return `${srv ? 'mongodb+srv' : 'mongodb'}://${host}`;
};
console.log(`Effective PORT: ${PORT}`);
console.log(`Effective MONGO_URI: ${showMongo()}`);

// DB connect (optional until MONGO_URI provided)
if (MONGO_URI && (MONGO_URI.startsWith('mongodb://') || MONGO_URI.startsWith('mongodb+srv://'))) {
  mongoose
    .connect(MONGO_URI, { dbName: 'obe_question_bank' })
    .then(() => console.log('MongoDB connected'))
    .catch((err) => {
      console.error('MongoDB connection error:', err.message);
    });
} else {
  console.warn('MONGO_URI not set. API will run but DB operations will fail until configured.');
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
const questionsRouter = require('./routes/questions');
const generateRouter = require('./routes/generate');

app.use('/api/questions', questionsRouter);
app.use('/api/generate', generateRouter);

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
