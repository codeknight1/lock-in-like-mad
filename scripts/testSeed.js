require('dotenv').config();
const mongoose = require('mongoose');
const Collection = require('../models/Collection');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log('MongoDB connected for testing');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const testSeed = async () => {
  try {
    console.log('Starting test seed...');

    // Test creating a simple collection
    const testCollection = new Collection({
      name: "Test Collection",
      description: "A test collection",
      slug: "test-collection",
      status: "active",
      featured: true,
      sortOrder: 1
    });

    await testCollection.save();
    console.log('Test collection created successfully!');

    // Check if it was saved
    const savedCollection = await Collection.findOne({ name: "Test Collection" });
    console.log('Retrieved collection:', savedCollection.name);

    // Clean up
    await Collection.deleteOne({ name: "Test Collection" });
    console.log('Test collection cleaned up');

    console.log('Test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error in test seed:', error);
    process.exit(1);
  }
};

testSeed(); 