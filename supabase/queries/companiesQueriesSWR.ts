import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import { useQuery } from '@supabase-cache-helpers/postgrest-swr';
import { getUser, getUserDetails } from '@/utils/supabase/queries';

export const getUserCompaniesQueriesSWR = (user_id: any) => {
  const [cartData, setCartData] = useState<any>(null);
  const [userId, setUserId] = useState<string>(user_id);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [user, userDetails] = await Promise.all([
          getUser(supabase),
          getUserDetails(supabase)
        ]);
        setUserId(user?.id || '');
      } catch (error: any) {
        setError(error);
      } finally {
        setLoading(false);
      }
    };
    if (!user_id) {
      fetchData();
    }
  }, []);

  const {
    data: userCompanyData,
    count,
    error: errorUserCompanyData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .from(`user_companies`)
      .select(`*, companies(*)`)
      .eq('user_id', userId),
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
    userCompanyData: userCompanyData,
    loading: isLoading,
    error: errorUserCompanyData,
    refreshUserCompany: mutate
  };
};

export const getCompanySchemaQueriesSWR = (company_shortId: any) => {

  const supabase = createClient();

  const {
    data: companySchemaData,
    count,
    error: errorCompanySchemaData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .from(`companies`)
      .select(`*`)
      .eq('short_id', company_shortId)
      .maybeSingle(),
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
    companySchemaData: companySchemaData,
    loading: isLoading,
    error: errorCompanySchemaData,
    refreshCompanySchema: mutate
  };
};

export const getCompanyCurrencyQueriesSWR = (company_shortId: any) => {

  const supabase = createClient();

  const {
    data: companyCurrencyData,
    count,
    error: errorCompanyCurrencyData,
    isLoading,
    mutate
  } = useQuery(
    supabase
      .from(`companies`)
      .select(`currency`)
      .eq('short_id', company_shortId)
      .maybeSingle(),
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
    companyCurrencyData: companyCurrencyData,
    loading: isLoading,
    error: errorCompanyCurrencyData,
    refreshCompanyCurrency: mutate
  };
};