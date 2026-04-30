import Image from "next/image";
import AddEmployess from "./components/AddEmployess";
import ShowEmployees from "./components/ShowEmployees";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Employee Management System
          </h1>
          <p className="text-gray-500 mt-1">
            Add and manage employees efficiently
          </p>
        </div>
 <div className="bg-white rounded-2xl shadow-md p-4">
            <AddEmployess />
          </div>
         < div className="bg-white rounded-2xl shadow-md p-4">
            <ShowEmployees />
          </div>
        {/* Content Grid */}
      </div>
    </main>
  );
}