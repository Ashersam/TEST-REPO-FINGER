'use client';

import LineChart from '@/components/charts/LineChart';
import { Card } from '@/components/ui/card';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { getTransactionsQueriesSWR } from '@/supabase/queries/transactionsQueriesSWR';
import { lineChartOptionsMain } from '@/variables/charts';
import getSymbolFromCurrency from 'currency-symbol-map';
import currencyCodes from 'currency-codes'; 
import Dinero from 'dinero.js';
import { LoaderCircle } from 'lucide-react';
import moment from 'moment';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

function OverallDailySalesChart() {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);
  const defaultCurrency = companySchemaData?.currency || 'USD';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const newOptions = {
    ...lineChartOptionsMain,
    xaxis: {
      ...lineChartOptionsMain.xaxis,
      categories: Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return `${String(date.getDate()).padStart(2, '0')} ${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
      })
    },
    tooltip: {
      ...lineChartOptionsMain.tooltip,
      y: {
        formatter: function (value) {
          return getSymbolFromCurrency(defaultCurrency) + value;
        }
      }
    }
  };

  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date()
  });

  let {
    transactionsData,
    refreshTransactions,
    loading: transactionsLoading,
    error: transactionsError
  } = getTransactionsQueriesSWR(
    companySchemaData?.company_schema,
    null,
    dateRange
  );

  transactionsData =
    transactionsData?.filter((transaction) => ['paid'].includes(transaction.status.toLowerCase())) ||
    [];

  const totalSalesAmount =
    transactionsData?.reduce((acc, curr) => acc + curr.grand_total_amount, 0) ||
    0;

  const dailyRevenue = {};
  const dateKeys = [];

  for (let i = 6; i >= 0; i--) {
    const date = moment().subtract(i, 'days').format('YYYY-MM-DD');
    dailyRevenue[date] = 0;
    dateKeys.push(date);
  }

  transactionsData?.forEach(({ completed_at, grand_total_amount }) => {
    if (!completed_at || !grand_total_amount) return;
    const day = moment(completed_at).format('YYYY-MM-DD');
    if (dailyRevenue.hasOwnProperty(day)) {
      dailyRevenue[day] += grand_total_amount;
    }
  });
  
  dateKeys.forEach((key) => {
    dailyRevenue[key] = Dinero({
      amount: dailyRevenue[key],
      currency: defaultCurrency,
      precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
    }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`);
  });

  const lineChartDataMain = [
    { name: 'Sales', data: dateKeys.map((key) => dailyRevenue[key]) }
  ];

  // alert(JSON.stringify(dailyRevenue));
  return (
    <Card className={'border-zinc-200 p-6 dark:border-zinc-800 w-full'}>
      <div className="flex items-center gap-3">
        {/* <div className="flex h-14 w-14 text-black items-center justify-center rounded-full border border-zinc-200 text-4xl dark:border-zinc-800 dark:text-white">
          <HiChartBar className="h-5 w-5" />
        </div> */}
        <div>
          <p className="text-sm font-medium leading-5 text-zinc-950 dark:text-white">
            Last 30 days' sales -{' '}
            {dateRange.from.toLocaleString('default', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}{' '}
            to{' '}
            {dateRange.to.toLocaleString('default', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </p>
          <p></p>
          <p className="mt-1 text-2xl font-bold leading-6 text-zinc-950 dark:text-white">
            Total {getSymbolFromCurrency(defaultCurrency)}
            {Dinero({
              amount: totalSalesAmount,
              currency: defaultCurrency,
              precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
            }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="flex h-[350px] w-full flex-row sm:flex-wrap lg:flex-nowrap 2xl:overflow-hidden">
        <div className="h-full w-full">
          {transactionsLoading ? (
            <div className="flex items-center justify-center w-full h-[200px]">
              <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
            </div>
          ) : (
            <LineChart
              chartData={lineChartDataMain}
              chartOptions={newOptions}
              data
            />
          )}
        </div>
      </div>
    </Card>
  );
}

export default OverallDailySalesChart;
