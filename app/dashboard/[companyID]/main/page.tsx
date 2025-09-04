import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function Account({
  params
}: {
  params: { companyID: string };
}) {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  // const { companyID } = params;

  // const [user_companyDetails] = await Promise.all([
  //   getCompanyPermission(supabase, user, companyID)
  // ]);

  // console.log('testing details' + companyID + user_companyDetails);

  // if (!user) {
  //   return redirect('/signin');
  // } else if (!user_companyDetails) {
  //   return redirect('/error');
  // }

  return <Main user={user} userDetails={userDetails} />;
}
