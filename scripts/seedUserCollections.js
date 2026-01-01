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
  console.log('MongoDB connected for seeding user collections');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const userDashboardCollections = [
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
    },
    products: [
      {
        name: "Tuareg Heritage Jacket",
        price: 89.99,
        originalPrice: 119.99,
        category: "jackets",
        type: "featured",
        stock: 50,
        discount: 25,
        images: ["/images/Beige.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["beige"],
        description: "A sophisticated heritage jacket inspired by Tuareg culture"
      },
      {
        name: "Desert Nomad Quarter-Zip",
        price: 69.99,
        originalPrice: 89.99,
        category: "sweaters",
        type: "featured",
        stock: 75,
        discount: 22,
        images: ["/images/Beige-Sweater.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["beige"],
        description: "Comfortable quarter-zip sweater perfect for desert adventures"
      },
      {
        name: "FLOOKA Distinct Tee",
        price: 39.99,
        originalPrice: 49.99,
        category: "t-shirts",
        type: "featured",
        stock: 100,
        discount: 20,
        images: ["/images/beigeflooka.jpeg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["beige"],
        description: "Our signature distinct tee with FLOOKA branding"
      },
      {
        name: "Sahara Explorer Joggers",
        price: 59.99,
        originalPrice: 79.99,
        category: "pants",
        type: "featured",
        stock: 60,
        discount: 25,
        images: ["/images/Beige-Pants.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["beige"],
        description: "Comfortable joggers inspired by Sahara exploration"
      }
    ]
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
    },
    products: [
      {
        name: "Tuareg Heritage Hoodie",
        price: 79.99,
        originalPrice: 99.99,
        category: "hoodies",
        type: "featured",
        stock: 80,
        discount: 20,
        images: ["/images/black-hoodie.jpeg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["black"],
        description: "Heritage hoodie with Tuareg-inspired design"
      },
      {
        name: "Tuareg Heritage Hoodie v2",
        price: 79.99,
        originalPrice: 99.99,
        category: "hoodies",
        type: "featured",
        stock: 70,
        discount: 20,
        images: ["/images/blackhood2.jpeg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["black"],
        description: "Updated version of our heritage hoodie"
      },
      {
        name: "Classic Black Tee",
        price: 34.99,
        originalPrice: 44.99,
        category: "t-shirts",
        type: "featured",
        stock: 120,
        discount: 22,
        images: ["/images/BLACK Tee.JPG"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["black"],
        description: "Classic black t-shirt with premium quality"
      },
      {
        name: "Black Tee v1",
        price: 34.99,
        originalPrice: 44.99,
        category: "t-shirts",
        type: "featured",
        stock: 90,
        discount: 22,
        images: ["/images/Black v1.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["black"],
        description: "First version of our black tee design"
      },
      {
        name: "Black Basic Tee",
        price: 29.99,
        originalPrice: 39.99,
        category: "t-shirts",
        type: "featured",
        stock: 150,
        discount: 25,
        images: ["/images/blacktee.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["black"],
        description: "Essential black basic tee for everyday wear"
      }
    ]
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
    },
    products: [
      {
        name: "White Heritage Hoodie",
        price: 79.99,
        originalPrice: 99.99,
        category: "hoodies",
        type: "featured",
        stock: 85,
        discount: 20,
        images: ["/images/WHITE HOODY.jpeg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["white"],
        description: "Heritage hoodie in clean white"
      },
      {
        name: "White Hoodie",
        price: 74.99,
        originalPrice: 94.99,
        category: "hoodies",
        type: "featured",
        stock: 65,
        discount: 21,
        images: ["/images/whitehoodieavailable.jpg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["white"],
        description: "Available white hoodie with premium comfort"
      },
      {
        name: "White Classic Shirt",
        price: 44.99,
        originalPrice: 54.99,
        category: "shirts",
        type: "featured",
        stock: 95,
        discount: 18,
        images: ["/images/WHITE SHIRT.jpeg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["white"],
        description: "Classic white shirt for formal and casual occasions"
      },
      {
        name: "White Distinct Tee",
        price: 39.99,
        originalPrice: 49.99,
        category: "t-shirts",
        type: "featured",
        stock: 110,
        discount: 20,
        images: ["/images/whitetee.jpeg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["white"],
        description: "Distinct white tee with FLOOKA branding"
      },
      {
        name: "White Camel Logo Tee",
        price: 39.99,
        originalPrice: 49.99,
        category: "t-shirts",
        type: "featured",
        stock: 80,
        discount: 20,
        images: ["/images/whitecamel.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["white"],
        description: "White tee featuring our signature camel logo"
      }
    ]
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
    },
    products: [
      {
        name: "Turquoise Heritage Hoodie",
        price: 79.99,
        originalPrice: 99.99,
        category: "hoodies",
        type: "featured",
        stock: 70,
        discount: 20,
        images: ["/images/turqoisehoodie.jpg"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["turquoise"],
        description: "Heritage hoodie in vibrant turquoise"
      },
      {
        name: "Turquoise Tee",
        price: 39.99,
        originalPrice: 49.99,
        category: "t-shirts",
        type: "featured",
        stock: 85,
        discount: 20,
        images: ["/images/turqouisetee.png"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["turquoise"],
        description: "Vibrant turquoise tee with modern design"
      }
    ]
  }
];

// Additional category-based collections for the /collections page
const categoryCollections = [
  {
    name: "T-Shirts",
    description: "Premium quality t-shirts for everyday comfort",
    slug: "t-shirts",
    image: "/images/collection-tshirts.jpg",
    bannerImage: "/images/collection-tshirts.jpg",
    status: "active",
    featured: false,
    sortOrder: 5,
    metadata: {
      title: "T-Shirts Collection - FLOOKA",
      description: "Premium quality t-shirts for everyday comfort and style",
      keywords: ["t-shirts", "tees", "casual", "comfort", "everyday"]
    }
  },
  {
    name: "Hoodies",
    description: "Comfortable and stylish hoodies for all seasons",
    slug: "hoodies",
    image: "/images/collection-hoodies.jpg",
    bannerImage: "/images/collection-hoodies.jpg",
    status: "active",
    featured: false,
    sortOrder: 6,
    metadata: {
      title: "Hoodies Collection - FLOOKA",
      description: "Comfortable and stylish hoodies for all seasons",
      keywords: ["hoodies", "hooded", "warm", "comfortable", "casual"]
    }
  },
  {
    name: "Pants",
    description: "Versatile pants for every occasion",
    slug: "pants",
    image: "/images/collection-pants.jpg",
    bannerImage: "/images/collection-pants.jpg",
    status: "active",
    featured: false,
    sortOrder: 7,
    metadata: {
      title: "Pants Collection - FLOOKA",
      description: "Versatile pants for every occasion and style",
      keywords: ["pants", "trousers", "joggers", "versatile", "comfortable"]
    }
  },
  {
    name: "Sweaters",
    description: "Warm and cozy sweaters for cold weather",
    slug: "sweaters",
    image: "/images/collection-sweaters.jpg",
    bannerImage: "/images/collection-sweaters.jpg",
    status: "active",
    featured: false,
    sortOrder: 8,
    metadata: {
      title: "Sweaters Collection - FLOOKA",
      description: "Warm and cozy sweaters for cold weather comfort",
      keywords: ["sweaters", "warm", "cozy", "cold weather", "comfort"]
    }
  },
  {
    name: "Jackets",
    description: "Stylish jackets for protection and style",
    slug: "jackets",
    image: "/images/collection-jackets.jpg",
    bannerImage: "/images/collection-jackets.jpg",
    status: "active",
    featured: false,
    sortOrder: 9,
    metadata: {
      title: "Jackets Collection - FLOOKA",
      description: "Stylish jackets for protection and style",
      keywords: ["jackets", "outerwear", "protection", "stylish", "warm"]
    }
  },
  {
    name: "Accessories",
    description: "Complete your look with our accessories",
    slug: "accessories",
    image: "/images/collection-accessories.jpg",
    bannerImage: "/images/collection-accessories.jpg",
    status: "active",
    featured: false,
    sortOrder: 10,
    metadata: {
      title: "Accessories Collection - FLOOKA",
      description: "Complete your look with our premium accessories",
      keywords: ["accessories", "complement", "style", "premium", "complete"]
    }
  }
];

const seedUserCollections = async () => {
  try {
    console.log('Starting to seed user dashboard collections...');

    // Clear existing collections
    await Collection.deleteMany({});
    console.log('Cleared existing collections');

    // Create products first
    const createdProducts = [];
    for (const collection of userDashboardCollections) {
      for (const productData of collection.products) {
        const product = new Product(productData);
        const savedProduct = await product.save();
        createdProducts.push(savedProduct);
        console.log(`Created product: ${savedProduct.name}`);
      }
    }

    // Group products by collection
    let productIndex = 0;
    const collectionsWithProducts = userDashboardCollections.map(collection => {
      const collectionProducts = collection.products.map(() => {
        const product = createdProducts[productIndex];
        productIndex++;
        return product._id;
      });

      return {
        ...collection,
        products: collectionProducts
      };
    });

    // Add category collections (without products for now)
    const allCollections = [...collectionsWithProducts, ...categoryCollections];

    // Insert collections
    const createdCollections = await Collection.insertMany(allCollections);
    console.log(`Successfully created ${createdCollections.length} collections`);

    // Log the created collections
    createdCollections.forEach(collection => {
      console.log(`- ${collection.name} (${collection.products.length} products)`);
    });

    console.log('User dashboard collections seeding completed successfully!');
    console.log(`Total products created: ${createdProducts.length}`);
    console.log(`Total collections created: ${createdCollections.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding user collections:', error);
    process.exit(1);
  }
};

// Run the seeding
seedUserCollections(); 