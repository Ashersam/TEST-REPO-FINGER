import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getRefundTypesQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: refundTypesData,
    count,
    error: errorRefundTypesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`refund_types`)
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
    refundTypesData: refundTypesData,
    loading: isLoading,
    error: errorRefundTypesData,
    refreshRefundTypes: mutate
  };
};

export const getRefundTypesQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: refundTypesData,
    count,
    error: errorRefundTypesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`refund_types`)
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
    refundTypesLength: count ?? 0,
    loading: isLoading,
    error: errorRefundTypesData,
    refreshRefundTypesLength: mutate
  };
};

export const getRefundTypeByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: refundTypeByIdData,
    count,
    error: errorRefundTypeData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`refund_types`)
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
    refundTypeByIdData: refundTypeByIdData,
    loading: isLoading,
    error: errorRefundTypeData,
    refreshRefundTypeById: mutate
  };
};

export const getRefundTypesQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: refundTypesData,
    loadMore,
    isValidating,
    error: errorRefundTypesData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`refund_types`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    refundTypesData: refundTypesData,
    loading: isLoading,
    error: errorRefundTypesData,
    refreshRefundTypes: mutate,
    loadMore,
    isValidating,
  };
};