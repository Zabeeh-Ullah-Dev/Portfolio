import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: [".env", "../.env"] });
mongoose.set("bufferCommands", false);
export const connect = () =>
  mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/orbit",
    { serverSelectionTimeoutMS: 3500 },
  );
