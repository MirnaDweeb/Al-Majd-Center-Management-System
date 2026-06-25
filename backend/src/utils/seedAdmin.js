require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to database');

    const exists = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (exists) {
      console.log(' Admin already exists:', exists.email);
      process.exit(0);
    }

    const admin = await Admin.create({
      name: process.env.ADMIN_NAME || 'Ahmed Al-Saadi',
      email: process.env.ADMIN_EMAIL || 'admin@almajd.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'superadmin',
    });

    console.log('Admin created successfully:');
    console.log('   Name:', admin.name);
    console.log('   Email:', admin.email);
    console.log('   Role:', admin.role);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

seedAdmin();