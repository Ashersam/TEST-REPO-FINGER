import { createClient } from '@/utils/supabase/client';
import { useQuery } from '@supabase-cache-helpers/postgrest-swr';

export const getAllTablesQueriesSWR = (schema: string = 'public') => {
  const supabase = createClient();

  const {
    data: tablesData,
    error: errorTables,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', schema)
      .order('table_name', { ascending: true }),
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
    tablesData: tablesData?.map((t: any) => t.table_name) ?? [],
    loading: isLoading,
    error: errorTables,
    refreshTables: mutate
  };
};
