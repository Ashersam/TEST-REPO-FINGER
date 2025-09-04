import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getTablesQueriesSWR = (schema: any) => {
  const supabase = createClient();

  const {
    data: tablesData,
    count,
    error: errorTablesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`tables`)
      .select(`*,transactions (*)`)
      .order('created_at', { foreignTable: 'transactions', ascending: false })
      .limit(1, { foreignTable: 'transactions' }),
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
    tablesData: tablesData,
    loading: isLoading,
    error: errorTablesData,
    refreshTables: mutate
  };
};

export const getTablesQueriesSWR_length = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: tablesData,
    count,
    error: errorTablesData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`tables`)
      .select('*', { count: 'exact', head: true })
      .eq('outlet_id', id),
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
    tablesLength: count ?? 0,
    loading: isLoading,
    error: errorTablesData,
    refreshTablesLength: mutate
  };
};

export const getTableByIdQueriesSWR = (schema: any, id: any) => {
  const supabase = createClient();

  const {
    data: tableByIdData,
    count,
    error: errorTableData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`tables`)
      .select(`*, outlets(*), transactions (*)`)
      .eq('id', id)
      .order('created_at', { foreignTable: 'transactions', ascending: false })
      .limit(1, { foreignTable: 'transactions' })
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
    tableByIdData: tableByIdData,
    loading: isLoading,
    error: errorTableData,
    refreshTableById: mutate
  };
};

export const getTablesQueriesSWR_InfiniteScroll = (
  schema: any,
  outletId: any
) => {
  const supabase = createClient();

  const {
    data: tablesData,
    loadMore,
    isValidating,
    error: errorTablesData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`tables`)
      .select(`*,transactions (*)`)
      .eq('outlet_id', outletId)
      .order('table_number', { ascending: true })
      .order('created_at', { foreignTable: 'transactions', ascending: false })
      .limit(1, { foreignTable: 'transactions' }),
    { pageSize: 10 }
  );

  // .select(`*,transactions (*)`)
  //     .order('created_at', { foreignTable: 'transactions', ascending: false })
  //     .limit(1, { foreignTable: 'transactions' })

  return {
    tablesData: tablesData,
    loading: isLoading,
    error: errorTablesData,
    refreshTables: mutate,
    loadMore,
    isValidating
  };
};

// export const getModifierGroupQueriesSWR = (schema: any) => {
//   const supabase = createClient();

//   const {
//     data: modifierGroupData,
//     count,
//     error: errorModifierGroupData,
//     isLoading,
//     mutate
//   } = useQuery(
//     supabase
//       .schema(`${schema}`)
//       .from(`modifier_groups`)
//       .select(`*`)
//       .order('created_at', { ascending: false }),
//     {
//       revalidateOnFocus: true,
//       revalidateOnReconnect: true,
//       refreshInterval: 0,
//       revalidateIfStale: true,
//       dedupingInterval: 2000,
//       revalidateOnMount: true
//     }
//   );

//   return {
//     modifierGroupData: modifierGroupData,
//     loading: isLoading,
//     error: errorModifierGroupData,
//     refreshModifierGroup: mutate
//   };
// };
