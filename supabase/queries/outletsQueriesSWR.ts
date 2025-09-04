import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getOutletsQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: outletsData,
    count,
    error: errorOutletsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`outlets`)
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
    outletsData: outletsData,
    loading: isLoading,
    error: errorOutletsData,
    refreshOutlets: mutate
  };
};

export const getOutletsQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: outletsData,
    count,
    error: errorOutletsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`outlets`)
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
    outletsLength: count ?? 0,
    loading: isLoading,
    error: errorOutletsData,
    refreshOutletsLength: mutate
  };
};

export const getOutletByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: outletByIdData,
    count,
    error: errorOutletData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`outlets`)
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
    outletByIdData: outletByIdData,
    loading: isLoading,
    error: errorOutletData,
    refreshOutletById: mutate
  };
};

export const getOutletsQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: outletsData,
    loadMore,
    isValidating,
    error: errorOutletsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`outlets`)
      .select(`*`)
      .order('name', { ascending: true }),
    { pageSize: 10 },
  );

  return {
    outletsData: outletsData,
    loading: isLoading,
    error: errorOutletsData,
    refreshOutlets: mutate,
    loadMore,
    isValidating,
  };
};