import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getOperatorsQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: operatorsData,
    count,
    error: errorOperatorsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`operators`)
      .select(`*`)
      .order('created_at', { ascending: false }),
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
    operatorsData: operatorsData,
    loading: isLoading,
    error: errorOperatorsData,
    refreshOperators: mutate
  };
};

export const getOperatorsQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: operatorsData,
    count,
    error: errorOperatorsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`operators`)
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
    operatorsLength: count ?? 0,
    loading: isLoading,
    error: errorOperatorsData,
    refreshOperatorsLength: mutate
  };
};

export const getOperatorByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: operatorByIdData,
    count,
    error: errorOperatorData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`operators`)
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
    operatorByIdData: operatorByIdData,
    loading: isLoading,
    error: errorOperatorData,
    refreshOperatorById: mutate
  };
};

export const getOperatorsQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: operatorsData,
    loadMore,
    isValidating,
    error: errorOperatorsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`operators`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    operatorsData: operatorsData,
    loading: isLoading,
    error: errorOperatorsData,
    refreshOperators: mutate,
    loadMore,
    isValidating,
  };
};