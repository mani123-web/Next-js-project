import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
type Column<T> = {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
};

type CommonTableProps<T> = {
  columns: Column<T>[];
  data: T[];
};

function CommonTable<T extends Record<string, any>>({
  columns,
  data,
}: CommonTableProps<T>) {
  return (
    <div className="w-full rounded-lg border bg-white shadow-sm overflow-hidden">
      <Table>
        {/* Header */}
        <TableHeader className="bg-gray-50">
          <TableRow className="hover:bg-transparent">
            {columns.map((col) => (
              <TableHead
                key={col.header}
                className="text-gray-700 font-semibold"
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        {/* Body */}
        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow key={rowIndex} className="hover:bg-gray-50 transition">
              {columns.map((col) => {
                const value =
                  typeof col.accessor === "function"
                    ? col.accessor(row)
                    : row[col.accessor];

                return (
                  <TableCell key={col.header} className="text-gray-700">
                    {value}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default CommonTable;