const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/NotesRoutes");

const app = express();

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

// ✅ CORS — PRODUCTION + LOCAL BOTH WORK
const allowedOrigins = [
  "http://localhost:5173", // local React dev
  "https://digital-notes-application-8jj7-2xkjfpokr.vercel.app", // Vercel frontend
];

// Always use CORS middleware **before** routes
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (e.g. Postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ✅ Explicitly handle OPTIONS (preflight) requests
app.options("*", cors());

// ✅ JSON Middleware
app.use(express.json());

// ✅ Routes
app.get("/", (req, res) => {
  res.send("✅ NoteIt backend is running!");
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

// ✅ Error Handler for CORS Rejection
app.use((err, req, res, next) => {
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "CORS blocked this request" });
  }
  next(err);
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
