import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getItemOutletStockQueriesSWR = (schema: any, itemId: string) => {
  const supabase = createClient();
  const {
    data,
    count,
    error,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`rel_item_stock`)
      .select(`*, outlets(name)`)
      .eq('item_id', itemId),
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
    itemStockData: data,
    loading: isLoading,
    error: error,
    refreshItemStockData: mutate
  };
};