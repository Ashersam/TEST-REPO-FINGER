import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import ItemsMain from '@/components/dashboard/items';
import ModifiersMain from '@/components/dashboard/modifiers';
import TableMain from '@/components/dashboard/tables';
import ViewTransactionRecordsMain from '@/components/dashboard/viewTransactionRecords';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function ViewTransactionRecords({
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

  return <ViewTransactionRecordsMain user={user} userDetails={userDetails} />;
}
