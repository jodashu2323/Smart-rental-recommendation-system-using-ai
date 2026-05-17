const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// ⚠️ IMPORTANT FIX
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },

  // 🔥 OPTIONAL (AI features)
  lastSearch: {
    type: String,
    default: ""
  },

  budget: {
    type: Number,
    default: 0
  },

  preferences: {
    type: [String],
    default: []
  }
});

// ✅ YE LINE SABSE IMPORTANT HAI
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);