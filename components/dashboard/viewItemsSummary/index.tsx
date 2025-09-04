/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from '@heroui/react';
import {
  Check,
  ChevronsUpDown,
  Download,
  Grid2x2X,
  LoaderCircle
} from 'lucide-react';
import { useState } from 'react';
import currencyCodes from 'currency-codes';
import getSymbolFromCurrency from 'currency-symbol-map';
import Dinero from 'dinero.js';
import {
  getTransactionsQueriesSWR,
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
import moment from 'moment';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { getCategoryQueriesSWR } from '@/supabase/queries/categoryQueriesSWR';
import { getItemsQueriesSWR } from '@/supabase/queries/itemsQueriesSWR';
import { CSVLink, CSVDownload } from 'react-csv';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function ViewItemsSummaryMain(props: Props) {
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

  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const {
    itemsData,
    refreshItems,
    loading: itemsLoading,
    error: itemsError
  } = getItemsQueriesSWR(companySchemaData?.company_schema);

  const { transactionsLength, refreshTransactionsLength } =
    getTransactionsQueriesSWR_length(
      companySchemaData?.company_schema,
      outletId,
      dateRange
    );

  const {
    categoryData,
    refreshCategory,
    loading: categoryLoading,
    error: categoryError
  } = getCategoryQueriesSWR(companySchemaData?.company_schema);

  const {
    transactionsData,
    refreshTransactions,
    loading: transactionsLoading,
    error: transactionsError
  } = getTransactionsQueriesSWR(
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

  const salesData_byItems = [
    // Group items by their category
    ...(categoryData?.map((category) => {
      const categoryItems =
        itemsData?.filter((item) => item.category_id === category.id) || [];

      const categoryTotal = categoryItems.reduce((total, item) => {
        const itemTransactions = transactionsData?.reduce(
          (sum, transaction) => {
            const itemTransactions = transaction.transaction_items?.filter(
              (transItem) => transItem.items?.id === item.id
            );

            itemTransactions?.forEach((itemTransaction) => {
              if (transaction.status.toLowerCase() === 'paid') {
                sum.qty += itemTransaction.quantity || 0;
                sum.amount += itemTransaction.subtotal_amount || 0;
                sum.discAmount += itemTransaction.itemDiscAmount || 0;
              }
              if (
                transaction.status.toLowerCase() === 'refunded' &&
                transaction.status.toLowerCase() === 'voided'
              ) {
                sum.cancelledAmount += itemTransaction.subtotal_amount || 0;
              }
            });

            return sum;
          },
          { qty: 0, amount: 0, cancelledAmount: 0, discAmount: 0 }
        ) || { qty: 0, amount: 0, cancelledAmount: 0, discAmount: 0 };

        return total + (itemTransactions.amount || 0);
      }, 0);
      return {
        category_id: category.id,
        label: category.name || 'Uncategorized',
        amount: categoryTotal,
        discAmount: categoryItems.reduce((total, item) => {
          const itemTransactions =
            transactionsData?.reduce((sum, transaction) => {
              const itemTransactions = transaction.transaction_items?.filter(
                (transItem) => transItem.items?.id === item.id
              );
              itemTransactions?.forEach((itemTransaction) => {
                if (transaction.status.toLowerCase() === 'paid') {
                  sum += itemTransaction.itemDiscAmount || 0;
                }
              });
              return sum;
            }, 0) || 0;
          return total + itemTransactions;
        }, 0),
        type: 'bold',
        items: categoryItems.map((item) => {
          const itemTransactions = transactionsData?.reduce(
            (total, transaction) => {
              const itemTransactions = transaction.transaction_items?.filter(
                (transItem) => transItem.items?.id === item.id
              );

              itemTransactions?.forEach((itemTransaction) => {
                if (transaction.status.toLowerCase() === 'paid') {
                  total.amount =
                    (total.amount || 0) +
                    ((itemTransaction.subtotal_amount || 0));
                  total.qty =
                    (total.qty || 0) + (itemTransaction.quantity || 0);
                }
                if (
                  transaction.status.toLowerCase() === 'refunded' &&
                  transaction.status.toLowerCase() === 'voided'
                ) {
                  total.cancelledAmount =
                    (total.cancelledAmount || 0) +
                    (itemTransaction.subtotal_amount || 0);
                }
                total.discAmount =
                  (total.discAmount || 0) +
                  (itemTransaction.itemDiscAmount || 0);
              });

              return total;
            },
            { qty: 0, amount: 0, discAmount: 0, cancelledAmount: 0 }
          ) || { qty: 0, amount: 0, discAmount: 0, cancelledAmount: 0 };

          return {
            id: item?.id,
            title: `${item?.plu_no || ''} ${item?.title_name || 'Unknown Item'}`,
            qty: itemTransactions?.qty || 0,
            amount: itemTransactions?.amount || 0,
            discAmount: itemTransactions?.discAmount || 0,
            cancelledAmount: itemTransactions?.cancelledAmount || 0
          };
        })
      };
    }) || [])

    // divider row
    // { type: 'divider' }
  ];

  const salesDate_totalCategory = [
    {
      label: 'Total',
      amount: salesData_byItems.reduce(
        (sum, category) =>
          sum + ('amount' in category ? (category.amount || 0) - (category.discAmount || 0) : 0),
        0
      )
    }
  ];

  const csvData = [
    ['Items Summary Report'],
    [
      'From: ' + moment(dateRange.from).format('DD/MM/YYYY'),
      'To: ' + moment(dateRange.to).format('DD/MM/YYYY')
    ],
    [''],
    ['Company: ', companySchemaData?.title],
    ['Outlets:'],
    ...(outletsData || []).map((outlet) => [outlet.name]),
    [''],
    ['Sales Summary (Overall)'],
    ['Titles', 'Qty', 'Amounts', 'Discount'],
    ...salesData_byItems
      .map((data) =>
        data.label
          ? [
              [
                'Category: ' + data.label,
                '',
                getSymbolFromCurrency(defaultCurrency) +
                  Dinero({
                    amount: data.amount ?? 0,
                    currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`),
                getSymbolFromCurrency(defaultCurrency) +
                  Dinero({
                    amount: data.discAmount ?? 0,
                    currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
              ],
              ...(data.items?.map((item) => [
                '  ' + item.title,
                item.qty,
                getSymbolFromCurrency(defaultCurrency) +
                  Dinero({
                    amount: item.amount ?? 0,
                    currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`),
                getSymbolFromCurrency(defaultCurrency) +
                  Dinero({
                    amount: item.discAmount ?? 0,
                    currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
              ]) || []),
              ['']
            ]
          : []
      )
      .flat()
  ];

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
                Please select an outlet to view the reports.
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
                  initialDateFrom={dateRange.from}
                  initialDateTo={dateRange.to}
                  align="center"
                  locale="en-GB"
                  showCompare={false}
                />
              </div>
              {transactionsLength > 0 && (
                <div className="pb-0 pt-4">
                  <CSVLink
                    data={csvData}
                    filename={`Finger_ItemsSummaryReport_${moment(dateRange.from).format('YYYYMMDD')}${dateRange.from === dateRange.to ? '' : `_${moment(dateRange.to).format('YYYYMMDD')}`}.csv`}
                  >
                    <Button variant="outline">
                      <Download />
                      Export to CSV file
                    </Button>
                  </CSVLink>
                </div>
              )}
            </div>
            {!outletId ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <div className="font-medium text-zinc-500">
                  Please select an outlet
                </div>
              </div>
            ) : // display error message if empty // loading if loading
            !transactionsData && transactionsLoading ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {transactionsLength > 0 ? (
                  <div className="my-5 grid gap-4 w-full grid-cols-1">
                    <div>
                      <div className="font-bold pb-2">
                        The sales of each items
                      </div>
                      <Table
                        aria-label="Items Data"
                        classNames={{
                          base: 'flex gap-0'
                        }}
                        // selectedKeys={null}
                        // selectionBehavior="replace"
                        // selectionMode="multiple"
                      >
                        <TableHeader>
                          <TableColumn>Items</TableColumn>
                          <TableColumn align="center">QTY</TableColumn>
                          <TableColumn align="end">Sales Amount</TableColumn>
                          {/* <TableColumn align="end">Cancelled Amount</TableColumn> */}
                        </TableHeader>
                        <TableBody>
                          <>
                            {salesData_byItems?.map((item, index) => (
                              <React.Fragment key={index}>
                                <TableRow>
                                  <TableCell className="transition-all rounded-lg">
                                    <div className="">
                                      {'type' in item &&
                                      item.type === 'divider' ? (
                                        <div className="border-b border-gray-200 dark:border-gray-700 my-2"></div>
                                      ) : (
                                        <div
                                          className={`text-md ${
                                            'type' in item &&
                                            item.type === 'bold'
                                              ? 'font-bold'
                                              : ''
                                          }`}
                                        >
                                          {'label' in item && item.label}
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>{''}</TableCell>
                                  <TableCell>
                                    <div
                                      className={`text-md ${
                                        'type' in item && item.type === 'bold'
                                          ? 'font-bold'
                                          : ''
                                      }`}
                                    >
                                      {'amount' in item &&
                                        (item.amount || item.amount === 0) && (
                                          <>
                                            {getSymbolFromCurrency(
                                              defaultCurrency
                                            )}
                                            {Dinero({
                                              amount: item.amount,
                                              currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                          </>
                                        )}

                                      {'discAmount' in item &&
                                        (item.discAmount ||
                                          item.discAmount > 0) && (
                                          <>
                                            {' '}
                                            (-
                                            {getSymbolFromCurrency(
                                              defaultCurrency
                                            )}
                                            {Dinero({
                                              amount: item.discAmount,
                                              currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                            )
                                          </>
                                        )}
                                    </div>
                                  </TableCell>
                                  {/* <TableCell>{''}</TableCell> */}
                                </TableRow>
                                {'items' in item &&
                                !('type' in item && item.type === 'divider') ? (
                                  item.items && item.items.length > 0 ? (
                                    item.items.map(
                                      (subItem: any, itemIndex) => (
                                        <TableRow
                                          key={`${index}-item-${itemIndex}`}
                                        >
                                          <TableCell className="pl-8">
                                            {subItem.title}
                                          </TableCell>
                                          <TableCell>{subItem.qty}</TableCell>
                                          <TableCell>
                                            {getSymbolFromCurrency(
                                              defaultCurrency
                                            )}
                                            {Dinero({
                                              amount: subItem.amount,
                                              currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}

                                            {(subItem.discAmount ||
                                              subItem.discAmount > 0) && (
                                              <>
                                                {' '}
                                                (-
                                                {getSymbolFromCurrency(
                                                  defaultCurrency
                                                )}
                                                {Dinero({
                                                  amount: subItem.discAmount,
                                                  currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                                )
                                              </>
                                            )}
                                          </TableCell>
                                          {/* <TableCell>
                                            {getSymbolFromCurrency(defaultCurrency)}
                                            {Dinero({
                                                amount: subItem.cancelledAmount,
                                                currency: defaultCurrency
                                              }).toFormat('0.00')}
                                          </TableCell> */}
                                        </TableRow>
                                      )
                                    )
                                  ) : (
                                    <TableRow>
                                      <TableCell className="pl-4 text-gray-500 italic">
                                        No items
                                      </TableCell>
                                      <TableCell>{''}</TableCell>
                                      <TableCell>{''}</TableCell>
                                      {/* <TableCell>{''}</TableCell> */}
                                    </TableRow>
                                  )
                                ) : null}

                                <TableRow>
                                  <TableCell>
                                    <div className="border-b border-gray-200 dark:border-gray-700 my-2"></div>
                                  </TableCell>
                                  <TableCell>{''}</TableCell>
                                  <TableCell>{''}</TableCell>
                                  {/* <TableCell>{''}</TableCell> */}
                                </TableRow>
                              </React.Fragment>
                            ))}
                            {salesDate_totalCategory?.map((item, index) => (
                              <TableRow key={`total-${index}`}>
                                <TableCell className="transition-all rounded-lg">
                                  <div className={`text-md font-bold`}>
                                    {'label' in item && item.label}
                                  </div>
                                </TableCell>
                                <TableCell>{''}</TableCell>
                                <TableCell>
                                  <div className={`text-md font-bold`}>
                                    {'amount' in item &&
                                      (item.amount || item.amount === 0) && (
                                        <>
                                          {getSymbolFromCurrency(
                                            defaultCurrency
                                          )}
                                          {Dinero({
                                            amount: item.amount,
                                            currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                        </>
                                      )}
                                  </div>
                                </TableCell>
                                {/* <TableCell>{''}</TableCell> */}
                              </TableRow>
                            ))}
                          </>
                        </TableBody>
                      </Table>
                    </div>

                    {/* <div>{JSON.stringify(specificItemTotal)}</div>
                    <div>{JSON.stringify(salesData_byItems)}</div>
                    <div>{JSON.stringify(itemsData)}</div> */}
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
