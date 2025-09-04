import RefundTypesMain from '@/components/dashboard/refund_types';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function RefundTypes({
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

  return <RefundTypesMain user={user} userDetails={userDetails} />;
}
