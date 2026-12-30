const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const { PORT = 3000, MONGO_URI = "mongodb://localhost:27017/imageEditor", CLIENT_ORIGIN } = process.env;
const app = express();
app.use(cors({ origin: CLIENT_ORIGIN ? CLIENT_ORIGIN.split(",") : "*" }));
app.use(express.json());
app.get("/", (req, res) => res.send("Image editor API is running"));
app.use(require("./routes/auth"));

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err));
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));