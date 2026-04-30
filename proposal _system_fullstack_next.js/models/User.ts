import mongoose, { Schema, model, Model, models, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  designation:string;
  password:string;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, 
    designation: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);
const User: Model<IUser> = models.User || model<IUser>("User", userSchema);
export default User;
