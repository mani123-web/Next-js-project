"use server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
export async function getUsers() {
  try {
    await connectDB();
    const users = await User.find().lean();
    return JSON.parse(JSON.stringify(users));
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error("something went wrong to fetch user");
  }
}

export async function addUser(
  userData: { name: string; email: string; designation: string },
) {
  try {

    await connectDB();
    const user = await User.create(userData);
    //revalidatePath("/users");
    return JSON.parse(JSON.stringify(user));
  } catch (error) {
    console.error("Error adding user:", error);
    throw error;
  }
}
export async function deleteUser(id: string) {
  try {

    await connectDB();
    await User.findByIdAndDelete(id);
   // revalidatePath("/users");
    return { success: true };
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
}
export async function updateUser(
  id: string,
  updatedData: { name?: string; email?: string; role?: "admin" | "user" }
) {
  try {

      await connectDB();
      const updated = await User.findByIdAndUpdate(id, updatedData, {
        new: true,
        runValidators: true, 
      });

      if (!updated) {
        throw new Error("User not found"); 
      }

      return JSON.parse(JSON.stringify(updated));
  } catch (error) {
    console.error("Error updating user:", error);
    throw error;
  }
}