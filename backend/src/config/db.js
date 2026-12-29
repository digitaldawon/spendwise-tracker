
import mongoose from "mongoose";
import dns from "node:dns";
import { env } from "./env.js";

// DNS workaround for local development
if (env.NODE_ENV === "development") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

export default async function connectDB() {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  const connection = await mongoose.connect(
    env.MONGODB_URI,
    {
      dbName: "spendwise",
      serverSelectionTimeoutMS: 10000,
    }
  );

  console.log("MongoDB connected successfully");
  console.log(`Database: ${connection.connection.name}`);

  return connection;
}
