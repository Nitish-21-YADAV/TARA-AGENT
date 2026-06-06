import express from 'express';
import { tara } from './agent/tara.js';
import { createRequestLogger } from './observability/logger.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(express.json());

app.post('/ask', async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: 'question required' });
  
  const logger = createRequestLogger(question);
  try {
    const response = await tara.generate(question);
    await logger.finalize(true, undefined, ['transactions', 'funds', 'holdings']);
    res.json({ answer: response.text });
  } catch (err: any) {
    await logger.finalize(false, err.message);
    console.error(err);
    res.status(500).json({ answer: 'Sorry, I encountered an error.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tara running on port ${PORT}`));