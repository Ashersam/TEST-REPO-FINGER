import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getSalesCategoriesQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: salesCategoriesData,
    count,
    error: errorSalesCategoriesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`sales_categories`)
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
    salesCategoriesData: salesCategoriesData,
    loading: isLoading,
    error: errorSalesCategoriesData,
    refreshSalesCategories: mutate
  };
};

export const getSalesCategoriesQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: salesCategoriesData,
    count,
    error: errorSalesCategoriesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`sales_categories`)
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
    salesCategoriesLength: count ?? 0,
    loading: isLoading,
    error: errorSalesCategoriesData,
    refreshSalesCategoriesLength: mutate
  };
};

export const getSalesCategoryByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: salesCategoryByIdData,
    count,
    error: errorSalesCategoryData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`sales_categories`)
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
    salesCategoryByIdData: salesCategoryByIdData,
    loading: isLoading,
    error: errorSalesCategoryData,
    refreshSalesCategoryById: mutate
  };
};

export const getSalesCategoriesQueriesSWR_InfiniteScroll = (schema: any) => {
  const supabase = createClient();

  const {
    data: salesCategoriesData,
    loadMore,
    isValidating,
    error: errorSalesCategoriesData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`sales_categories`)
      .select(`*`)
      .order('created_at', { ascending: false }),
    { pageSize: 10 },
  );

  return {
    salesCategoriesData: salesCategoriesData,
    loading: isLoading,
    error: errorSalesCategoriesData,
    refreshSalesCategories: mutate,
    loadMore,
    isValidating,
  };
};