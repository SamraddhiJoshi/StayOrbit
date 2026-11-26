if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const User = require("../models/user.js");

const DB_URL =
  process.env.ATLASDB_URL ||
  process.env.MONGO_URL ||
  "mongodb://127.0.0.1:27017/wanderlust";

const TARGET_USERNAME = "stayorbit_host";

async function resetHostPassword(dbUrl = DB_URL) {
  const newPassword = process.env.SEED_HOST_PASSWORD;

  if (!newPassword || newPassword.trim() === "") {
    throw new Error(
      "SEED_HOST_PASSWORD is not set in .env. Please define SEED_HOST_PASSWORD before running this script.",
    );
  }

  await mongoose.connect(dbUrl);
  console.log("Connected to MongoDB.");

  try {
    const user = await User.findOne({ username: TARGET_USERNAME });

    if (!user) {
      throw new Error(
        `User "${TARGET_USERNAME}" does not exist in the database. Run "node init/seedListings.js" first.`,
      );
    }

    await user.setPassword(newPassword);
    await user.save();

    console.log(
      `Password reset succeeded for user "${TARGET_USERNAME}". Existing listings and other accounts were not modified.`,
    );
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

if (require.main === module) {
  resetHostPassword().catch((err) => {
    console.error("Password reset failed:", err.message);
    process.exitCode = 1;
  });
}

module.exports = { resetHostPassword };
