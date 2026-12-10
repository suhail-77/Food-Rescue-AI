import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error("Startup failed: MONGO_URI is required.");
  process.exit(1);
}

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 16) {
  console.error("Startup failed: SESSION_SECRET must be set (min 16 characters).");
  process.exit(1);
}

let server;

connectDB().then(() => {
  server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});

const shutdown = async (signal) => {
  console.log(`Received ${signal}, shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
