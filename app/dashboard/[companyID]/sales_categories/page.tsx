import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import SalesCategoriesMain from '@/components/dashboard/sales_categories';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function SalesCategories({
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

  return <SalesCategoriesMain user={user} userDetails={userDetails} />;
}
