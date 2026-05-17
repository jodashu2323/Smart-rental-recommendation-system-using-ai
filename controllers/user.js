const User = require("../models/user");

// ================= SIGNUP FORM =================
module.exports.renderSignupForm = (req, res) => {
  res.render("users/signup.ejs");
};

// ================= SIGNUP =================
module.exports.signup = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const newUser = new User({ email });

    const registeredUser = await User.register(newUser, password);

    // 🔥 FIX: await login properly
    await req.login(registeredUser, (err) => {
      if (err) return next(err);
    });

    req.flash("success", "Welcome to StayRoot 🚀");

    // ✅ FINAL REDIRECT
    return res.redirect("/listings");

  } catch (err) {
    console.log("❌ SIGNUP ERROR:", err);
    req.flash("error", err.message);
    return res.redirect("/signup");
  }
};

// ================= LOGIN FORM =================
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

// ================= LOGIN =================
module.exports.login = (req, res) => {
  req.flash("success", "Welcome back 🔥");

  // 🔥 ALWAYS redirect
  return res.redirect("/listings");
};

// ================= LOGOUT =================
module.exports.logout = (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err);

    req.flash("success", "Logged out successfully!");
    return res.redirect("/login");
  });
};