const express = require('express');
const router = express.Router();

// Default Credentials
const DEFAULT_USER = {
  email: "hari@gmail.com",
  password: "Hari@0103"
};

// Login Route
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (email === DEFAULT_USER.email && password === DEFAULT_USER.password) {
    // Session mein data save karein (agar express-session configured hai)
    if (req.session) {
      req.session.isLoggedIn = true;
      req.session.user = email;
    }
    return res.json({ success: true, message: "Login Successful!" });
  } else {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
});

// Logout Route
router.get('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy();
  }
  res.json({ message: "Logged out successfully" });
});

module.exports = router; // Ise export karna zaroori hai