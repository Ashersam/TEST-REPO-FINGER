import TableMain from '@/components/dashboard/tables';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function Tables({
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

  return <TableMain user={user} userDetails={userDetails} />;
}
