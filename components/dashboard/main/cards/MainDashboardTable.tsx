import React from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHead,
  TableRow
} from '@/components/ui/table';
import {
  PaginationState,
  createColumnHelper,
  useReactTable,
  ColumnFiltersState,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender
} from '@tanstack/react-table';
import { Edit } from 'lucide-react';
import CardMenu from '@/components/card/ItemCardMenu';
import ItemCardMenu from '@/components/card/ItemCardMenu';

type RowObj = {
  id: string;
  title_name: string;
  categories: {
    name: string;
  };
  plu_no: string;
  description: string;
  price: number;
  created_at: string;
};

function CheckTable(props: { tableData: any }) {
  const { tableData } = props;

  // State for handling loading status and column filters
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [data, setData] = React.useState<RowObj[]>([]); // Start with empty data array
  const [loading, setLoading] = React.useState(true); // Loading state

  const columns = React.useMemo(
    () => [
      columnHelper.accessor('title_name', {
        header: 'Title Name',
        cell: (info) => <p>{info.getValue()}</p>
      }),
      columnHelper.accessor('categories.name', {
        header: 'Category',
        cell: (info) => <p>{info.getValue()}</p>
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        cell: (info) => <p>{info.getValue()}</p>
      }),
      columnHelper.accessor('price', {
        header: 'Price',
        cell: (info) => <p>${info.getValue()}</p>
      }),
      columnHelper.accessor('created_at', {
        header: 'Created at',
        cell: (info) => (
          <p>
            {new Date(info.getValue())
              .toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur' })
              .toString()}
          </p>
        )
      }),
      columnHelper.accessor('id', {
        header: '',
        // cell: (info) => <div><Edit size={16}/></div>,
        cell: (info) => <ItemCardMenu vertical={true} itemId={info.getValue()} itemName={info.row.original.title_name} />
      })
    ],
    []
  );

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 11
  });

  const table = useReactTable({
    data,
    columns,
    state: {
      columnFilters,
      globalFilter,
      pagination
    },
    onPaginationChange: setPagination,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    debugTable: true
  });

  React.useEffect(() => {
    // Handle loading state and safely parse tableData
    if (tableData) {
      // Set data after validating it
      setData(Array.isArray(tableData) ? tableData : [tableData]);
      setLoading(false); // Once data is loaded, update loading state
    } else {
      // If tableData is undefined or null, ensure it remains empty and loading
      setData([]);
      setLoading(true);
    }
  }, [tableData]);

  if (loading) {
    return (
      <Card className="h-full w-full border-zinc-200 p-0 dark:border-zinc-800 lg:overflow-auto">
        <div>Loading...</div>
      </Card>
    );
  }

  return (
    <Card className="h-full w-full border-zinc-200 p-0 dark:border-zinc-800 sm:overflow-auto">
      <div className="overflow-x-scroll">
        <Table className="w-full">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeader
              key={headerGroup.id}
              className="border-b-[1px] border-zinc-200 p-6 dark:border-zinc-800"
            >
              <tr className="dark:border-zinc-800">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    onClick={header.column.getToggleSortingHandler()}
                    className="cursor-pointer border-zinc-200 pl-5 pr-4 pt-2 text-zinc-500 dark:text-zinc-400 dark:border-zinc-800"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </TableHead>
                ))}
              </tr>
            </TableHeader>
          ))}
          <TableBody>
            {table
              .getRowModel()
              .rows.slice(0, 7)
              .map((row) => (
                <TableRow key={row.id} className="px-6 dark:hover:bg-gray-900">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="w-max border-b-[1px] text-sm font-medium text-zinc-900 dark:text-white border-zinc-200 py-5 pl-5 pr-4 dark:border-white/10"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* Pagination */}
        <div className="mt-0 flex h-20 w-full items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Showing 6 rows per page
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="flex items-center justify-center rounded-lg bg-transparent p-2 text-lg text-zinc-950 transition duration-200 hover:bg-transparent dark:text-white dark:hover:bg-transparent"
            >
              <MdChevronLeft />
            </Button>
            <Button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="flex min-w-[34px] items-center justify-center rounded-lg bg-transparent p-2 text-lg text-zinc-950 transition duration-200 hover:bg-transparent dark:text-white dark:hover:bg-transparent"
            >
              <MdChevronRight />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default CheckTable;

const columnHelper = createColumnHelper<RowObj>();
