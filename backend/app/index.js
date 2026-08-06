import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import authController from '../src/controllers/authController.js';
import userController from '../src/controllers/userController.js';
import prospectController from '../src/controllers/prospectController.js';
import tokenVerification from '../src/middleware/tokenVerification.js';
import requireManager from '../src/middleware/requireManager.js';

dotenv.config();

const app = express();

// Request logging middleware - FIRST before anything else
app.use((req, res, next) => {
  process.stdout.write(`📥 ${req.method} ${req.path}\n`);
  next();
});

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

connectDB();

app.get('/', (req, res) => {
  res.json({ message: 'MvcLead2Sale API is running' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'mvclead2sale-api',
    mongodb: {
      readyState: mongoose.connection.readyState,
      state: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    },
  });
});

app.post('/api/login', authController.login);
app.get('/api/me', tokenVerification, userController.getMe);

// Prospects & Stages
app.get('/api/prospects', tokenVerification, prospectController.getProspects);
app.post('/api/prospects', tokenVerification, requireManager, prospectController.createProspect);
app.put('/api/prospects/:id', tokenVerification, requireManager, prospectController.updateProspect);
app.patch('/api/prospects/:id/stage', tokenVerification, prospectController.updateProspectStage);
app.delete('/api/prospects/:id', tokenVerification, requireManager, prospectController.deleteProspect);
app.get('/api/stages', tokenVerification, prospectController.getStages);
app.get('/api/customers', tokenVerification, prospectController.getCustomers);
app.get('/api/analytics', tokenVerification, prospectController.getAnalytics);

// Sale Manager User Management (CRUD)
app.get('/api/users', tokenVerification, requireManager, userController.getAllUsers);
app.post('/api/users', tokenVerification, requireManager, userController.createUser);
app.put('/api/users/:id', tokenVerification, requireManager, userController.updateUser);
app.delete('/api/users/:id', tokenVerification, requireManager, userController.deleteUser);
app.get('/api/roles', tokenVerification, requireManager, userController.getRoles);

// Error handler middleware
app.use((err, req, res, next) => {
  process.stdout.write(`❌ ERROR: ${err.message}\n`);
  process.stdout.write(`Stack: ${err.stack}\n`);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT;
app.listen(PORT, () => {
  process.stdout.write(`\n✅ Server running on port ${PORT}\n`);
  process.stdout.flush ? process.stdout.flush() : null;
});

