require('dotenv').config();
const mongoose = require('mongoose');
const Collection = require('../models/Collection');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log('MongoDB connected for simple seeding');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const simpleCollections = [
  {
    name: "BEIGE COLLECTION",
    description: "Elegant beige collection featuring our signature Tuareg heritage pieces",
    slug: "beige-collection",
    image: "/images/Beige.png",
    bannerImage: "/images/Beige.png",
    status: "active",
    featured: true,
    sortOrder: 1,
    metadata: {
      title: "BEIGE COLLECTION - FLOOKA",
      description: "Discover our elegant beige collection featuring Tuareg heritage pieces",
      keywords: ["beige", "heritage", "tuareg", "elegant", "collection"]
    }
  },
  {
    name: "BLACK COLLECTION",
    description: "Timeless black collection with modern urban style",
    slug: "black-collection",
    image: "/images/black-hoodie.jpeg",
    bannerImage: "/images/black-hoodie.jpeg",
    status: "active",
    featured: true,
    sortOrder: 2,
    metadata: {
      title: "BLACK COLLECTION - FLOOKA",
      description: "Timeless black collection with modern urban style and heritage elements",
      keywords: ["black", "urban", "modern", "timeless", "collection"]
    }
  },
  {
    name: "WHITE COLLECTION",
    description: "Clean and minimalist white collection for modern style",
    slug: "white-collection",
    image: "/images/WHITE HOODY.jpeg",
    bannerImage: "/images/WHITE HOODY.jpeg",
    status: "active",
    featured: true,
    sortOrder: 3,
    metadata: {
      title: "WHITE COLLECTION - FLOOKA",
      description: "Clean and minimalist white collection for modern style and comfort",
      keywords: ["white", "minimalist", "clean", "modern", "collection"]
    }
  },
  {
    name: "TURQUOISE COLLECTION",
    description: "Vibrant turquoise collection inspired by the Mediterranean",
    slug: "turquoise-collection",
    image: "/images/turqoisehoodie.jpg",
    bannerImage: "/images/turqoisehoodie.jpg",
    status: "active",
    featured: true,
    sortOrder: 4,
    metadata: {
      title: "TURQUOISE COLLECTION - FLOOKA",
      description: "Vibrant turquoise collection inspired by the Mediterranean Sea",
      keywords: ["turquoise", "vibrant", "mediterranean", "colorful", "collection"]
    }
  }
];

const simpleSeed = async () => {
  try {
    console.log('Starting simple seed...');

    // Clear existing collections
    await Collection.deleteMany({});
    console.log('Cleared existing collections');

    // Insert collections
    const createdCollections = await Collection.insertMany(simpleCollections);
    console.log(`Successfully created ${createdCollections.length} collections`);

    // Log the created collections
    createdCollections.forEach(collection => {
      console.log(`- ${collection.name}`);
    });

    console.log('Simple seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error in simple seed:', error);
    process.exit(1);
  }
};

simpleSeed(); 