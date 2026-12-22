import "dotenv/config";
import createApp from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

try {
  if (!process.env.ADMIN_SESSION_SECRET) {
    throw new Error("Please add ADMIN_SESSION_SECRET to server/.env");
  }
  await connectDB();
  createApp().listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}
