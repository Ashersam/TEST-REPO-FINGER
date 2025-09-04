import CompanySettingsMain from '@/components/dashboard/company_settings';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function CompanySettings({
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

  return <CompanySettingsMain user={user} userDetails={userDetails} />;
}
