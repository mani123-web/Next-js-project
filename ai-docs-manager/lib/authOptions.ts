import type { AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "@/models/user.model";

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI!);
};

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_ID!,
      clientSecret: process.env.GOOGLE_SECRET!,
    }),

    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { type: "text" },
        password: { type: "password" },
      },
      async authorize(credentials) {
        await connectDB();

        if (!credentials?.email || !credentials?.password) return null;

        const user = await User.findOne({ email: credentials.email });
        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );
        if (!isValid) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async signIn({ user, account }) {
      await connectDB();

      const existingUser = await User.findOne({ email: user.email });

      if (!existingUser) {
        await User.create({
          name: user.name,
          email: user.email,
          image: user.image || "",
          providers: account?.provider ? [account.provider] : [],
        });

        return true;
      }

      if (!existingUser.providers) existingUser.providers = [];

      if (
        account?.provider &&
        !existingUser.providers.includes(account.provider)
      ) {
        existingUser.providers.push(account.provider);
        await existingUser.save();
      }

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id || token.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image; // store image in JWT
      }
      if (trigger === "update") {
        if (session?.name) token.name = session.name;
        if (session?.image) token.picture = session.image;
      }
      return token;
    },

   async session({ session }) {
  await connectDB();

  const dbUser = await User.findOne({ email: session.user?.email });

  if (session.user && dbUser) {
    session.user.name = dbUser.name;
    session.user.email = dbUser.email;
    session.user.image = dbUser.image;
  }

  return session;
}
  },

  pages: {
    signIn: "/login",
  },
};
