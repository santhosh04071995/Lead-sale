import User from '../models/user.js';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

const logFile = path.join(process.cwd(), 'login.log');

function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  process.stdout.write(logMessage);
  try {
    fs.appendFileSync(logFile, logMessage);
  } catch (err) {````
    process.stderr.write(`Failed to write to log file: ${err.message}\n`);
  }
}

const login = async (req, res) => {
    console.log('hello')
  log('🔐 LOGIN ENDPOINT CALLED');
  try {
    log(`Request body: ${JSON.stringify(req.body)}`);
    const { email, password } = req.body;

    log(`Login attempt with email: ${email}`);

    if (!email || !password) {
      log('❌ Email or password missing');
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    log(`📱 Querying database for user: ${email}`);
    const user = await User.findOne({ email }).populate('roleId');

    log(`User found: ${user ? 'Yes' : 'No'}`);
    if (user) {
      log(`User details: ${JSON.stringify({
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        storedPassword: user.password,
        providedPassword: password,
        passwordMatch: user.password === password,
        roleId: user.roleId
      })}`);
    }

    if (!user) {
      log('❌ User not found');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.password !== password) {
      log('❌ Password mismatch');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    log('✅ Password matched, generating token');
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your_secret_key',
      { expiresIn: '24h' }
    );

    log(`✅ Token generated: ${token.substring(0, 20)}...`);
    res.status(200).json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.roleId?.role || 'N/A',
      },
    });
  } catch (error) {
    console.log(error);
    
    log(`❌ Login error: ${error.message}`);
    log(`Error stack: ${error.stack}`);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
};

export default { login };
