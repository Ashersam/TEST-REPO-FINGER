import TableModifyPage from '@/components/dashboard/tables/tableModifyPage';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function EditTable({
  params
}: {
  params: { companyID: string, tableID: string };
}) {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  return <TableModifyPage user={user} userDetails={userDetails} mode={'edit'} tableID={params.tableID} />;
}
