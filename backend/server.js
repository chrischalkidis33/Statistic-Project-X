import "./config/env.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { router } from "./routes/auth.js";
import { dataRouter } from "./routes/data.js";
import { auth } from "./middleware/authMiddleware.js";
import { globalErrorHandler } from "./middleware/errorHandler.js";

const app = express();

const allowedOrigins = ["http://localhost:5173", "http://192.168.68.53:8080"];

const corsSetup = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "DELETE", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsSetup));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use(router);
app.use(dataRouter);

app.get("/api/me", auth, (req, res) => {
  res.json({ userId: req.user.userId });
});

// Error handling - πάντα μετά τα routes
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
