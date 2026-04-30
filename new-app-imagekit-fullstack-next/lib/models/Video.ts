import mongoose from "mongoose";

const VideoSchema = new mongoose.Schema({
  userId: String,
  url: String,
  fileName: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Video ||
  mongoose.model("Video", VideoSchema);