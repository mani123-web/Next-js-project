import { getSession } from "@/lib/getSession";
import UserMenu from "@/components/UserMenu";

export default async function Dashboard() {
  const session = await getSession();

  return (
    <div className="p-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <UserMenu user={session.user!} />
      </div>

      <p className="mt-4">Welcome to protected dashboard 🚀</p>
    </div>
  );
}