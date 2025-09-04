import TableModifyPage from '@/components/dashboard/tables/tableModifyPage';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function AddTable({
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

  return <TableModifyPage user={user} userDetails={userDetails} mode={'add'} tableID={''} />;
}
