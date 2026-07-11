const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');
const db = require('../db');

const router = express.Router();

// Register Route
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    // Check if user already exists
    const existingUser = await db.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Default avatar based on role
    const avatar = role === 'admin' ? 'admin_avatar' : 'user_avatar';
    
    const user = await db.createUser({
      username,
      email,
      password: hashedPassword,
      role: role || 'user',
      avatar
    });
    
    // Log activity
    await db.createActivityLog({
      action: 'USER_REGISTER',
      user: username,
      ipAddress: req.ip || '127.0.0.1',
      details: `User registered successfully with role: ${role || 'user'}`
    });
    
    res.status(201).json({ message: 'User registered successfully', userId: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }
    
    const user = await db.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Generate Token
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Log activity
    await db.createActivityLog({
      action: 'USER_LOGIN',
      user: user.username,
      ipAddress: req.ip || '127.0.0.1',
      details: `User logged in. Session token issued.`
    });
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get Current User Profile (Protected)
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving profile' });
  }
});

// Update Profile / Settings (Protected)
router.put('/update-profile', verifyToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await db.findUserByEmail(req.user.username === 'admin' ? 'admin@cybershield.ai' : 'analyst@cybershield.ai');
    
    // Fallback search if email check was too narrow
    const activeUser = await db.findUserById(req.user.id);
    if (!activeUser) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    if (oldPassword && newPassword) {
      // Direct compare against activeUser password hash if present
      // Retrieve original user details with password
      const fullUser = await db.findUserByEmail(activeUser.email);
      const isMatch = await bcrypt.compare(oldPassword, fullUser.password);
      
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect old password' });
      }
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      
      await db.updateUserPassword(activeUser._id, hashedPassword);
      
      // Log activity
      await db.createActivityLog({
        action: 'PASSWORD_RESET',
        user: activeUser.username,
        ipAddress: req.ip || '127.0.0.1',
        details: 'User successfully updated account password.'
      });
      
      return res.json({ message: 'Password updated successfully' });
    }
    
    res.status(400).json({ message: 'Invalid payload. Old and New password are required.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

module.exports = router;
