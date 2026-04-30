import { connectDB } from "@/lib/db";
import Loginpage from "./login-form/page";
import DashboardPage from "./dashboard/page";
await connectDB();
export default function Home() {
  return (
  <div >
    Hlo 
    </div>
  );
}
