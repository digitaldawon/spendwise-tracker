
import mongoose from "mongoose";

import app from "./app.js";
import { env } from "./config/env.js";
import connectDB from "./config/db.js";

let server;

async function startServer() {
  try {
    await connectDB();

    server = app.listen(env.PORT, () => {
      console.log("--------------------------------");
      console.log("SpendWise Backend");
      console.log("--------------------------------");
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log("--------------------------------");
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);

  const closeDatabase = async () => {
    try {
      await mongoose.disconnect();
      process.exit(0);
    } catch (error) {
      console.error(error.message);
      process.exit(1);
    }
  };

  if (server) {
    server.close(closeDatabase);
  } else {
    await closeDatabase();
  }
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

startServer();