const express = require("express");
const router = express.Router();
const Listing = require("../models/listing");
const multer = require("multer");
const Razorpay = require("razorpay");

// ================= MULTER =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/images/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// ================= RAZORPAY =================
let razorpay;
try {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "test",
    key_secret: process.env.RAZORPAY_SECRET || "test"
  });
} catch {
  console.log("⚠ Razorpay not configured");
}

// ================= UTILS =================
const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


// ================= INDEX =================
router.get("/", async (req, res, next) => {
  try {
    const { search, gender, roomType, price } = req.query;

    let query = {};

    if (search && search.trim() !== "") {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { location: { $regex: safeSearch, $options: "i" } }
      ];
    }

    if (gender && gender !== "Gender") query.gender = gender;
    if (roomType && roomType !== "Room") query.roomType = roomType;
    if (price && !isNaN(price)) query.price = { $lte: Number(price) };

    const newListings = await Listing.find(query)
      .sort({ createdAt: -1 })
      .limit(6);

    const oldListings = await Listing.find({
      ...query,
      _id: { $nin: newListings.map(l => l._id) }
    });

    let listings = [...newListings, ...oldListings];

    let recommended = await Listing.find(query)
      .sort({ createdAt: -1 })
      .limit(6);

    recommended = recommended.sort(() => Math.random() - 0.5);

    res.render("listings/index", { listings, recommended });

  } catch (err) {
    next(err);
  }
});


// ================= NEW =================
router.get("/new", (req, res) => {
  res.render("listings/new");
});


// ================= CREATE =================
router.post("/", upload.array("images"), async (req, res) => {
  try {
    let data = req.body.listing;

    if (data.amenities && !Array.isArray(data.amenities)) {
      data.amenities = [data.amenities];
    }

    const newListing = new Listing(data);

    if (req.user) newListing.owner = req.user._id;

    if (req.files && req.files.length > 0) {
      newListing.images = req.files.map(file => ({
        url: "/images/" + file.filename,
        filename: file.filename
      }));
    } else {
      newListing.images = [{
        url: "https://source.unsplash.com/400x300/?hostel",
        filename: "default"
      }];
    }

    await newListing.save();

    req.flash("success", "Listing Added ✅");
    res.redirect("/listings");

  } catch {
    res.redirect("/listings");
  }
});


// ================= 🔥 EDIT =================
router.get("/:id/edit", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.redirect("/listings");

    res.render("listings/edit", { listing });

  } catch {
    res.redirect("/listings");
  }
});


// ================= 🔥 UPDATE =================
router.put("/:id", upload.array("images"), async (req, res) => {
  try {
    let data = req.body.listing;

    if (data.amenities && !Array.isArray(data.amenities)) {
      data.amenities = [data.amenities];
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) return res.redirect("/listings");

    Object.assign(listing, data);

    if (req.files && req.files.length > 0) {
      listing.images = req.files.map(file => ({
        url: "/images/" + file.filename,
        filename: file.filename
      }));
    }

    await listing.save();

    req.flash("success", "Listing Updated ✅");
    res.redirect(`/listings/${req.params.id}`);

  } catch {
    res.redirect("/listings");
  }
});


// ================= SHOW =================
router.get("/:id", async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate({ path: "reviews", populate: { path: "author" } })
      .populate("owner");

    if (!listing) return res.redirect("/listings");

    listing.views += 1;
    await listing.save();

    res.render("listings/show", { listing });

  } catch (err) {
    next(err);
  }
});


// ================= DELETE =================
router.delete("/:id", async (req, res) => {
  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.redirect("/listings");
  } catch {
    res.redirect("/listings");
  }
});

module.exports = router;