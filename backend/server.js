import express from "express";
import cors from "cors";
import morgan from "morgan";
import "dotenv/config";
import appointmentsRouter from "./routes/appointments.js";
import connectDB, { closeDB } from "./db.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/appointments", appointmentsRouter);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
}).catch((err) => {
  console.error("DB connect failed:", err.message);
  process.exit(1);
});

async function gracefulShutdown(signal) {
  console.log(`\nReceived ${signal}, closing server and DB connection.`);
  try {
    await closeDB();
    console.log("Mongo connection closed.");
    process.exit(0);
  } catch (err) {
    console.error("Error during DB connection close:", err);
    process.exit(1);
  }
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
