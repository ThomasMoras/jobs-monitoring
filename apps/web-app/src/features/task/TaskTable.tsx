import {
  createColumnHelper,
  useReactTable,
  getCoreRowModel,
  flexRender,
  type SortingState,
  getSortedRowModel,
} from "@tanstack/react-table";
import DATA, { type Task } from "./data";
import { useState } from "react";
import { FaSort } from "react-icons/fa";

const columnHelper = createColumnHelper<Task>();

const columns = [
  columnHelper.accessor("task", {
    id: "task",
    cell: (info) => info.getValue(),
    sortingFn: "alphanumeric",
  }),
  columnHelper.accessor("due", {
    header: () => <span>Due</span>,
    cell: (info) => {
      const date = info.getValue();
      return date ? date.toLocaleDateString() : "";
    },
  }),
  columnHelper.accessor("status", {
    id: "status-display",
    header: "Status",
    cell: (info) => {
      const status = info.getValue();
      if (!status) return "No status";
      return <span>{status.name}</span>;
    },
  }),
  columnHelper.accessor("notes", {
    header: "Notes",
    cell: (info) => info.getValue(),
  }),
];

const TaskTable = () => {
  const [data, setData] = useState<Task[]>(DATA);
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
  });

  return (
    <table className="table table-zebra">
      <thead>
        {table.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <th
                key={header.id}
                className="cursor-pointer"
                onClick={header.column.getToggleSortingHandler()}
              >
                <span className="flex flex-row">
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                  {{
                    asc: " ▲",
                    desc: " ▼",
                    false: (
                      <span className="pl-1 pt-1">
                        <FaSort />
                      </span>
                    ),
                  }[header.column.getIsSorted() as string] ?? null}
                </span>
              </th>
            ))}
          </tr>
        ))}
      </thead>
      {
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      }
    </table>
  );
};

export default TaskTable;
