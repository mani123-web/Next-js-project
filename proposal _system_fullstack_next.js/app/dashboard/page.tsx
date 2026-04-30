import { connectDB } from "@/lib/db";
await connectDB();
export default function DashboardPage() {
  return (
    <div>
    <div className="flex min-h-screen bg-blue-200 my-1">
      <main className="flex-1 p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">Welcome back manikant</h1>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-xl shadow hover:shadow-xl transition">
            <p className="text-gray-500">Customers</p>
            <h2 className="text-2xl font-bold mt-2">102,890</h2>
            <span className="text-green-500 text-sm">+40%</span>
          </div>

          <div className="bg-white p-5 rounded-xl shadow hover:shadow-xl transition">
            <p className="text-gray-500">Revenue</p>
            <h2 className="text-2xl font-bold mt-2">$56,562</h2>
            <span className="text-green-500 text-sm">+25%</span>
          </div>

          <div className="bg-white p-5 rounded-xl shadow hover:shadow-xl transition">
            <p className="text-gray-500">Conversion</p>
            <h2 className="text-2xl font-bold mt-2">12.08%</h2>
            <span className="text-red-500 text-sm">-12%</span>
          </div>

          <div className="bg-white p-5 rounded-xl shadow hover:shadow-xl transition">
            <p className="text-gray-500">Deals</p>
            <h2 className="text-2xl font-bold mt-2">2,543</h2>
            <span className="text-green-500 text-sm">+19%</span>
          </div>
        </div>
      </main>
    </div>
    </div>
  );
}
