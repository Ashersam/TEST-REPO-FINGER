import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getPosDetailsQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: posDetailsData,
    count,
    error: errorPosDetailsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`pos_details`)
      .select(`*`)
      .order('created_at', { ascending: true }),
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
    posDetailsData: posDetailsData,
    loading: isLoading,
    error: errorPosDetailsData,
    refreshPosDetails: mutate
  };
};

export const getPosDetailsQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: posDetailsData,
    count,
    error: errorPosDetailsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`pos_details`)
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
    posDetailsLength: count ?? 0,
    loading: isLoading,
    error: errorPosDetailsData,
    refreshPosDetailsLength: mutate
  };
};

export const getPosDetailByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: posDetailByIdData,
    count,
    error: errorPosDetailData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`pos_details`)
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
    posDetailByIdData: posDetailByIdData,
    loading: isLoading,
    error: errorPosDetailData,
    refreshPosDetailById: mutate
  };
};

export const getPosDetailsQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: posDetailsData,
    loadMore,
    isValidating,
    error: errorPosDetailsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`pos_details`)
      .select(`*`)
      .order('created_at', { ascending: true }),
    { pageSize: 10 },
  );

  return {
    posDetailsData: posDetailsData,
    loading: isLoading,
    error: errorPosDetailsData,
    refreshPosDetails: mutate,
    loadMore,
    isValidating,
  };
};