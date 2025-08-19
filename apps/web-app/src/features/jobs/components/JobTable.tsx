import { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState,
  createColumnHelper,
  getPaginationRowModel,
  type PaginationState,
} from "@tanstack/react-table";
import { mockJobs } from "../../../constants/jobsData";
import { type Job } from "../../../types/job";
import { FaSort } from "react-icons/fa";
import { FaSortDown } from "react-icons/fa";
import { FaSortUp } from "react-icons/fa";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
// const jobHeaders = Object.keys(jobSchema.shape) as (keyof Job)[];

export default function JobTable() {
  const [data, setData] = useState<Job[]>(mockJobs);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const columnHelper = createColumnHelper<Job>();
  const columns = [
    columnHelper.accessor("title", {
      id: "title",
      cell: (info) => info.getValue(),
      sortingFn: "alphanumeric",
    }),
    columnHelper.accessor("company", {
      id: "company",
      cell: (info) => info.getValue(),
      sortingFn: "alphanumeric",
    }),
    columnHelper.accessor("description", {
      id: "description",
      cell: (info) => info.getValue(),
      sortingFn: "alphanumeric",
    }),
    columnHelper.accessor("type", {
      id: "type",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("stack", {
      id: "stack",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("contactMail", {
      id: "contactMail",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("jobUrl", {
      id: "jobUrl",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("apply", {
      id: "apply",
      cell: (info) => {
        const date = info.getValue();
        return date ? date.toLocaleDateString() : "";
      },
    }),
  ];

  /*   const columns = jobHeaders.map((field) => ({
    accessorKey: field,
    header: String(field).charAt(0).toUpperCase() + String(field).slice(1),
  }));
 */
  function addRow() {
    alert("toto");
  }

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    meta: {
      addRow: addRow,
    },
    enableSorting: true,
    columnResizeMode: "onChange",
  });

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="cursor-pointer justify-items-center"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <span className="flex flex-row gap-3">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      <span className="pl-1 pt-1">
                        {{
                          asc: <FaSortUp />,
                          desc: <FaSortDown />,
                          false: <FaSort />,
                        }[header.column.getIsSorted() as string] ?? null}
                      </span>
                    </span>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-center items-center gap-4 mt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {"<"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {">"}
        </Button>
        <span className="flex items-center gap-1">
          <div>Page</div>
          <strong>
            {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount().toLocaleString()}
          </strong>
        </span>

        <Select
          value={table.getState().pagination.pageSize.toString()}
          onValueChange={(e) => table.setPageSize(Number(e))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={pagination.pageSize} />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 30, 40, 50].map((pageSize) => (
              <SelectItem key={pageSize} value={pageSize.toString()}>
                {pageSize}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
