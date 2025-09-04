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
import ModifierModifyPage from '@/components/dashboard/modifiers/modifierModifyPage';
import TableModifyPage from '@/components/dashboard/tables/tableModifyPage';
import OutletModifyPage from '@/components/dashboard/outlets/outletModifyPage';
import TaxModifyPage from '@/components/dashboard/tax/taxModifyPage';
import PromoCodesModifyPage from '@/components/dashboard/promo_codes/promoCodeModifyPage';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function EditPromoCode({
  params
}: {
  params: { companyID: string, ID: string };
}) {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  return <PromoCodesModifyPage user={user} userDetails={userDetails} mode={'edit'} ID={params.ID} />;
}
