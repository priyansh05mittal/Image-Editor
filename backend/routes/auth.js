const { scryptSync, randomBytes, timingSafeEqual } = require("crypto");
const router = require("express").Router();
const User = require("../models/User");

const valid = (v, max) => typeof v === "string" && v.length >= 5 && v.length <= max;
const hash = password => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
};
const matches = (password, stored = "") => {
  const [salt, key] = stored.split(":");
  return Boolean(key) && timingSafeEqual(Buffer.from(key, "hex"), scryptSync(password, salt, 64));
};
// check the input and handle server errors in one place
const route = handler => async (req, res) => {
  const { username, password } = req.body || {};
  if (!valid(username, 20) || !valid(password, 15))
    return res.status(400).json({ message: "Username needs 5–20 characters and password 5–15." });
  try {
    await handler(req.body, res);
  } catch (err) {
    if (err.code === 11000) return res.json({ message: "User already exists!" });
    res.status(500).json({ message: "Server error" });
  }
};
router.post("/signup", route(async ({ username, password }, res) => {
  await User.create({ username, password: hash(password) });
  res.json({ message: "Signup successful!" });
}));
router.post("/login", route(async ({ username, password }, res) => {
  const user = await User.findOne({ username });
  if (matches(password, user?.password)) return res.json({ message: "Login successful!" });
  res.status(401).json({ message: "Invalid credentials!" });
}));
router.post("/change-password", route(async ({ username, password, newPassword }, res) => {
  if (!valid(newPassword, 15)) return res.status(400).json({ message: "New password needs 5–15 characters." });
  const user = await User.findOne({ username });
  if (!matches(password, user?.password)) return res.status(401).json({ message: "Current password is wrong." });
  user.password = hash(newPassword);
  await user.save();
  res.json({ message: "Password changed." });
}));
module.exports = router;
