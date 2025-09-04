import { SupabaseClient } from '@supabase/supabase-js';
import { cache } from 'react';

export const getUser = cache(async (supabase: SupabaseClient) => {
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
});

export const getUserDetails = cache(async (supabase: SupabaseClient) => {
  // const { data: userDetails } = await supabase
  //   .from('users')
  //   .select('*')
  //   .single();
  return [{true:'true'}];
});

export const getCompanyPermission = cache(
  async (supabase: SupabaseClient, user: any, company_shortId: string) => {
    const { data: userCompanyDetails, error } = await supabase
      .from('user_companies')
      .select('*, companies(company_schema, short_id)')
      .eq('user_id', user.id)
      .eq('companies.short_id', company_shortId)
      .maybeSingle();

    // console.log(userCompanyDetails);

    if (error) {
      return false;
    }
    return !!userCompanyDetails?.companies;
  }
);
