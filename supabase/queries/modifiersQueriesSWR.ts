import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getModifiersQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: modifiersData,
    count,
    error: errorModifiersData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`modifiers`)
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
    modifiersData: modifiersData,
    loading: isLoading,
    error: errorModifiersData,
    refreshModifiers: mutate
  };
};

export const getModifiersQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: modifiersData,
    count,
    error: errorModifiersData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`modifiers`)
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
    modifiersLength: count ?? 0,
    loading: isLoading,
    error: errorModifiersData,
    refreshModifiersLength: mutate
  };
};

export const getModifierByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: modifierByIdData,
    count,
    error: errorModifierData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`modifiers`)
      .select(
        `*, modifier_groups(*)`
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
    modifierByIdData: modifierByIdData,
    loading: isLoading,
    error: errorModifierData,
    refreshModifierById: mutate
  };
};

export const getModifiersQueriesSWR_InfiniteScroll = (schema: any, searchTerm?: string) => {
  const supabase = createClient();

  const {
    data: modifiersData,
    loadMore,
    isValidating,
    error: errorModifiersData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`modifiers`)
      .select(`*, modifier_groups(*)`)
      .ilike('name', searchTerm ? `%${searchTerm}%` : '%') 
      .order('name', { ascending: true }),
    { pageSize: 10 },
  );

  return {
    modifiersData: modifiersData,
    loading: isLoading,
    error: errorModifiersData,
    refreshModifiers: mutate,
    loadMore,
    isValidating,
  };
};

export const getModifierGroupQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: modifierGroupData,
    count,
    error: errorModifierGroupData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`modifier_groups`)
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
    modifierGroupData: modifierGroupData,
    loading: isLoading,
    error: errorModifierGroupData,
    refreshModifierGroup: mutate
  };
};