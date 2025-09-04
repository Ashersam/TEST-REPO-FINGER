import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import {
  useCursorInfiniteScrollQuery,
  useOffsetInfiniteScrollQuery,
  useQuery
} from '@supabase-cache-helpers/postgrest-swr';

export const getItemsQueriesSWR = (schema: any) => {
  const [cartData, setCartData] = useState<any>(null);
  const [userId, setUserId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const supabase = createClient();

  // useEffect(() => {
  //   const storedUserId = localStorage.getItem("userId");
  //   if (storedUserId) {
  //     setUserId(storedUserId);
  //   } else {
  //     getCurrentUser().then((user) => {
  //       if (user) {
  //         setUserId(user.id.toString());
  //       }
  //     });
  //   }
  // }, []);

  const {
    data: itemsData,
    count,
    error: errorItemsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`items`)
      .select(`*, categories!items_category_id_fkey(name)`)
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
    itemsData: itemsData,
    loading: isLoading,
    error: errorItemsData,
    refreshItems: mutate
  };
};

export const getItemsQueriesSWR_length = (schema: any) => {
  const supabase = createClient();

  const {
    data: itemsData,
    count,
    error: errorItemsData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(`${schema}`)
      .from(`items`)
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
    itemsLength: count ?? 0,
    loading: isLoading,
    error: errorItemsData,
    refreshItemsLength: mutate
  };
};

export const getItemByIdQueriesSWR = (schema: any, itemId: any) => {
  const supabase = createClient();

  const {
    data: itemByIdData,
    count,
    error: errorItemByIdData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .schema(schema)
      .from(`items`)
      .select(
        `*, categories!items_category_id_fkey(name), 
          rel_items_modifiers (id,
            modifiers (
              *
            )
          ),
          rel_items_modifier_groups (id,
            modifier_groups (
              *,
              modifiers (
              *
              )
            )
          )`
      )
      .eq('id', itemId)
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
    itemByIdData: itemByIdData,
    loading: isLoading,
    error: errorItemByIdData,
    refreshItemById: mutate
  };
};

export const getItemsQueriesSWR_InfiniteScroll = (schema: any, searchTerm?: string) => {
  const [cartData, setCartData] = useState<any>(null);
  const [userId, setUserId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const supabase = createClient();

  const {
    data: itemsData,
    loadMore,
    isValidating,
    error: errorItemsData,
    isLoading,
    mutate
  } = useOffsetInfiniteScrollQuery(
    supabase
      .schema(`${schema}`)
      .from(`items`)
      .select(`*, categories!items_category_id_fkey(name)`)
      .ilike('title_name', searchTerm ? `%${searchTerm}%` : '%')      
      .order('title_name', { ascending: true }),
    { pageSize: 10 },
  );

  return {
    itemsData: itemsData,
    loading: isLoading,
    error: errorItemsData,
    refreshItems: mutate,
    loadMore,
    isValidating,
  };
};
