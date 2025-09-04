import { createClient } from '@/utils/supabase/server';
import { getUser, getUserDetails } from '@/utils/supabase/queries';
import { getCompanyPermission_nocache } from '@/utils/supabase/queries_nocache';
import { redirect, usePathname } from 'next/navigation';
import { headers } from 'next/headers';

export async function usePagePermissionCheck() {
  const supabase = createClient();
  const headersList = headers();
  const url = headersList.get('referer');
  const companyID = url?.split('dashboard/')?.[1]?.split('/')?.[0];

  const [user, userDetails] = await Promise.all([
    getUser(supabase),
    getUserDetails(supabase)
  ]);

  if (!user && !url?.includes('/signin')) {
    return redirect('/signin');
  }

  const userCompanyDetails = await
    getCompanyPermission_nocache(supabase, user ?? null, companyID);

  // if (userCompanyDetails){
  //   console.log('User Company Details:', userCompanyDetails);
  // }

//   console.error('id ' + companyID + ' company');
//   console.error(
//     'test' + userCompanyDetails + companyID + (companyID && !userCompanyDetails)
//   );

  if ((companyID && !userCompanyDetails) || companyID === 'defaultCompanyID') {
    return redirect('/error');
  }

  return { user, userDetails };
}
