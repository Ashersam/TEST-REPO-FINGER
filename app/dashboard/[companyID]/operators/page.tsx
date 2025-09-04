import OperatorsMain from '@/components/dashboard/operators';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function Operators({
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

  return <OperatorsMain user={user} userDetails={userDetails} />;
}
