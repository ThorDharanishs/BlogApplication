
require('dotenv').config();               
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);    // /api/auth/signup, /api/auth/login
app.use('/api/users', userRoutes);   // /api/users/me, /api/users/logout
app.use('/api/posts', postRoutes);   // posts CRUD

// Root welcome route
app.get('/', (req, res) => {
  res.send('Welcome to Blog API (Backend)');
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log("DB connection error: ", err));


  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});