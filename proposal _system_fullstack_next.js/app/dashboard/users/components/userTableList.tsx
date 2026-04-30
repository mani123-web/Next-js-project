import { getUsers } from "@/app/actions/user.actions";
import CommonTable from "@/components/common-table";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Link from "next/link";

type UserType = {
  name: string;
  email: string;
  designation: string;
};
const columns: {
  header: string;
  accessor: keyof UserType | ((row: UserType) => React.ReactNode);
}[] = [
  { header: "Name", accessor: "name" },
  { header: "Email", accessor: "email" },
  {
    header: "Role",
    accessor: (row: UserType) => (
      <span className="inline-flex rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-600">
        {row.designation}
      </span>
    ),
  },
];

// hardcore data
/*
const data: User[] = [
  {
    name: "Mani",
    email: "mani@gmail.com",
    role: "Full Stack SDE",
  },
  {
    name: "John",
    email: "john@example.com",
    role: "Backend Dev",
  },
];
*/

export default async function UserListTable() {
  await connectDB();
  const data = await getUsers();
  return (
    <div className="min-h-screen bg-blue-200 space-y-5">
      <h1 className="text-xl font-semibold mb-4  ">User List</h1>
      <div className="m-10 p-3">
        <CommonTable columns={columns} data={data} />
      </div>

      <Link
        href="/"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Go to Home
      </Link>
    </div>
  );
}
