import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import routes from './routes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({limit:'8mb'}));
app.get('/', (req, res) => res.send('Portfolio API is running'));
app.use('/api', routes);

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => { console.log('MongoDB connected'); app.listen(port, () => console.log(`API on http://localhost:${port}`)); })
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
