require('dotenv').config();
const mongoose = require('mongoose');
const Collection = require('../models/Collection');
const Product = require('../models/Product');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected for seeding collections');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const demoCollections = [
  {
    name: "Summer Collection",
    description: "Light and comfortable clothing perfect for the summer season",
    image: "/images/summer-collection.jpg",
    bannerImage: "/images/summer-banner.jpg",
    status: "active",
    featured: true,
    sortOrder: 1,
    metadata: {
      title: "Summer Collection - FLOOKA",
      description: "Discover our latest summer collection with trendy and comfortable clothing",
      keywords: ["summer", "clothing", "trendy", "comfortable"]
    }
  },
  {
    name: "Winter Essentials",
    description: "Warm and cozy clothing to keep you comfortable during winter",
    image: "/images/winter-collection.jpg",
    bannerImage: "/images/winter-banner.jpg",
    status: "active",
    featured: false,
    sortOrder: 2,
    metadata: {
      title: "Winter Essentials - FLOOKA",
      description: "Stay warm and stylish with our winter essentials collection",
      keywords: ["winter", "warm", "cozy", "essentials"]
    }
  },
  {
    name: "Casual Wear",
    description: "Everyday comfortable clothing for casual occasions",
    image: "/images/casual-collection.jpg",
    bannerImage: "/images/casual-banner.jpg",
    status: "active",
    featured: false,
    sortOrder: 3,
    metadata: {
      title: "Casual Wear - FLOOKA",
      description: "Comfortable and stylish casual wear for everyday use",
      keywords: ["casual", "everyday", "comfortable", "stylish"]
    }
  },
  {
    name: "Formal Collection",
    description: "Professional and elegant clothing for formal occasions",
    image: "/images/formal-collection.jpg",
    bannerImage: "/images/formal-banner.jpg",
    status: "active",
    featured: true,
    sortOrder: 4,
    metadata: {
      title: "Formal Collection - FLOOKA",
      description: "Professional and elegant formal wear for special occasions",
      keywords: ["formal", "professional", "elegant", "business"]
    }
  }
];

const seedCollections = async () => {
  try {
    console.log('Starting to seed collections...');

    // Clear existing collections
    await Collection.deleteMany({});
    console.log('Cleared existing collections');

    // Get some products to assign to collections
    const products = await Product.find().limit(10);
    const productIds = products.map(p => p._id);

    // Create collections with products
    const collectionsWithProducts = demoCollections.map((collection, index) => ({
      ...collection,
      products: productIds.slice(index * 2, (index + 1) * 2) // Assign 2 products per collection
    }));

    // Create collections one by one to trigger the pre-save hook for slug generation
    const createdCollections = [];
    for (const collectionData of collectionsWithProducts) {
      const collection = new Collection(collectionData);
      await collection.save();
      createdCollections.push(collection);
    }
    console.log(`Successfully created ${createdCollections.length} collections`);

    // Log the created collections
    createdCollections.forEach(collection => {
      console.log(`- ${collection.name} (${collection.products.length} products)`);
    });

    console.log('Collections seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding collections:', error);
    process.exit(1);
  }
};

// Run the seeding
seedCollections(); 