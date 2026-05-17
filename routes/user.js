const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware");
const userController = require("../controllers/user");

// HOME
router.get("/", (req, res) => {
  res.redirect("/listings");
});

// SIGNUP
router.get("/signup", userController.renderSignupForm);
router.post("/signup", wrapAsync(userController.signup));

// LOGIN
router.get("/login", userController.renderLoginForm);

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    usernameField: "email",
    failureRedirect: "/login",
    failureFlash: true
  }),
  userController.login   // ✅ redirect yaha se hoga (conflict hata diya)
);

// LOGOUT
router.get("/logout", userController.logout);

module.exports = router;