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
  Download,
  Eye,
  EyeOff,
  Grid2x2X,
  LoaderCircle,
  TicketX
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
import { createClient } from '@/utils/supabase/client';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { ConfirmationModal } from '@/components/confirmationModal';
import { getCategoryQueriesSWR } from '@/supabase/queries/categoryQueriesSWR';
import { getPaymentOptionsQueriesSWR } from '@/supabase/queries/paymentOptionsQueriesSWR';
import { CSVLink, CSVDownload } from 'react-csv';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function ViewSalesSummaryMain(props: Props) {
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

  let {
    transactionsData,
    refreshTransactions,
    loading: transactionsLoading,
    error: transactionsError
  } = getTransactionsQueriesSWR(
    companySchemaData?.company_schema,
    outletId,
    dateRange
  );

  const paidTransactionsData = transactionsData?.filter((transaction) =>
    ['paid'].includes(transaction.status.toLowerCase())
  );

  transactionsData = transactionsData?.filter(
    (transaction) =>
      !['voided', 'unpaid'].includes(transaction.status.toLowerCase())
  );

  const {
    outletsData,
    refreshOutlets,
    loading: outletsLoading,
    error: outletsError
  } = getOutletsQueriesSWR(companySchemaData?.company_schema);

  const {
    paymentOptionsData: paymentOptionsData,
    refreshPaymentOptions: refreshPaymentOptionss,
    loading: paymentOptionsLoading
  } = getPaymentOptionsQueriesSWR(companySchemaData?.company_schema);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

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

  const modalDisclosure1 = useDisclosure();

  const salesData_taxAmount = paidTransactionsData?.reduce(
    (result, transaction) => {
      const taxDetails = transaction.tax_amount_details || [];
      taxDetails.forEach((taxDetail) => {
        try {
          const parsedTax = JSON.parse(taxDetail);
          if (parsedTax && parsedTax.title && parsedTax.amount) {
            const existingEntry = result.find(
              (item) => item.label === parsedTax.title
            );
            if (existingEntry) {
              existingEntry.amount += parsedTax.amount;
            } else {
              result.push({ label: parsedTax.title, amount: parsedTax.amount });
            }
          }
        } catch (error) {
          console.error('Error parsing tax detail:', taxDetail, error);
        }
      });
      return result;
    },
    []
  );

  const salesData_overall = [
    {
      label: 'Item Sales (Subtotal)',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.subtotal_amount || 0),
          0
        ) || 0
    },
    {
      label: 'Item Sales (Grand Total)',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.grand_total_amount || 0),
          0
        ) || 0
    },
    { type: 'divider' },
    {
      label: 'Item Discount',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) =>
            sum +
            (transaction.transaction_items?.reduce(
              (itemSum, item) => itemSum + (item.itemDiscAmount || 0),
              0
            ) || 0),
          0
        ) || 0
    },
    {
      label: 'Bill Discount',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.billDiscAmount || 0),
          0
        ) || 0
    },
    // { label: 'Item FOC', amount: 0 },
    // { label: 'Bill FOC', amount: 0 },
    {
      label: 'Total Sales',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.grand_total_amount || 0),
          0
        ) || 0,
      type: 'bold'
    },
    { type: 'divider' },
    ...(salesData_taxAmount || []),
    {
      label: 'Rounding',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.round_off_amount || 0),
          0
        ) || 0
    }
  ];

  const salesData_byCategories = [
    ...(categoryData?.map((category) => ({
      label: category.name,
      amount:
        paidTransactionsData?.reduce((sum, transaction) => {
          return (
            sum +
            (transaction.transaction_items?.reduce((itemSum, item) => {
              return (
                itemSum +
                (item.items?.category_id === category.id
                  ? item?.subtotal_amount || 0
                  : 0)
              );
            }, 0) || 0)
          );
        }, 0) || 0
    })) || []),
    { type: 'divider' }
  ];

  const salesDate_totalCategory = [
    {
      label: 'Total',
      amount: salesData_byCategories.reduce(
        (sum, category) =>
          sum + ('amount' in category ? category.amount || 0 : 0),
        0
      )
    }
  ];

  // const salesData_byPayment_basedPaymentOptions = [
  //   ...(paymentOptionsData?.map((category) => ({
  //     label: category.name,
  //     amount:
  //       paidTransactionsData?.reduce((sum, transaction) => {
  //         return (
  //           sum +
  //           (transaction.payment_details
  //             ?.flatMap((payment) => {
  //               try {
  //                 const parsedPayment = JSON.parse(payment);
  //                 return parsedPayment.payMethodName?.toLowerCase() ===
  //                   category.name?.toLowerCase()
  //                   ? Number(parsedPayment.payAmt) || 0
  //                   : 0;
  //               } catch (error) {
  //                 console.error('Error parsing payment:', payment, error);
  //                 return 0;
  //               }
  //             })
  //             .reduce((total, amt) => total + amt, 0) || 0)
  //         );
  //       }, 0) || 0
  //   })) || [])
  // ];

  const salesData_byPayment_combined = (() => {
    const basePaymentMap =
      paymentOptionsData?.reduce((acc, category) => {
        acc[category.name.toLowerCase()] = { label: category.name, amount: 0 };
        return acc;
      }, {}) || {};

    const actualPayments = paidTransactionsData
      ?.filter(
        (transaction) =>
          Array.isArray(transaction.payment_details) &&
          transaction.payment_details.length
      )
      .flatMap((transaction) =>
        transaction.payment_details
          .map((payment) => {
            try {
              const { payMethodName, payAmt } = JSON.parse(payment);
              return payMethodName
                ? {
                    payMethodName: payMethodName.trim(),
                    payAmt: Number(payAmt) || 0
                  }
                : null;
            } catch (error) {
              console.error('Error parsing payment:', payment, error);
              return null;
            }
          })
          .filter(Boolean)
      )
      .reduce((acc, { payMethodName, payAmt }) => {
        const key = payMethodName.toLowerCase();
        acc[key] = (acc[key] || 0) + payAmt;
        return acc;
      }, {});

    Object.entries(actualPayments || {}).forEach(([key, amount]) => {
      if (basePaymentMap[key]) {
        basePaymentMap[key].amount = amount; // Update existing payment method
      } else {
        basePaymentMap[key] = { label: key, amount }; // Add new payment method if missing
      }
    });

    return Object.values(basePaymentMap);
  })();

  const salesData_byPayment = (() => {
    const paymentMap = paidTransactionsData
      ?.filter(
        (transaction) =>
          Array.isArray(transaction.payment_details) &&
          transaction.payment_details.length
      ) // Ignore empty payment_details
      .flatMap(
        (transaction) =>
          transaction.payment_details
            .map((payment) => {
              try {
                const { payMethodName, payAmt } = JSON.parse(payment);
                return payMethodName && payAmt
                  ? { payMethodName, payAmt: Number(payAmt) || 0 }
                  : null;
              } catch (error) {
                console.error('Error parsing payment:', payment, error);
                return null;
              }
            })
            .filter(Boolean) // Remove invalid payments
      )
      .reduce((acc, { payMethodName, payAmt }) => {
        if (payMethodName) {
          acc[payMethodName] = (acc[payMethodName] || 0) + payAmt;
        }
        return acc;
      }, {});

    return Object.entries(paymentMap || {})
      .filter(([label, amount]) => label.trim() && Number(amount) > 0) // Ensure no empty labels or zero amounts
      .map(([label, amount]) => ({ label, amount }));
  })();

  // const totalSales_byPayments = salesData_byPayment.reduce(
  //   (sum, category) => sum + category.amount,
  //   0
  // );

  const salesData_conclusion = [
    {
      label: 'Item Sales (before discount)',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.subtotal_amount || 0),
          0
        ) || 0
    },
    {
      label: 'Sales After Tax',
      amount:
        paidTransactionsData?.reduce(
          (sum, transaction) => sum + (transaction.grand_total_amount || 0),
          0
        ) || 0
    },
    {
      label: 'Collected (Payment)',
      amount:
        paidTransactionsData?.reduce((sum, transaction) => {
          return (
            sum +
            (transaction.payment_details
              ?.flatMap((payment) => {
                try {
                  const parsedPayment = JSON.parse(payment);
                  return parsedPayment.payAmt
                    ? Number(parsedPayment.payAmt)
                    : 0;
                } catch (error) {
                  console.error('Error parsing payment:', payment, error);
                  return 0;
                }
              })
              .reduce((total, amt) => total + amt, 0) || 0)
          );
        }, 0) || 0
    }
  ];

  const csvData = [
    ['Sales Summary Report'],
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
    ['Titles', 'Amounts'],
    ...salesData_overall.map((data) =>
      data.label
        ? [
            data.label,
            getSymbolFromCurrency(defaultCurrency) +
              Dinero({
                amount: data.amount ?? 0,
                currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
          ]
        : []
    ),
    [''],
    ['Sales Summary (by Categories)'],
    ['Titles', 'Amounts'],
    ...salesData_byCategories.map((data) =>
      'label' in data
        ? [
            data.label,
            getSymbolFromCurrency(defaultCurrency) +
              Dinero({
                amount: data.amount ?? 0,
                currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
          ]
        : []
    ),
    [''],
    ['Sales Summary (by Payments)'],
    ['Titles', 'Amounts'],
    ...salesData_byPayment_combined.map((data: any) =>
      data.label
        ? [
            data.label,
            getSymbolFromCurrency(defaultCurrency) +
              Dinero({
                amount: data.amount ?? 0,
                currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
          ]
        : []
    ),
    [''],
    ['Sales Summary (Conclusion)'],
    ['Titles', 'Amounts'],
    ...salesData_conclusion.map((data) =>
      'label' in data
        ? [
            data.label,
            getSymbolFromCurrency(defaultCurrency) +
              Dinero({
                amount: data.amount ?? 0,
                currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)
          ]
        : []
    )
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
                    filename={`Finger_SalesSummaryReport_${moment(dateRange.from).format('YYYYMMDD')}${dateRange.from === dateRange.to ? '' : `_${moment(dateRange.to).format('YYYYMMDD')}`}.csv`}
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
            !paidTransactionsData && transactionsLoading ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {transactionsLength > 0 ? (
                  <div className="my-5 grid gap-4 md:grid-cols-2 w-full grid-cols-1">
                    <div className="col-span-2 md:col-span-1">
                      <div className="font-bold pb-2">Overall</div>
                      <Table
                        aria-label="Items Data"
                        classNames={{
                          base: 'flex gap-2'
                        }}
                        // selectedKeys={null}
                        // selectionBehavior="replace"
                        // selectionMode="multiple"
                      >
                        <TableHeader>
                          <TableColumn>Titles</TableColumn>
                          <TableColumn align="end">Amounts</TableColumn>
                        </TableHeader>
                        <TableBody>
                          <>
                            {salesData_overall?.map((item, index) => (
                              <TableRow key={index}>
                                <TableCell className="transition-all rounded-lg">
                                  <div className="">
                                    {item.type === 'divider' ? (
                                      <div className="border-b border-gray-200 dark:border-gray-700 my-2"></div>
                                    ) : (
                                      <div
                                        className={`text-md ${item.type === 'bold' ? 'font-bold' : ''}`}
                                      >
                                        {item.label}
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div
                                    className={`text-md ${item.type === 'bold' ? 'font-bold' : ''}`}
                                  >
                                    {(item.amount || item.amount === 0) && (
                                      <>
                                        {getSymbolFromCurrency(defaultCurrency)}
                                        {Dinero({
                                          amount: item.amount,
                                          currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                      </>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </>
                        </TableBody>
                      </Table>
                    </div>

                    <div className="col-span-2 md:col-span-1">
                      <div className="font-bold pb-2">By categories</div>
                      <Table
                        aria-label="Items Data"
                        classNames={{
                          base: 'flex gap-2'
                        }}
                        // selectedKeys={null}
                        // selectionBehavior="replace"
                        // selectionMode="multiple"
                      >
                        <TableHeader>
                          <TableColumn>Categories</TableColumn>
                          <TableColumn align="end">Amounts</TableColumn>
                        </TableHeader>
                        <TableBody>
                          <>
                            {salesData_byCategories?.map((item, index) => (
                              <TableRow key={index}>
                                <TableCell className="transition-all rounded-lg">
                                  <div className="">
                                    {'type' in item &&
                                    item.type === 'divider' ? (
                                      <div className="border-b border-gray-200 dark:border-gray-700 my-2"></div>
                                    ) : (
                                      <div
                                        className={`text-md ${
                                          'type' in item && item.type === 'bold'
                                            ? 'font-bold'
                                            : ''
                                        }`}
                                      >
                                        {'label' in item && item.label}
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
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
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                            {salesDate_totalCategory?.map((item, index) => (
                              <TableRow key={`total-${index}`}>
                                <TableCell className="transition-all rounded-lg">
                                  <div className={`text-md font-bold`}>
                                    {'label' in item && item.label}
                                  </div>
                                </TableCell>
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
                              </TableRow>
                            ))}
                          </>
                        </TableBody>
                      </Table>
                    </div>

                    <div className="col-span-2">
                      <div className="font-bold pb-2">By payments</div>
                      <Table
                        aria-label="Items Data"
                        classNames={{
                          base: 'flex gap-2'
                        }}
                        // selectedKeys={null}
                        // selectionBehavior="replace"
                        // selectionMode="multiple"
                      >
                        <TableHeader>
                          <TableColumn>Payments</TableColumn>
                          <TableColumn align="end">Amounts</TableColumn>
                        </TableHeader>
                        <TableBody>
                          <>
                            {salesData_byPayment_combined?.map(
                              (item: any, index) => (
                                <TableRow key={index}>
                                  <TableCell className="transition-all rounded-lg">
                                    <div className="">
                                      {'type' in item &&
                                      item.type === 'divider' ? (
                                        <div className="border-b border-gray-200 dark:border-gray-700 my-2"></div>
                                      ) : (
                                        <div
                                          className={`text-md ${'type' in item && item.type === 'bold' ? 'font-bold' : ''}`}
                                        >
                                          {item.label}
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div
                                      className={`text-md ${'type' in item && item.type === 'bold' ? 'font-bold' : ''}`}
                                    >
                                      {(item.amount || item.amount === 0) && (
                                        <>
                                          {getSymbolFromCurrency(
                                            defaultCurrency
                                          )}
                                          {Dinero({
                                            amount: Number(item.amount),
                                            currency: defaultCurrency,
                precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
              }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                        </>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )
                            )}
                          </>
                        </TableBody>
                      </Table>
                    </div>

                    <div className="col-span-2">
                      <div className="font-bold pb-2">Conclusion</div>
                      <Table
                        aria-label="Items Data"
                        classNames={{
                          base: 'flex gap-2'
                        }}
                        // selectedKeys={null}
                        // selectionBehavior="replace"
                        // selectionMode="multiple"
                      >
                        <TableHeader>
                          <TableColumn>Titles</TableColumn>
                          <TableColumn align="end">Amounts</TableColumn>
                        </TableHeader>
                        <TableBody>
                          <>
                            {salesData_conclusion?.map((item, index) => (
                              <TableRow key={index}>
                                <TableCell className="transition-all rounded-lg">
                                  <div className="">
                                    {'type' in item &&
                                    item.type === 'divider' ? (
                                      <div className="border-b border-gray-200 dark:border-gray-700 my-2"></div>
                                    ) : (
                                      <div
                                        className={`text-md ${'type' in item && item.type === 'bold' ? 'font-bold' : ''}`}
                                      >
                                        {item.label}
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div
                                    className={`text-md ${'type' in item && item.type === 'bold' ? 'font-bold' : ''}`}
                                  >
                                    {(item.amount || item.amount === 0) && (
                                      <>
                                        {getSymbolFromCurrency(defaultCurrency)}
                                        {Dinero({
                                          amount: item.amount,
                                          currency: defaultCurrency,
                                            precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                                          }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                                      </>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </>
                        </TableBody>
                      </Table>
                    </div>
                    {/* <div>{JSON.stringify(paidTransactionsData)}</div> */}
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
