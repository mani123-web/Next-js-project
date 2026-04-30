import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, required: true, unique: true, index: true },
    
    password: { type: String, default: null },

    image: { type: String, default: null },
    providers: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);
export const User =
  mongoose.models.User || mongoose.model("User", UserSchema);