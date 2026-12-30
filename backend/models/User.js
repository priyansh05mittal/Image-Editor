const mongoose = require("mongoose");
module.exports = mongoose.model("User", new mongoose.Schema({
  username: { type: String, unique: true, required: true, minlength: 5, maxlength: 20 },
  password: { type: String, required: true } // stored as salt:hash
}));
