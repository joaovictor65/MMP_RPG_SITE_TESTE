require('dotenv').config();

const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const path     = require('path');


require('./src/config/database');


const authRoutes       = require('./src/routes/authRoutes');
const userRoutes       = require('./src/routes/userRoutes');
const postRoutes       = require('./src/routes/postRoutes');
const commentRoutes    = require('./src/routes/commentRoutes');
const commentStandalone = require('./src/routes/commentStandaloneRoutes');
const categoryRoutes   = require('./src/routes/categoryRoutes');
const errorHandler     = require('./src/middlewares/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5500',
  credentials: true,
  methods:     ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));


app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/api/auth',       authRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/posts',      postRoutes);
app.use('/api/posts/:postId/comments', commentRoutes);
app.use('/api/comments',   commentStandalone);
app.use('/api/categories', categoryRoutes);


app.get('/api/health', (req, res) =>
  res.json({ success: true, status: 'online', env: process.env.NODE_ENV })
);

app.use((req, res) =>
  res.status(404).json({ success: false, message: 'Rota não encontrada.' })
);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🐉 MMORPGBrasil API rodando em http://localhost:${PORT}`);
  console.log(`   Ambiente: ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
