"use client";
import CommonTable from "@/components/common-table";
import Link from "next/link";
import { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
type Form = {
  id: number;
  formName: string;
  createdAt: string;
  updatedAt: string;
  status: string;
};

type Column<T> = {
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
};

const columns: Column<Form>[] = [
  { header: "Form Name", accessor: "formName" },
  { header: "Created At", accessor: "createdAt" },
  { header: "Updated At", accessor: "updatedAt" },
  { header: "Status", accessor: "status" },

  {
    header: "Action",
    accessor: (row: Form) => (
      <div className="flex items-center gap-2">
        <button
          onClick={() => console.log("edit", row.id)}
          className="text-blue-500"
        >
          {" "}
          <Pencil size={13} className="text-blue-600" />
        </button>
        <button
          onClick={() => console.log("delete", row.id)}
          className="text-red-500"
        >
          <Trash2 size={13} className="text-red-600" />
        </button>
      </div>
    ),
  },
];

const mockForms: Form[] = [
  {
    id: 1,
    formName: "Contact Form",
    status: "Active",
    createdAt: "2026-01-10",
    updatedAt: "2026-02-15",
  },
  {
    id: 2,
    formName: "Feedback Form",
    status: "Draft",
    createdAt: "2026-03-01",
    updatedAt: "2026-03-20",
  },
  {
    id: 3,
    formName: "Survey Form",
    status: "Active",
    createdAt: "2026-04-05",
    updatedAt: "2026-04-18",
  },
];

export default function FormBuilderList() {
  return (
    <div className="min-h-screen bg-blue-200 ">
      <h1 className="text-xl font-semibold mb-4  ">Form Builder</h1>

      <div className="m-10 p-3"> <CommonTable<Form> columns={columns} data={mockForms} /></div>
      <Link
        href="/"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Go to Home
      </Link>
    </div>
  );
}
