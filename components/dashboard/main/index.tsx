/*eslint-disable*/
'use client';

import OverallMonthlySalesChart from '@/components/dashboard/main/cards/MainMonthlySalesChart';
import DashboardLayout from '@/components/layout';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { getItemsQueriesSWR } from '@/supabase/queries/itemsQueriesSWR';
import { getTransactionsQueriesSWR } from '@/supabase/queries/transactionsQueriesSWR';
import { User } from '@supabase/supabase-js';
import getSymbolFromCurrency from 'currency-symbol-map';
import currencyCodes from 'currency-codes';
import Dinero from 'dinero.js';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import OverallDailySalesChart from './cards/MainDailySalesChart';
import TransactionSummaryTiles from "./cards/TransactionSummaryTiles"
import { LoaderCircle } from 'lucide-react';
import moment from 'moment';
interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function Settings(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];

  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);
  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const { itemsData, refreshItems } = getItemsQueriesSWR(
    companySchemaData?.company_schema
  );

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const [dateRange, setDateRange] = useState({
    from: startOfToday.toISOString(),
    to: endOfToday.toISOString()
  });

  const {
    transactionsData,
    refreshTransactions,
    loading: transactionsLoading,
    error: transactionsError
  } = getTransactionsQueriesSWR(
    companySchemaData?.company_schema,
    null,
    dateRange
  );

  const totalAmount =
    transactionsData?.reduce((acc, curr) =>
      curr.status.toLowerCase() === 'paid'
        ? acc + curr.grand_total_amount
        : acc,
      0
    ) || 0;

  const totalSalesUnits =
    transactionsData?.reduce(
      (acc, curr) =>
        curr.status.toLowerCase() === 'paid'
          ? acc + curr.transaction_items.reduce((sum, item) => sum + item.quantity, 0)
          : acc,
      0
    ) || 0;

  const topSalesItem = transactionsData?.reduce(
    (acc, curr) => {
      if (curr.status.toLowerCase() !== 'paid') {
        return acc;
      }

      const itemSalesMap = curr.transaction_items.reduce((map, item) => {
        map[item.items.title_name] =
          (map[item.items.title_name] || 0) + item.quantity;
        return map;
      }, {});

      const maxSaleItem = Object.entries(itemSalesMap).reduce(
        (max, [item, sales]) => {
          return (sales as number) > max.sales
            ? { item, sales: sales as number }
            : max;
        },
        { item: 'No sales', sales: 0 }
      );

      return maxSaleItem.sales > acc.sales ? maxSaleItem : acc;
    },
    { item: 'No sales', sales: 0 }

  );
  return (
    <DashboardLayout
      user={props.user}
      userDetails={props.userDetails}
      title="Subscription Page"
      description="Manage your subscriptions"
    >
      <div className="h-full w-full">
        <div className="flex flex-col gap-2">
          <div>Today's Sales</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border-2 border-primary/50">
              <h3 className="font-bold">Sales units</h3>
              {transactionsLoading ? (
                <div className="flex items-center w-full py-2">
                  <LoaderCircle className="animate-spin h-4 w-4 text-zinc-500" />
                </div>
              ) : (
                <>
                  {totalSalesUnits ? (
                    <p className="md:hidden lg:block">
                      {totalSalesUnits} units {' - '}
                      {getSymbolFromCurrency(defaultCurrency)}
                      {Dinero({
                        amount: totalAmount,
                        currency: defaultCurrency,
                        precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                      }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                    </p>
                  ) : (
                    <p className="md:hidden lg:block">No sales</p>
                  )}
                  <p className="hidden md:block lg:hidden">
                    {totalSalesUnits} units
                  </p>
                </>
              )}
            </div>
            <div className="p-4 rounded-lg border-2 border-primary/50">
              <h3 className="font-bold">Top sales</h3>
              {transactionsLoading ? (
                <div className="flex items-center w-full py-2">
                  <LoaderCircle className="animate-spin h-4 w-4 text-zinc-500" />
                </div>
              ) : (
                <>
                  {topSalesItem?.sales === 0 ? (
                    <p>No sales</p>
                  ) : (
                    <p>
                      {topSalesItem?.item} - {topSalesItem?.sales} units
                    </p>
                  )}
                </>
              )}
              {/* <p>
                {topSalesItem?.sales === 0
                  ? 'No sales'
                  : `${topSalesItem?.item} - ${topSalesItem?.sales} units`}
              </p> */}
            </div>
            <div className="p-4 rounded-lg border-2 border-primary/50">
              <h3 className="font-bold">Transactions made</h3>
              {transactionsLoading ? (
                <div className="flex items-center w-full py-2">
                  <LoaderCircle className="animate-spin h-4 w-4 text-zinc-500" />
                </div>
              ) : (
                <p>{transactionsData?.length || 0} transactions</p>
              )}
            </div>
            <div className="hidden md:block lg:hidden p-4 rounded-lg border-2 border-primary/50">
              <h3 className="font-bold">Sales amount</h3>
              {transactionsLoading ? (
                <div className="flex items-center w-full py-2">
                  <LoaderCircle className="animate-spin h-4 w-4 text-zinc-500" />
                </div>
              ) : (
                <p>
                  {getSymbolFromCurrency(defaultCurrency)}
                  {Dinero({
                    amount: totalAmount,
                    currency: defaultCurrency,
                    precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                  }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="my-5 h-full w-full rounded-lg ">
          <OverallDailySalesChart />
          <OverallMonthlySalesChart />
          <TransactionSummaryTiles
            currency={defaultCurrency}
          />
        </div>
        {/* <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
          <MainDashboardTable tableData={itemsData} />
        </div> */}
        {/* Conversion and talbes*/}
      </div>
      {/* <div>{JSON.stringify(itemsData)}</div> */}
    </DashboardLayout>
  );
}
