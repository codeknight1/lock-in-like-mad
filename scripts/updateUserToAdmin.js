require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected for updating user to admin');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const updateUserToAdmin = async () => {
  try {
    console.log('Updating user to admin role...');

    // Find the user by email
    const user = await User.findOne({ email: 'codeknightdojo@gmail.com' });
    
    if (!user) {
      console.log('User not found with email: codeknightdojo@gmail.com');
      process.exit(1);
    }

    console.log('Found user:', {
      name: user.name,
      email: user.email,
      currentRole: user.role
    });

    // Update the user's role to admin
    user.role = 'admin';
    await user.save();

    console.log('User updated successfully!');
    console.log('Email: codeknightdojo@gmail.com');
    console.log('New Role: admin');
    
    process.exit(0);
  } catch (error) {
    console.error('Error updating user to admin:', error);
    process.exit(1);
  }
};

// Run the script
updateUserToAdmin(); 