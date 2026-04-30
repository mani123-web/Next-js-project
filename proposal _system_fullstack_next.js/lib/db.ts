import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGODB_URL;

if (!MONGODB_URL) {
  throw new Error("Please define MONGODB_URL in .env");
}
const mongoUrl: string = MONGODB_URL;

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectDB() {
    try{
 if (cached.conn) {
     console.log("Using existing database connection");
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongoUrl);
  }

  cached.conn = await cached.promise;
   console.log("✅ Database connected successfully");

  return cached.conn;
    }catch(err){
 console.error("❌ Database connection error:", err);
    throw err;
    }
 
}