'use client'

import { Card } from "@/components/ui/card"
import {
  ShoppingCart,
  Users,
  Percent,
  DollarSign,
  Store,
  CreditCard,
  LoaderCircle,
  HandCoins,
  Landmark
} from "lucide-react"
import getSymbolFromCurrency from "currency-symbol-map"
import Dinero from "dinero.js"
import currencyCodes from 'currency-codes';
import { getItemsQueriesSWR } from '@/supabase/queries/itemsQueriesSWR';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { getTransactionsQueriesSWR } from '@/supabase/queries/transactionsQueriesSWR';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { DateRangePresetSelector } from "./DateRangePresetSelector"

interface Props {
  currency?: string
}

export default function TransactionSummaryTiles({ currency = "MYR" }: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];

  const [selectedRange, setSelectedRange] = useState("last7")
  const { companySchemaData } = getCompanySchemaQueriesSWR(companyID);
  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const { itemsData } = getItemsQueriesSWR(companySchemaData?.company_schema);

  const now = new Date();
  const [dateRange, setDateRange] = useState({
    from: new Date(now.setDate(now.getDate() - 6)),
    to: new Date(),
  });

  const {
    transactionsData,
    loading: transactionsLoading,
  } = getTransactionsQueriesSWR(
    companySchemaData?.company_schema,
    null,
    dateRange
  );

  const transactions = transactionsData || [];
  const paidTxns = transactions.filter(
    (t) => t?.status?.toLowerCase() === "paid"
  );
  const symbol = getSymbolFromCurrency(currency);

  // aggregate totals safely
  const totals = paidTxns.reduce(
    (acc, txn) => {
      acc.grossSales += txn?.grand_total_amount || 0;
      acc.netSales += txn?.subtotal_amount || 0;
      acc.transactionCount += 1;
      acc.headCount += txn?.pax || 0;
      acc.discount += txn?.billDiscAmount || 0;

      if (Array.isArray(txn?.tax_amount_details)) {
        txn.tax_amount_details.forEach((taxStr: string) => {
          try {
            const tax = JSON.parse(taxStr);
            acc.tax += tax?.amount || 0;
          } catch { }
        });
      }

      return acc;
    },
    {
      grossSales: 0,
      netSales: 0,
      transactionCount: 0,
      headCount: 0,
      discount: 0,
      tax: 0,
    }
  );

  const avgCheck = totals.transactionCount
    ? totals.grossSales / totals.transactionCount
    : 0;

  const format = (amount: number) =>
    Dinero({ amount: Math.round(amount * 100), currency }).toFormat('0,0.00');

  const tiles = [
    { title: "Gross Sales", value: `${symbol} ${format(totals.grossSales)}`, icon: <Store className="w-7 h-7 text-white" />, bg: "bg-purple-800" },
    { title: "Total Sales", value: `${symbol} ${format(totals.netSales + totals.discount)}`, icon: <CreditCard className="w-7 h-7 text-white" />, bg: "bg-red-500" },
    { title: "Net Sales", value: `${symbol} ${format(totals.netSales)}`, icon: <DollarSign className="w-7 h-7 text-white" />, bg: "bg-green-500" },
    { title: "Transaction Count", value: totals.transactionCount, icon: <ShoppingCart className="w-7 h-7 text-white" />, bg: "bg-yellow-400" },
    { title: "Head Count", value: totals.headCount, icon: <Users className="w-7 h-7 text-white" />, bg: "bg-blue-900" },
    { title: "Average Check", value: `${symbol} ${format(avgCheck)}`, icon: <ShoppingCart className="w-7 h-7 text-white" />, bg: "bg-pink-500" },
    { title: "Total Discounts", value: `${symbol} ${format(totals.discount)}`, icon: <Percent className="w-7 h-7 text-white" />, bg: "bg-green-400" },
    { title: "Total Tax", value: `${symbol} ${format(totals.tax)}`, icon: <Landmark className="w-7 h-7 text-white" />, bg: "bg-emerald-600" },
    { title: "Total Refunds", value: `${symbol} 0.00`, icon: <HandCoins className="w-7 h-7 text-white" />, bg: "bg-orange-500" },
  ];

  return (
    <Card className={'border-zinc-200 p-6 dark:border-zinc-800 w-full'}>
      <p className="text-sm font-medium leading-5 text-zinc-950 dark:text-white mb-4 flex items-center gap-2">
        <DateRangePresetSelector
          selectedRange={selectedRange}
          setSelectedRange={setSelectedRange}
          setDateRange={setDateRange}
        />
        <span className="font-semibold ml-2">
          {new Date(dateRange.from).toLocaleDateString('default', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}{" "}
          to{" "}
          {new Date(dateRange.to).toLocaleDateString('default', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}
        </span>
      </p>

      {transactionsLoading ?
          (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tiles.map((tile, idx) => (
              <Card
                key={idx}
                className="flex items-center p-4 shadow-md hover:shadow-lg transition-all rounded-xl border border-gray-200"
              >
                <div className={`flex items-center justify-center w-14 h-14 rounded-lg ${tile.bg} flex-shrink-0`}>
                  {tile.icon}
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-zinc-950 dark:text-white">
                    {tile.title}
                  </div>
                  <div className="text-lg font-bold">{tile.value}</div>
                </div>
              </Card>
            ))}
          </div>
          )
      }
    </Card>
  );
}
