require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("./models/listing");

const dbUrl = "mongo://127.0.0.1:27017/stayroot";

// if (!dbUrl) {
//   console.log("❌ ATLASDB_URL missing");
//   process.exit(1);
// }

// 🔥 Random data generators
const titles = ["Boys Hostel", "Girls PG", "Luxury PG", "Student Hostel", "Budget Room"];
const areas = ["Vijay Nagar", "Bhawarkua", "Palasia", "Rajendra Nagar", "Geeta Bhawan"];
const amenitiesList = ["WiFi", "Mess", "Laundry", "AC", "Parking"];
const roomTypes = ["Single", "Double", "Triple"];
const genders = ["Boys", "Girls", "Both"];

// 🔥 Random function
function random(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seedDB() {
  try {
    console.log("🔥 Connecting DB...");
    await mongoose.connect(dbUrl);

    console.log("🧹 Deleting old data...");
    await Listing.deleteMany({});

    console.log("📦 Generating listings...");

    let listings = [];

    for (let i = 1; i <= 100; i++) {
      listings.push({
        title: `${random(titles)} ${i}`,
        location: `${random(areas)}, Indore`,
        price: Math.floor(Math.random() * 5000) + 3000, // 3000–8000

        gender: random(genders),
        roomType: random(roomTypes),

        amenities: [
          random(amenitiesList),
          random(amenitiesList),
          random(amenitiesList)
        ],

        description: "Comfortable stay with all facilities available",

        images: [
          {
            url: "https://source.unsplash.com/400x300/?hostel,room",
            filename: "hostel"
          }
        ],

        geometry: {
          type: "Point",
          coordinates: [75.8577, 22.7196] // Indore
        }
      });
    }

    await Listing.insertMany(listings);

    console.log("✅ 100 LISTINGS INSERTED SUCCESSFULLY 🚀");

    mongoose.connection.close();

  } catch (err) {
    console.log("❌ ERROR:", err);
  }
}

seedDB();