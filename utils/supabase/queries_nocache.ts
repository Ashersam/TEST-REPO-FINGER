import { SupabaseClient } from '@supabase/supabase-js';

export const getUser_nocache = async (supabase: SupabaseClient) => {
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
};

export const getCompanyPermission_nocache = async (
  supabase: SupabaseClient,
  user: any,
  company_shortId: string
) => {
  if (!user || !company_shortId) {
    return false;
  }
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
};
