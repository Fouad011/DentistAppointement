// db.js (ESM)
import mongoose from "mongoose";

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env: ${name}`);
  return v;
}

function buildAtlasUri() {
  const USER = requiredEnv("MONGO_USER");
  const PASS = encodeURIComponent(requiredEnv("MONGO_PASS"));
  const HOST = requiredEnv("MONGO_HOST");
  const DB   = requiredEnv("MONGO_DB");
  const PARAMS = process.env.MONGO_PARAMS || "retryWrites=true&w=majority&appName=DentistApp&family=4";
  return `mongodb+srv://${USER}:${PASS}@${HOST}/${DB}?${PARAMS}`;
}

const MONGO_URI = buildAtlasUri();

export async function connectDB({ log = true } = {}) {
  mongoose.set("strictQuery", true);

  if (log) {
    mongoose.connection.on("connected", () => console.log("Mongo connected"));
    mongoose.connection.on("disconnected", () => console.log("Mongo disconnected"));
  }
  mongoose.connection.on("error", (err) => console.error("Mongo error:", err?.message || err));

  await mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
  });

  return mongoose;
}

export async function closeDB() {
  return mongoose.connection.close();
}

export default connectDB;
