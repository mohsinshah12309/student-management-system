const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

// MongoDB Connection with better error handling
const connectDB = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    
    // Hide password in logs for security
    const safeConnectionString = process.env.MONGODB_URI.replace(/:(.*)@/, ':****@');
    console.log('Connection string:', safeConnectionString);
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    console.log('💡 Tips to fix:');
    console.log('1. Check your password in .env file');
    console.log('2. Make sure IP is whitelisted in MongoDB Atlas');
    console.log('3. Verify the username is correct');
    console.log('4. Check if database user has correct permissions');
    process.exit(1); // Exit if DB connection fails
  }
};

// MongoDB Models
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['admin', 'teacher', 'student'] },
  name: { type: String, required: true },
  email: { type: String, required: true },
  rollNumber: { type: String, default: '' },
  degree: { type: String, default: '' },
  batch: { type: String, default: '' },
  section: { type: String, default: '' },
  campus: { type: String, default: '' },
  status: { type: String, default: 'Current' },
  semester: { type: String, default: 'Fall 2025' },
  department: { type: String, default: '' },
  registeredCourses: [{ type: String }]
});

const User = mongoose.model('User', UserSchema);

// Initialize Admin User
const initializeAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = new User({
        username: 'admin',
        password: hashedPassword,
        role: 'admin',
        name: 'System Administrator',
        email: 'admin@school.com'
      });
      await admin.save();
      console.log('✅ Admin user created successfully');
    } else {
      console.log('✅ Admin user already exists');
    }
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  }
};

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend Server is Running!',
    database: 'Connected to MongoDB',
    timestamp: new Date().toISOString()
  });
});

// Auth Routes
app.post('/api/login', async (req, res) => {
  try {
    console.log('Login attempt:', req.body.username);
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ success: false, error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Invalid credentials' });
    }

    // Remove password from response
    const userWithoutPassword = { ...user._doc };
    delete userWithoutPassword.password;

    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();
    await initializeAdmin();
    
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`✅ Backend ready at http://localhost:${PORT}`);
      console.log(`✅ Test connection: http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();