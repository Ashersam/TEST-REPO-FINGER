import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';
import PaymentOptionsMain from '@/components/dashboard/payment_options';

export default async function PaymentOptions({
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

  return <PaymentOptionsMain user={user} userDetails={userDetails} />;
}
