const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediops');
    console.log('✅ MongoDB Connected');
    
    const adminExists = await User.findOne({ email: 'admin@mediops.com' });
    
    if (!adminExists) {
      const admin = new User({
        name: 'Administrator',
        username: 'admin',
        email: 'admin@mediops.com',
        password: 'admin123',
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Admin user created successfully!');
      console.log('📧 Email: admin@mediops.com');
      console.log('🔑 Password: admin123');
    } else {
      console.log('⚠️ Admin user already exists');
      console.log('📧 Email: admin@mediops.com');
      console.log('🔑 Password: admin123');
    }
    
    process.exit();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createAdmin();
