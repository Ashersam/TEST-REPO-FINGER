import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getKpAssignsQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: kpAssignsData,
    count,
    error: errorKpAssignsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`kp_assigns`)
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
    kpAssignsData: kpAssignsData,
    loading: isLoading,
    error: errorKpAssignsData,
    refreshKpAssigns: mutate
  };
};

export const getKpAssignsQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: kpAssignsData,
    count,
    error: errorKpAssignsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`kp_assigns`)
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
    kpAssignsLength: count ?? 0,
    loading: isLoading,
    error: errorKpAssignsData,
    refreshKpAssignsLength: mutate
  };
};

export const getKpAssignByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: kpAssignByIdData,
    count,
    error: errorKpAssignData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`kp_assigns`)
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
    kpAssignByIdData: kpAssignByIdData,
    loading: isLoading,
    error: errorKpAssignData,
    refreshKpAssignById: mutate
  };
};

export const getKpAssignsQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: kpAssignsData,
    loadMore,
    isValidating,
    error: errorKpAssignsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`kp_assigns`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    kpAssignsData: kpAssignsData,
    loading: isLoading,
    error: errorKpAssignsData,
    refreshKpAssigns: mutate,
    loadMore,
    isValidating,
  };
};