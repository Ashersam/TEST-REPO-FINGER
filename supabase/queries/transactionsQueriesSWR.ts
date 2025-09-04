import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getTransactionsQueriesSWR = (schema: any, outletId: any, dateRange: any) => {
  const supabase = createClient();

  const specificDate_start = dateRange?.from ? new Date(dateRange.from) : new Date();
  const specificDate_end = dateRange?.to ? new Date(dateRange.to) : new Date();
  const startOfDay = new Date(specificDate_start);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(specificDate_end);
  endOfDay.setHours(23, 59, 59, 999);

  let query = supabase
    .schema(`${schema}`)
    .from(`transactions`)
    .select(`*, transaction_items(*, items(*))`)
    .gte('created_at', startOfDay.toISOString())
    .lt('created_at', endOfDay.toISOString() || new Date().toISOString());

  if (outletId !== null) {
    query = query.eq('outlet_id', outletId);
  }

  const {
    data: transactionsData,
    count,
    error: errorTransactionsData,
    isLoading,
    mutate,
  } = useQuery(
    query, 
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 0,
      revalidateIfStale: true,
      dedupingInterval: 2000,
      revalidateOnMount: true,
    }
  );

  return {
    transactionsData: transactionsData,
    loading: isLoading,
    error: errorTransactionsData,
    refreshTransactions: mutate
  };
};

export const getTransactionsQueriesSWR_length = (schema: any, id: any, dateRange: any) => {
  const supabase = createClient();

  const startOfDay = dateRange?.from ? new Date(dateRange.from) : new Date();
  const endOfDay = dateRange?.to ? new Date(dateRange.to) : new Date();
  // const startOfDay = new Date(specificDate_start);
  startOfDay.setHours(0, 0, 0, 0);
  // const endOfDay = new Date(specificDate_end);
  endOfDay.setHours(23, 59, 59, 999);

  // alert(startOfDay.toISOString() + ' ' + endOfDay.toISOString());

  const {
    data: transactionsData,
    count,
    error: errorTransactionsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from('transactions')
      .select('*', { count: 'exact', head: true })
      .eq('outlet_id', id)
      .gte('created_at', startOfDay.toISOString())
      .lt('created_at', endOfDay.toISOString() || new Date().toISOString()),
      {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 0,
      revalidateIfStale: true,
      dedupingInterval: 2000,
      revalidateOnMount: true
    }
  );

  return {
    transactionsLength: count ?? 0,
    loading: isLoading,
    error: errorTransactionsData,
    refreshTransactionsLength: mutate
  };
};

export const getTransactionByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: transactionByIdData,
    count,
    error: errorTransactionData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`transactions`)
      .select(
        `*, outlets(name), tables(table_number), transaction_items(*, items(*))`
      )
      .eq('transaction_id', id)
      .single(),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 0,
      revalidateIfStale: true,
      dedupingInterval: 2000,
      revalidateOnMount: true
    }
  );

  return {
    transactionByIdData: transactionByIdData,
    loading: isLoading,
    error: errorTransactionData,
    refreshTransactionById: mutate
  };
};

export const getTransactionsQueriesSWR_InfiniteScroll = (
  schema: any,
  id: any,
  dateRange: any
) => {
  const supabase = createClient();

  const specificDate_start = dateRange?.from ? new Date(dateRange.from) : new Date();
  const specificDate_end = dateRange?.to ? new Date(dateRange.to) : new Date();
  const startOfDay = new Date(specificDate_start);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(specificDate_end);
  endOfDay.setHours(23, 59, 59, 999);

  const {
    data: transactionsData,
    loadMore,
    isValidating,
    error: errorTransactionsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`transactions`)
      .select(`*`)
      // .select(`*, transaction_items(*)`)
      .eq('outlet_id', id)
      .gte('created_at', startOfDay.toISOString())
      .lt('created_at', endOfDay.toISOString() || new Date().toISOString())
      .order('created_at', { ascending: false }),
    { pageSize: 10 }
  );

  return {
    transactionsData: transactionsData,
    loading: isLoading,
    error: errorTransactionsData,
    refreshTransactions: mutate,
    loadMore,
    isValidating
  };
};

export const getTransactionByTableQueriesSWR = (schema: any, tableIds: any) => {
  const supabase = createClient();

  const {
    data: transactionByTableData,
    count,
    error: errorTransactionData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`transactions`)
      .select(
        `*, outlets(name), tables(table_number), transaction_items(*, items(*))`
      )
      .in('tableId', tableIds)
      .order('created_at', { ascending: false })
      .limit(1),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 0,
      revalidateIfStale: true,
      dedupingInterval: 2000,
      revalidateOnMount: true
    }
  );

  return {
    transactionByTableData: transactionByTableData,
    loading: isLoading,
    error: errorTransactionData,
    refreshTransactionByTable: mutate
  };
};

export const getTransactionByIdQueriesSWR_getInvoiceNo = (schema: any, id: any[]) => {
  const supabase = createClient();

  const {
    data: transactionByIdData,
    count,
    error: errorTransactionData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`transactions`)
      .select(
        `invoice_number`
      )
      .in('transaction_id', id),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 0,
      revalidateIfStale: true,
      dedupingInterval: 2000,
      revalidateOnMount: true
    }
  );

  return {
    transactionByIdData_getInvoiceNo: transactionByIdData,
    loading: isLoading,
    error: errorTransactionData,
    refreshTransactionById_getInvoiceNo: mutate
  };
};