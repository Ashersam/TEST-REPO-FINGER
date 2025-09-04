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
  ArchiveX,
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  Grid2x2X,
  LoaderCircle,
  TicketX
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getTransactionsQueriesSWR_InfiniteScroll,
  getTransactionsQueriesSWR_length
} from '@/supabase/queries/transactionsQueriesSWR';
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
import { TransactionDetailPopup } from './transactionDetailPopup';
import moment from 'moment';
import { createClient } from '@/utils/supabase/client';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { ConfirmationModal } from '@/components/confirmationModal';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function ViewTransactionRecordsMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);
  const [outletId, setOutletId] = React.useState(
    localStorage.getItem('selectedOutletId') || null
  );

  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 2)),
    to: new Date()
  });

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const { transactionsLength, refreshTransactionsLength } =
    getTransactionsQueriesSWR_length(
      companySchemaData?.company_schema,
      outletId,
      dateRange
    );
  const {
    transactionsData: transactionsData_lazyLoad,
    refreshTransactions: refreshTransactions_lazyLoad,
    loading: transactionsLoading_lazyLoad,
    loadMore: loadMoreTransactions_lazyLoad
  } = getTransactionsQueriesSWR_InfiniteScroll(
    companySchemaData?.company_schema,
    outletId,
    dateRange
  );

  const {
    outletsData,
    refreshOutlets,
    loading: outletsLoading,
    error: outletsError
  } = getOutletsQueriesSWR(companySchemaData?.company_schema);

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
    if (isBottom && !transactionsLoading_lazyLoad) {
      loadMoreTransactions_lazyLoad && loadMoreTransactions_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, transactionsLoading_lazyLoad, loadMoreTransactions_lazyLoad]);

  const modalDisclosure = useDisclosure();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);

  const handleOpenModal_details = (itemId: string) => {
    setSelectedItemId(itemId);
    modalDisclosure.onOpen();
  };

  const handleOpenModal_setPaid = (itemId: string, itemName: string) => {
    setSelectedItemId(itemId);
    setSelectedItemName(itemName);
    modalDisclosure1.onOpen();
  };

  const supabase = createClient();

  const handleCloseTransaction = async (id: any) => {
    try {
      const { error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('transactions')
        .update({ 
          status: 'Voided', 
          completed_at: new Date().toISOString() })
        .eq('transaction_id', id);

      if (error) throw error;
      refreshTransactions_lazyLoad();
    } catch (error) {
      console.error('Error update transaction:', error);
    }
  };

  const modalDisclosure1 = useDisclosure();

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {outletsLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg ">
              <div className="font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                Please select an outlet to view the transactions.
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full md:w-[200px] justify-between"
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
                <DateRangePicker
                  onUpdate={(values) => setDateRange(values.range)}
                  initialDateFrom={new Date().toISOString().split('T')[0]}
                  initialDateTo={new Date().toISOString().split('T')[0]}
                  align="center"
                  locale="en-GB"
                  showCompare={false}
                />
              </div>
            </div>
            {!outletId ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <div className="font-medium text-zinc-500">
                  Please select an outlet
                </div>
              </div>
            ) : // display error message if empty // loading if loading
            !transactionsData_lazyLoad && transactionsLoading_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {transactionsLength ? (
                  <div className="font-medium text-zinc-500 dark:text-zinc-200">
                    Total - {transactionsLength} transactions -{' '}
                    {
                      outletsData?.find((outlet) => outlet.id === outletId)
                        ?.name
                    }
                  </div>
                ) : null}
                {transactionsLength > 0 ? (
                  <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                    <Table
                      aria-label="Items Data"
                      bottomContent={
                        <>
                          {!transactionsData_lazyLoad?.length && (
                            <div className="px-2 font-medium flex flex-row gap-2">
                              No transactions
                            </div>
                          )}
                          {loadMoreTransactions_lazyLoad ? (
                            <Skeleton className="h-10 rounded-md" />
                          ) : (
                            <></>
                            // <div className="px-3 font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                            //   Total - {transactionsData_lazyLoad?.length} transactions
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
                        <TableColumn>Transactions</TableColumn>
                        <TableColumn align="center">Table</TableColumn>
                        <TableColumn align="center">Status</TableColumn>
                        <TableColumn align="center">Order created</TableColumn>
                        <TableColumn align="end">Actions</TableColumn>
                      </TableHeader>
                      <TableBody>
                        <>
                          {transactionsData_lazyLoad?.map((item) => (
                            <TableRow key={item.transaction_id}>
                              <TableCell className="transition-all rounded-lg">
                                <div
                                  onClick={() =>
                                    handleOpenModal_details(item.transaction_id)
                                  }
                                  className="hover:text-primary cursor-pointer"
                                >
                                  <div className="font-bold text-md">
                                    {item.invoice_number}
                                  </div>
                                  {/* <div className="font-light text-sm text-zinc-400">
                                {item.description}
                              </div> */}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  className="capitalize"
                                  color={'default'}
                                  size="sm"
                                  variant="flat"
                                >
                                  {item.table_number}
                                </Chip>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  className="capitalize"
                                  color={
                                    item.status === 'Paid'
                                      ? 'success'
                                      : 'warning'
                                  }
                                  size="sm"
                                  variant="flat"
                                >
                                  {item.status}
                                </Chip>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  className="capitalize"
                                  color={'default'}
                                  size="sm"
                                  variant="flat"
                                >
                                  {item.created_at
                                    ? moment
                                        .utc(item?.created_at)
                                        .local()
                                        .format('DD MMM YYYY hh:mm A')
                                    : 'No time recorded'}
                                </Chip>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-row justify-end">
                                  <Tooltip
                                    content="Click to close current order"
                                    showArrow={true}
                                  >
                                    <Button
                                      size="icon"
                                      disabled={item.status !== 'Unpaid'}
                                      className="bg-transparent hover:bg-muted"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setIsVisible(!isVisible);
                                        handleOpenModal_setPaid(
                                          item.transaction_id,
                                          item.invoice_number
                                        );
                                      }}
                                    >
                                      <TicketX className="text-destructive" />
                                    </Button>
                                  </Tooltip>
                                  {/* <TableCardMenu
                                  vertical={true}
                                  itemId={item.id}
                                  itemName={item.name}
                                /> */}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </>
                      </TableBody>
                    </Table>

                    {selectedItemId && (
                      <TransactionDetailPopup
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
                          selectedItemId && handleCloseTransaction(selectedItemId)
                        }
                        cancelFunction={modalDisclosure1.onOpenChange}
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full h-[200px] gap-2">
                    <Grid2x2X />
                    <p>No transactions available</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </DashboardLayout>
    </>
  );
}
