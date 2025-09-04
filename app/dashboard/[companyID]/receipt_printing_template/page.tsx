import Main from '@/components/dashboard/main';
import { redirect } from 'next/navigation';
import {
  getUserDetails,
  getUser,
  getCompanyPermission
} from '@/utils/supabase/queries';
import { createClient } from '@/utils/supabase/server';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';
import ReceiptPrintingTemplateMain from '@/components/dashboard/receipt_printing_template';

export default async function PosIdentifiers({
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

  return <ReceiptPrintingTemplateMain user={user} userDetails={userDetails} />;
}
