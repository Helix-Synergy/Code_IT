const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected successfully");
}
module.exports = connectDB;
