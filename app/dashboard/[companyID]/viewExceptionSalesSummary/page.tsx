import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';
import ViewSalesSummaryMain from '@/components/dashboard/viewSalesSummary';
import ViewItemsSummaryMain from '@/components/dashboard/viewItemsSummary';
import ViewExceptionSalesSummaryMain from '@/components/dashboard/viewExceptionSalesSummary';

export default async function ViewExceptionTransactionsSummaryPage({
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

  return <ViewExceptionSalesSummaryMain user={user} userDetails={userDetails} />;
}
