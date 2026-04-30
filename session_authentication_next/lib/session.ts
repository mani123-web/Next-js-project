import { SessionOptions } from "iron-session";

export interface SessionData {
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export const sessionOptions: SessionOptions = {
  cookieName: "auth_session",
  password: process.env.SESSION_SECRET!,
  cookieOptions: {
    secure: true
  },
};