/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import {
  Chip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure
} from '@heroui/react';
import {
  Boxes,
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  LoaderCircle,
  TicketX
} from 'lucide-react';
import Link from 'next/link';
import ItemCardMenu from '@/components/card/ItemCardMenu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import {
  getTablesQueriesSWR,
  getTablesQueriesSWR_InfiniteScroll,
  getTablesQueriesSWR_length
} from '@/supabase/queries/tablesQueriesSWR';
import { getOutletsQueriesSWR } from '@/supabase/queries/outletsQueriesSWR';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import React from 'react';
import { cn } from '@/lib/utils';
import TableCardMenu from '@/components/card/TableCardMenu';
import { TableDetailPopup } from './tableDetailPopup';
import { getTransactionByTableQueriesSWR } from '@/supabase/queries/transactionsQueriesSWR';
import moment from 'moment';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function TableMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);
  const [outletId, setOutletId] = React.useState(
    localStorage.getItem('selectedOutletId') || null
  );

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const {
    tablesLength,
    refreshTablesLength,
    error: modifiersLengthError,
    loading: tablesLoading
  } = getTablesQueriesSWR_length(companySchemaData?.company_schema, outletId);
  const {
    tablesData: tablesData_lazyLoad,
    refreshTables: refreshTables_lazyLoad,
    loading: tablesLoading_lazyLoad,
    loadMore: loadMoreTables_lazyLoad
  } = getTablesQueriesSWR_InfiniteScroll(
    companySchemaData?.company_schema,
    outletId
  );

  const {
    outletsData,
    refreshOutlets,
    loading: outletsLoading,
    error: outletsError
  } = getOutletsQueriesSWR(companySchemaData?.company_schema);

  // const { transactionByTableData, refreshTransactionByTable, loading, error } =
  //   getTransactionByTableQueriesSWR(
  //     companySchemaData?.company_schema,
  //     'tableId'
  //   );

  const { tablesData, refreshTables, loading } = getTablesQueriesSWR(
    companySchemaData?.company_schema
  );

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [isBottom, setIsBottom] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 100
      ) {
        setIsBottom(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isBottom && !tablesLoading_lazyLoad) {
      loadMoreTables_lazyLoad && loadMoreTables_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, tablesLoading_lazyLoad, loadMoreTables_lazyLoad]);

  const modalDisclosure = useDisclosure();
  const modalDisclosure1 = useDisclosure();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);

  const handleOpenModal = (itemId: string) => {
    setSelectedItemId(itemId);
    modalDisclosure.onOpen();
  };

  const supabase = createClient();
  const handleVisibilityChange = async (
    itemId: string,
    newVisibility: boolean
  ) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData?.company_schema)
        .from('tables')
        .update({ table_active: newVisibility })
        .eq('id', itemId);

      if (error) throw error;

      refreshTables_lazyLoad();
    } catch (error) {
      alert('Error updating visibility' + JSON.stringify(error));
      console.error('Error updating visibility:', error);
    }
  };

  const handleOpenModal_setPaid = (itemId: string, itemName: string, transactionId: string) => {
    setSelectedItemId(itemId);
    setSelectedTransactionId(transactionId);
    setSelectedItemName(itemName);
    modalDisclosure1.onOpen();
  };

  const handleCloseTransaction = async (id: any) => {
    try {
      const { error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('transactions')
        .update({ status: 'Paid', completed_at: new Date().toISOString() })
        .eq('transaction_id', id);

      if (error) throw error;
      refreshTables_lazyLoad();
    } catch (error) {
      console.error('Error update transaction:', error);
    }
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {tablesLoading_lazyLoad ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary">
                  <Link href="tables/addTable">Add Table</Link>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            <div className="my-5 h-full w-full rounded-lg ">
              <div className="font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                Please select an outlet to view the tables.
              </div>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-[200px] justify-between"
                  >
                    {outletId
                      ? outletsData?.find((outlet) => outlet.id === outletId)
                          ?.name
                      : 'Select outlet...'}
                    <ChevronsUpDown className="opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput
                      placeholder="Search outlet..."
                      className="h-9"
                    />
                    <CommandList>
                      <CommandEmpty>No outlet found.</CommandEmpty>
                      <CommandGroup>
                        {outletsData?.map((outlet) => (
                          <CommandItem
                            key={outlet.id}
                            value={outlet.name}
                            onSelect={(currentValue) => {
                              setOutletId(
                                currentValue ===
                                  outletsData?.find(
                                    (outlet) => outlet.id === outletId
                                  )?.name
                                  ? ''
                                  : outletsData?.find(
                                      (outlet) => outlet.name === currentValue
                                    )?.id
                              );
                              localStorage.setItem(
                                'selectedOutletId',
                                currentValue ===
                                  outletsData?.find(
                                    (outlet) => outlet.id === outletId
                                  )?.name
                                  ? ''
                                  : outletsData?.find(
                                      (outlet) => outlet.name === currentValue
                                    )?.id
                              );
                              setOpen(false);
                            }}
                          >
                            {outlet.name}
                            <Check
                              className={cn(
                                'ml-auto',
                                outletId === outlet.id
                                  ? 'opacity-100'
                                  : 'opacity-0'
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            {!outletId ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <div className="font-medium text-zinc-500">
                  Please select an outlet
                </div>
              </div>
            ) : // display error message if empty // loading if loading
            !tablesData_lazyLoad && tablesLoading_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {tablesLength ? (
                  <div className="font-medium text-zinc-500 dark:text-zinc-200">
                    Total - {tablesLength} table -{' '}
                    {
                      outletsData?.find((outlet) => outlet.id === outletId)
                        ?.name
                    }
                  </div>
                ) : null}
                <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                  <Table
                    aria-label="Items Data"
                    bottomContent={
                      <>
                        {loadMoreTables_lazyLoad ? (
                          <Skeleton className="h-10 rounded-md" />
                        ) : (
                          <></>
                          // <div className="px-3 font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                          //   Total - {tablesData_lazyLoad?.length} tables
                          // </div>
                        )}
                      </>
                    }
                    classNames={{
                      base: 'flex gap-2'
                    }}
                    // selectedKeys={null}
                    // selectionBehavior="replace"
                    // selectionMode="multiple"
                  >
                    <TableHeader>
                      <TableColumn>Tables</TableColumn>
                      <TableColumn align="center">Occupancy</TableColumn>
                      <TableColumn align="center">Last order</TableColumn>
                      <TableColumn align="end">Actions</TableColumn>
                    </TableHeader>
                    <TableBody>
                      <>
                        {tablesData_lazyLoad?.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="transition-all rounded-lg">
                              <div
                                onClick={() => handleOpenModal(item.id)}
                                className="hover:text-primary cursor-pointer"
                              >
                                <div className="font-bold text-md">
                                  {item.table_number}
                                </div>
                                <div className="font-light text-sm text-zinc-400">
                                  {item.description}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Chip
                                className="capitalize"
                                color={
                                  !item.table_active
                                    ? 'default'
                                    : item.transactions?.[0]?.status ===
                                        'Unpaid'
                                      ? 'danger'
                                      : 'success'
                                }
                                size="sm"
                                variant="flat"
                              >
                                {!item.table_active
                                  ? 'Hidden'
                                  : item.transactions?.[0]?.status === 'Unpaid'
                                    ? 'Occupied'
                                    : 'Available'}
                              </Chip>
                            </TableCell>
                            <TableCell>
                              <Chip
                                className="capitalize"
                                color={'default'}
                                size="sm"
                                variant="flat"
                              >
                                <div>
                                  {moment(
                                    item.transactions?.[0]?.created_at
                                  ).format('D MMM YYYY h:mmA')}
                                </div>
                                <div>
                                  {item.transactions?.[0]?.invoice_number}
                                </div>
                              </Chip>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-row justify-end">
                                <Tooltip
                                  content="Click to hide from client"
                                  showArrow={true}
                                >
                                  <Toggle
                                    pressed={false}
                                    onPressedChange={() => {
                                      handleVisibilityChange(
                                        item.id,
                                        !item.table_active
                                      );
                                    }}
                                  >
                                    {item.table_active ? (
                                      <Eye size={16} />
                                    ) : (
                                      <EyeOff
                                        size={16}
                                        className="text-destructive"
                                      />
                                    )}
                                  </Toggle>
                                </Tooltip>
                                <Tooltip
                                  content="Click to close current order"
                                  showArrow={true}
                                >
                                  <Button
                                    size="icon"
                                    disabled={item.transactions?.[0]?.status !== 'Unpaid'}
                                    className="bg-transparent hover:bg-muted"                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setIsVisible(!isVisible);
                                      handleOpenModal_setPaid(
                                        item.id,
                                        item.transactions[0].invoice_number,
                                        item.transactions[0].transaction_id
                                      );
                                    }}
                                  >
                                    <TicketX className="text-destructive" />
                                  </Button>
                                </Tooltip>
                                <TableCardMenu
                                  vertical={true}
                                  itemId={item.id}
                                  itemName={item.table_number}
                                />
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </>
                    </TableBody>
                  </Table>

                  {selectedItemId && (
                    <TableDetailPopup
                      itemId={selectedItemId}
                      isOpen={modalDisclosure.isOpen}
                      onOpenChange={modalDisclosure.onClose}
                    />
                  )}
                  {selectedItemId && (
                    <ConfirmationModal
                      title={'Close Bill - ' + selectedItemName}
                      description={
                        `Are you sure you want to close this transaction? The transaction will be set to 'Voided'`
                      }
                      isOpen={modalDisclosure1.isOpen}
                      onOpenChange={modalDisclosure1.onOpenChange}
                      confirmFunction={() =>
                        selectedTransactionId && handleCloseTransaction(selectedTransactionId)
                      }
                      cancelFunction={modalDisclosure1.onOpenChange}
                    />
                  )}
                </div>
              </>
            )}
          </div>
        )}
        {/* <div>test</div>
        <div>{JSON.stringify(tablesData_lazyLoad)}</div> */}
      </DashboardLayout>
    </>
  );
}
