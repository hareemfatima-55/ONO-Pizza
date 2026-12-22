import mongoose from "mongoose";

// Express is one long-running process, so we connect once at startup
// and every request reuses that connection.
export default async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Please add MONGODB_URI to server/.env");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}
