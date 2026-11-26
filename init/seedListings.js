if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const crypto = require("crypto");
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const DB_URL =
  process.env.ATLASDB_URL ||
  process.env.MONGO_URL ||
  "mongodb://127.0.0.1:27017/wanderlust";

const sampleListings = [
  {
    title: "Banyan Cove Beachfront Villa",
    description:
      "Wake up to sea breezes in this sunlit Goan coastal villa featuring a private lap pool, teakwood lounge deck, and direct path to Candolim Beach.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627673/stayorbit/listings/goa-beach-villa.jpg",
      filename: "stayorbit/listings/goa-beach-villa",
    },
    price: 12500,
    location: "Candolim, Goa",
    country: "India",
    category: "amazing-pools",
    geometry: {
      type: "Point",
      coordinates: [73.7647, 15.518],
    },
  },
  {
    title: "Palm Breeze Boutique Beach House",
    description:
      "Tucked beneath swaying coconut palms along Palolem Cove, this airy beachfront cottage blends coastal minimalism with sunset verandah dining.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627674/stayorbit/listings/goa-coastal-cottage.jpg",
      filename: "stayorbit/listings/goa-coastal-cottage",
    },
    price: 6800,
    location: "Palolem, Goa",
    country: "India",
    category: "trending",
    geometry: {
      type: "Point",
      coordinates: [74.0232, 15.01],
    },
  },
  {
    title: "Pinecrest Cedar Mountain Cabin",
    description:
      "Surrounded by tall Himalayan deodars in Old Manali, this handcrafted timber cabin offers panoramic valley balconies and a warm stone hearth.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627690/stayorbit/listings/manali-mountain-cabin.jpg",
      filename: "stayorbit/listings/manali-mountain-cabin",
    },
    price: 5400,
    location: "Old Manali, Manali",
    country: "India",
    category: "mountains",
    geometry: {
      type: "Point",
      coordinates: [77.181, 32.257],
    },
  },
  {
    title: "Solang Ridge Alpine Chalet",
    description:
      "Perched high above Solang Valley with sweeping snow-peak views, this winter chalet pairs insulated timber suites with crisp alpine trails right outside.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627691/stayorbit/listings/manali-snow-chalet.jpg",
      filename: "stayorbit/listings/manali-snow-chalet",
    },
    price: 8900,
    location: "Solang Valley, Manali",
    country: "India",
    category: "arctic",
    geometry: {
      type: "Point",
      coordinates: [77.1574, 32.3168],
    },
  },
  {
    title: "Surya Courtyard Heritage Haveli",
    description:
      "Step inside hand-painted Rajasthani arches, marble jharokhas, and tranquil inner courtyards in this restored Jaipur heritage residence.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627681/stayorbit/listings/jaipur-heritage-haveli.jpg",
      filename: "stayorbit/listings/jaipur-heritage-haveli",
    },
    price: 9500,
    location: "Jaipur, Rajasthan",
    country: "India",
    category: "castles",
    geometry: {
      type: "Point",
      coordinates: [75.7873, 26.9124],
    },
  },
  {
    title: "Amber Terracotta Boutique Suite",
    description:
      "An intimate boutique hotel suite in tree-lined C-Scheme featuring sunlit colonial windows, plunge pool access, and quiet garden seating.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627679/stayorbit/listings/jaipur-boutique-stay.jpg",
      filename: "stayorbit/listings/jaipur-boutique-stay",
    },
    price: 4600,
    location: "C-Scheme, Jaipur",
    country: "India",
    category: "rooms",
    geometry: {
      type: "Point",
      coordinates: [75.8012, 26.906],
    },
  },
  {
    title: "Pichola Waterfront Lake House",
    description:
      "Overlooking the calm waters of Lake Pichola, this sandstone heritage property offers rooftop sunset views of Udaipur's historic palaces.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627699/stayorbit/listings/udaipur-lake-house.jpg",
      filename: "stayorbit/listings/udaipur-lake-house",
    },
    price: 11200,
    location: "Udaipur, Rajasthan",
    country: "India",
    category: "trending",
    geometry: {
      type: "Point",
      coordinates: [73.6808, 24.5764],
    },
  },
  {
    title: "Aravalli Crest Heritage Resort",
    description:
      "Set beside Fateh Sagar with reflection pools, shaded cabanas, and evening courtyard dining framed by the Aravalli hills.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627701/stayorbit/listings/udaipur-palace-resort.jpg",
      filename: "stayorbit/listings/udaipur-palace-resort",
    },
    price: 14500,
    location: "Fateh Sagar, Udaipur",
    country: "India",
    category: "castles",
    geometry: {
      type: "Point",
      coordinates: [73.6736, 24.6004],
    },
  },
  {
    title: "Bandra Sea-View Sky Apartment",
    description:
      "A contemporary high-rise apartment in Bandra West with floor-to-ceiling balcony glass, warm oak finishes, and walkable cafe neighborhoods.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627693/stayorbit/listings/mumbai-luxury-apartment.jpg",
      filename: "stayorbit/listings/mumbai-luxury-apartment",
    },
    price: 9800,
    location: "Bandra West, Mumbai",
    country: "India",
    category: "iconic-cities",
    geometry: {
      type: "Point",
      coordinates: [72.8295, 19.0596],
    },
  },
  {
    title: "Colaba Heritage Quarter Studio",
    description:
      "Clean, well-appointed studio apartment steps from Colaba's art galleries and waterfront promenade, ideal for short city stays.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627695/stayorbit/listings/mumbai-modern-studio.jpg",
      filename: "stayorbit/listings/mumbai-modern-studio",
    },
    price: 3900,
    location: "Colaba, Mumbai",
    country: "India",
    category: "rooms",
    geometry: {
      type: "Point",
      coordinates: [72.8311, 18.9067],
    },
  },
  {
    title: "Vijay Nagar Sunlit Residences",
    description:
      "Bright, plant-filled urban apartment in Vijay Nagar with dedicated workspace, fast connectivity, and peaceful residential streets.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627677/stayorbit/listings/indore-urban-apartment.jpg",
      filename: "stayorbit/listings/indore-urban-apartment",
    },
    price: 3400,
    location: "Indore, Madhya Pradesh",
    country: "India",
    category: "iconic-cities",
    geometry: {
      type: "Point",
      coordinates: [75.8937, 22.7533],
    },
  },
  {
    title: "Ralamandal Orchard Farmhouse",
    description:
      "Surrounded by blooming gardens and open lawns near Ralamandal hills, this peaceful countryside farmhouse is built for slow weekend escapes.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627676/stayorbit/listings/indore-countryside-farmhouse.jpg",
      filename: "stayorbit/listings/indore-countryside-farmhouse",
    },
    price: 6200,
    location: "Ralamandal, Indore",
    country: "India",
    category: "farms",
    geometry: {
      type: "Point",
      coordinates: [75.9022, 22.6485],
    },
  },
  {
    title: "Hauz Khas Garden Boutique Stay",
    description:
      "Warm timber balconies and lush courtyard palms define this serene boutique hotel tucked beside Hauz Khas Village and Deer Park.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627670/stayorbit/listings/delhi-boutique-townhouse.jpg",
      filename: "stayorbit/listings/delhi-boutique-townhouse",
    },
    price: 6500,
    location: "Hauz Khas, Delhi",
    country: "India",
    category: "iconic-cities",
    geometry: {
      type: "Point",
      coordinates: [77.2066, 28.5494],
    },
  },
  {
    title: "Connaught Heritage Grand Stay",
    description:
      "Classic red-brick architecture meets comfortable modern rooms near central New Delhi's metro lines, bookshops, and dining avenues.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627672/stayorbit/listings/delhi-minimalist-stay.jpg",
      filename: "stayorbit/listings/delhi-minimalist-stay",
    },
    price: 3100,
    location: "Connaught Place, Delhi",
    country: "India",
    category: "rooms",
    geometry: {
      type: "Point",
      coordinates: [77.2167, 28.6315],
    },
  },
  {
    title: "Deodar Mist Heritage Cottage",
    description:
      "Set beside quiet pine trails and reflective mountain waters in Mashobra, this heritage hill cottage offers crisp air and scenic walks.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627698/stayorbit/listings/shimla-colonial-cottage.jpg",
      filename: "stayorbit/listings/shimla-colonial-cottage",
    },
    price: 7200,
    location: "Mashobra, Shimla",
    country: "India",
    category: "mountains",
    geometry: {
      type: "Point",
      coordinates: [77.2297, 31.1327],
    },
  },
  {
    title: "Alleppey Lagoon Backwater Villa",
    description:
      "Private waterfront villa shaded by coconut groves along Kerala's tranquil backwaters, complete with canoe access and sunlit verandas.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627687/stayorbit/listings/kerala-backwater-villa.jpg",
      filename: "stayorbit/listings/kerala-backwater-villa",
    },
    price: 10800,
    location: "Alleppey, Kerala",
    country: "India",
    category: "amazing-pools",
    geometry: {
      type: "Point",
      coordinates: [76.3388, 9.4981],
    },
  },
  {
    title: "Munnar Cardamom Hills Estate",
    description:
      "A charming timber estate farmhouse nestled among misty spice plantations and forested hills in Kerala's Western Ghats.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627688/stayorbit/listings/kerala-spice-farmhouse.jpg",
      filename: "stayorbit/listings/kerala-spice-farmhouse",
    },
    price: 5800,
    location: "Munnar, Kerala",
    country: "India",
    category: "farms",
    geometry: {
      type: "Point",
      coordinates: [77.0595, 10.0889],
    },
  },
  {
    title: "Ganga Valley Riverside Glamping Camp",
    description:
      "Canvas glamping tents pitched along forested mountain slopes near Shivpuri, offering stargazing evenings and riverside trails.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627696/stayorbit/listings/rishikesh-riverside-camp.jpg",
      filename: "stayorbit/listings/rishikesh-riverside-camp",
    },
    price: 2800,
    location: "Shivpuri, Rishikesh",
    country: "India",
    category: "camping",
    geometry: {
      type: "Point",
      coordinates: [78.3879, 30.138],
    },
  },
  {
    title: "Indiranagar Courtyard Pool Villa",
    description:
      "Minimalist architectural villa in Indiranagar with floor-to-ceiling glass, private swimming pool, and lush tropical foliage.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627663/stayorbit/listings/bangalore-garden-villa.jpg",
      filename: "stayorbit/listings/bangalore-garden-villa",
    },
    price: 8400,
    location: "Indiranagar, Bangalore",
    country: "India",
    category: "amazing-pools",
    geometry: {
      type: "Point",
      coordinates: [77.6408, 12.9784],
    },
  },
  {
    title: "Kanchenjunga Mist Tea Estate Bungalow",
    description:
      "Historic hillside resort bungalow perched above Darjeeling's tea gardens with forested walkways and sweeping Himalayan sunrises.",
    image: {
      url: "https://res.cloudinary.com/dtsp0gxkz/image/upload/v1795627667/stayorbit/listings/darjeeling-tea-estate-resort.jpg",
      filename: "stayorbit/listings/darjeeling-tea-estate-resort",
    },
    price: 7600,
    location: "Darjeeling, West Bengal",
    country: "India",
    category: "mountains",
    geometry: {
      type: "Point",
      coordinates: [88.2663, 27.041],
    },
  },
];

async function getOrCreateSeedOwner() {
  if (process.env.SEED_OWNER_ID) {
    const configuredOwner = await User.findById(process.env.SEED_OWNER_ID);
    if (configuredOwner) return configuredOwner;
  }

  let seedUser = await User.findOne({ username: "stayorbit_host" });
  if (!seedUser) {
    const generatedPassword =
      process.env.SEED_HOST_PASSWORD || crypto.randomBytes(24).toString("hex");
    seedUser = await User.register(
      new User({
        username: "stayorbit_host",
        email: "host@stayorbit.app",
      }),
      generatedPassword
    );
    console.log("Created default seed host user: stayorbit_host");
  }
  return seedUser;
}

async function seedListings(dbUrl = DB_URL) {
  let createdCount = 0;
  let updatedCount = 0;

  await mongoose.connect(dbUrl);
  console.log("Connected to MongoDB for StayOrbit seeding");

  try {
    const owner = await getOrCreateSeedOwner();

    for (const item of sampleListings) {
      const existing = await Listing.findOne({
        $or: [
          { "image.filename": item.image.filename },
          { title: item.title, location: item.location },
        ],
      });

      if (existing) {
        existing.title = item.title;
        existing.description = item.description;
        existing.image = item.image;
        existing.price = item.price;
        existing.location = item.location;
        existing.country = item.country;
        existing.category = item.category;
        existing.geometry = item.geometry;
        if (!existing.owner) {
          existing.owner = owner._id;
        }
        await existing.save();
        updatedCount += 1;
      } else {
        await Listing.create({
          ...item,
          owner: owner._id,
        });
        createdCount += 1;
      }
    }

    console.log(
      `StayOrbit seeding complete: ${createdCount} created, ${updatedCount} updated (total sample listings: ${sampleListings.length}).`
    );
    return { createdCount, updatedCount, totalSample: sampleListings.length };
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

if (require.main === module) {
  seedListings().catch((err) => {
    console.error("StayOrbit seeding failed:", err);
    process.exitCode = 1;
  });
}

module.exports = { seedListings, sampleListings };
