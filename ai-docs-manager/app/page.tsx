// /app/page.tsx

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession();

  // ❌ not logged in → login page
  if (!session) {
    redirect("/login");
  }

  // ✅ logged in → dashboard
  redirect("/dashboard");
}