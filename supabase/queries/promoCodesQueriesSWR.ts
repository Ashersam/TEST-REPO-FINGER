import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getPromoCodesQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: promoCodesData,
    count,
    error: errorPromoCodesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`promotional_codes`)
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
    promoCodesData: promoCodesData,
    loading: isLoading,
    error: errorPromoCodesData,
    refreshPromoCodes: mutate
  };
};

export const getPromoCodesQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: promoCodesData,
    count,
    error: errorPromoCodesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`promotional_codes`)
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
    promoCodesLength: count ?? 0,
    loading: isLoading,
    error: errorPromoCodesData,
    refreshPromoCodesLength: mutate
  };
};

export const getPromoCodeByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: promoCodeByIdData,
    count,
    error: errorPromoCodeData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`promotional_codes`)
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
    promoCodeByIdData: promoCodeByIdData,
    loading: isLoading,
    error: errorPromoCodeData,
    refreshPromoCodeById: mutate
  };
};

export const getPromoCodesQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: promoCodesData,
    loadMore,
    isValidating,
    error: errorPromoCodesData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`promotional_codes`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    promoCodesData: promoCodesData,
    loading: isLoading,
    error: errorPromoCodesData,
    refreshPromoCodes: mutate,
    loadMore,
    isValidating,
  };
};