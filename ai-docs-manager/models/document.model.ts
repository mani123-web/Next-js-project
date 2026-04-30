import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IDocument extends MongooseDocument {
  title: string;
  fileUrl: string;
  publicId: string;
  resourceType: string;

  userId: mongoose.Types.ObjectId;
  folderId?: mongoose.Types.ObjectId | null;

  content?: string;

  size: number;
  type: string;

  createdAt: Date;
  updatedAt: Date;
  summary: string;
  //chat history type added as week6 implementation 
   chatHistory: {
    _id?: mongoose.Types.ObjectId;
    question: string;
    answer: string;
    createdAt: Date;
  }[];
  //tag typeadded as part of week 6 chat ui ,and Q/A 
   tags: string[];
}

const DocumentSchema = new Schema<IDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },

    resourceType: {
      type: String,
      required: true,
      enum: ["image", "video", "raw"],
      default: "raw",
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // 🔥 fast queries
    },

    folderId: {
      type: Schema.Types.ObjectId,
      ref: "Folder",
      default: null,
    },

    content: {
      type: String,
      default: "",
    },

    size: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      default: "",
    },
    chatHistory: [
  {
    question: String,
    answer: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
],
//add tags field to generate tas part of week 6 implementation 
tags: {
  type: [String],
  default: [],
},
  },
  {
    timestamps: true,
  },
);
DocumentSchema.index({ title: "text", content: "text",  tags: "text", });  // tags addedas part of week 6 
const DocumentModel =
  mongoose.models.Document ||
  mongoose.model<IDocument>("Document", DocumentSchema);

export default DocumentModel;
