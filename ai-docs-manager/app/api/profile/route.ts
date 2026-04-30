import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/db";
import { User } from "@/models/user.model";
import bcrypt from "bcryptjs";
export async function PATCH(req: Request){
    try{
        await connectDB();
        const session = await getServerSession(authOptions);
        if(!session?.user?.email){
            return NextResponse.json({error:"Unauthorized"},{status:401});
        }
        const body = await req.json();
        const { name, image, password } = body;
        const updateData: any = {};
        if (name) updateData.name = name;
    if (image) updateData.image = image;
// 🔐 Password update (hashed)
     if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }
      const updatedUser = await User.findOneAndUpdate(
      { email: session.user.email },
      { $set: updateData },
      { new: true }
    );
      return NextResponse.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
    }
    catch(error){
        return NextResponse.json(
            {error:"failed to update profile"},
            {status:500}
        );
    }
}