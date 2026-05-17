const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  location: {
    type: String,
    required: true
  },

  price: {
    type: Number,
    required: true
  },

  gender: {
    type: String,
    enum: ["Boys", "Girls", "Both"],
    default: "Both"
  },

  roomType: {
    type: String,
    enum: ["Single", "Double", "Triple"],
    default: "Double"
  },

  amenities: {
    type: [String],
    default: []
  },

  // 🔥 REVIEWS RELATION
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review"
    }
  ],

  images: [
    {
      url: String,
      filename: String
    }
  ],

  description: {
    type: String,
    default: "Nice place to stay"
  },

  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: {
      type: [Number],
      default: [75.8577, 22.7196]
    }
  },

  // 🔥 OWNER RELATION
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  // 🔥 EXTRA FIELDS
  views: {
    type: Number,
    default: 0
  },

  wishlistCount: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

// 🔥 CASCADE DELETE REVIEWS (IMPORTANT FIX)
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await mongoose.model("Review").deleteMany({
      _id: { $in: listing.reviews }
    });
  }
});

module.exports = mongoose.model("Listing", listingSchema);