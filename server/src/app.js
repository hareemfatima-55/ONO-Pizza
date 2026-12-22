import express from "express";
import compression from "compression";
import cookieParser from "cookie-parser";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import apiRoutes from "./routes/index.js";

const clientDist = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../client/dist",
);

// These folders have a content hash in every file name, so a file never changes
const hashedFolders = ["assets", "optimized"].map(
  (folder) => path.join(clientDist, folder) + path.sep,
);

function cacheHeaders(res, file) {
  if (hashedFolders.some((folder) => file.startsWith(folder))) {
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  } else if (file.startsWith(path.join(clientDist, "images") + path.sep)) {
    res.setHeader("Cache-Control", "public, max-age=86400");
  }
}

export default function createApp() {
  const app = express();

  app.use(compression()); // send text as gzip/brotli
  app.use(express.json());
  app.use(cookieParser(process.env.ADMIN_SESSION_SECRET));

  app.use("/api", apiRoutes);
  app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

  // Production: Express also serves the built React app
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { setHeaders: cacheHeaders }));
    app.use((req, res, next) => {
      // Page addresses get the app; a missing file is a real 404
      if (req.method !== "GET" || path.extname(req.path)) return next();
      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  // Bad JSON and other unexpected errors
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(err.status || 500).json({ message: "Request failed" });
  });

  return app;
}
