import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import { useOffsetInfiniteScrollQuery, useQuery } from '@supabase-cache-helpers/postgrest-swr';

export const getCategoryQueriesSWR = (schema: any) => {

  const supabase = createClient();

  const {
    data: categoryData,
    count,
    error: errorCategoryData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`categories`)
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
    categoryData: categoryData,
    loading: isLoading,
    error: errorCategoryData,
    refreshCategory: mutate
  };
};

export const getCategoryQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: categoriesData,
    count,
    error: errorCategoriesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`categories`)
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
    categoriesLength: count ?? 0,
    loading: isLoading,
    error: errorCategoriesData,
    refreshCategoriesLength: mutate
  };
};

export const getCategoryByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: categoryByIdData,
    count,
    error: errorCategoryData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`categories`)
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
    categoryByIdData: categoryByIdData,
    loading: isLoading,
    error: errorCategoryData,
    refreshCategoryById: mutate
  };
};

export const getCategoryQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: categoriesData,
    loadMore,
    isValidating,
    error: errorCategoriesData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`categories`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    categoriesData: categoriesData,
    loading: isLoading,
    error: errorCategoriesData,
    refreshCategories: mutate,
    loadMore,
    isValidating,
  };
};