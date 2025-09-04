import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getTaxQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: taxData,
    count,
    error: errorTaxData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`tax`)
      .select(`*`)
      .order('name', { ascending: true }),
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
    taxData: taxData,
    loading: isLoading,
    error: errorTaxData,
    refreshTax: mutate
  };
};

export const getTaxQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: taxData,
    count,
    error: errorTaxData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`tax`)
      .select('*', { count: 'exact', head: true }),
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
    taxLength: count ?? 0,
    loading: isLoading,
    error: errorTaxData,
    refreshTaxLength: mutate
  };
};

export const getTaxByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: taxByIdData,
    count,
    error: errorTaxData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`tax`)
      .select(
        `*`
      )
      .eq('id', id)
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
    taxByIdData: taxByIdData,
    loading: isLoading,
    error: errorTaxData,
    refreshTaxById: mutate
  };
};

export const getTaxQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: taxData,
    loadMore,
    isValidating,
    error: errorTaxData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`tax`)
      .select(`*`)
      .order('name', { ascending: true }),
    { pageSize: 10 },
  );

  return {
    taxData: taxData,
    loading: isLoading,
    error: errorTaxData,
    refreshTax: mutate,
    loadMore,
    isValidating,
  };
};