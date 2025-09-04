import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getPaymentOptionsQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: paymentOptionsData,
    count,
    error: errorPaymentOptionsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`payment_options`)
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
    paymentOptionsData: paymentOptionsData,
    loading: isLoading,
    error: errorPaymentOptionsData,
    refreshPaymentOptions: mutate
  };
};

export const getPaymentOptionsQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: paymentOptionsData,
    count,
    error: errorPaymentOptionsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`payment_options`)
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
    paymentOptionsLength: count ?? 0,
    loading: isLoading,
    error: errorPaymentOptionsData,
    refreshPaymentOptionsLength: mutate
  };
};

export const getPaymentOptionByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: paymentOptionByIdData,
    count,
    error: errorPaymentOptionData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`payment_options`)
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
    paymentOptionByIdData: paymentOptionByIdData,
    loading: isLoading,
    error: errorPaymentOptionData,
    refreshPaymentOptionById: mutate
  };
};

export const getPaymentOptionsQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: paymentOptionsData,
    loadMore,
    isValidating,
    error: errorPaymentOptionsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`payment_options`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    paymentOptionsData: paymentOptionsData,
    loading: isLoading,
    error: errorPaymentOptionsData,
    refreshPaymentOptions: mutate,
    loadMore,
    isValidating,
  };
};

export const getPaymentMethodsQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: paymentMethodsData,
    count,
    error: errorPaymentMethodsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema('public')
      .from(`payment_methods`)
      .select(
        `*`
      ),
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
    paymentMethodsData: paymentMethodsData,
    loading: isLoading,
    error: errorPaymentMethodsData,
    refreshPaymentMethods: mutate
  };
};