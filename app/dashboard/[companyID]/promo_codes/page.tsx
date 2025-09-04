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
import OutletMain from '@/components/dashboard/outlets';
import TaxMain from '@/components/dashboard/tax';
import PromoCodesMain from '@/components/dashboard/promo_codes';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function PromoCodes({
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

  return <PromoCodesMain user={user} userDetails={userDetails} />;
}
