import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import ItemsMain from '@/components/dashboard/items';
import ItemsModifyPage from '@/components/dashboard/items/itemModifyPage';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function EditItem({
  params
}: {
  params: { companyID: string, itemID: string };
}) {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  return <ItemsModifyPage user={user} userDetails={userDetails} mode={'edit'} itemId={params.itemID} />;
}
