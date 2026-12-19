import "./config/env.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { router } from "./routes/auth.js";
import { dataRouter } from "./routes/data.js";
import { auth } from "./middleware/authMiddleware.js";
import { globalErrorHandler } from "./middleware/errorHandler.js";

const app = express();
const corsSetup = {
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "DELETE", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
app.use(cors(corsSetup));
app.use(express.json());
app.use(cookieParser());
app.use(router);
app.use(dataRouter); //καινούριο για το upload files endpoint
app.use(globalErrorHandler); //χρήση του globalErrorHandler για τα σφάλματα

app.get("/api/me", auth, (req, res) => {
  res.json({ userId: req.user.userId }); //πρέπει να δω λίγο τα πεδία που πρέπει να βάλω εάν είναι σωστά
});
app.use((err, req, res, next) => {
  console.log(err);
  res.status(500).json({ error: "Σφάλμα server" });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server runing on port ${PORT}`);
});
