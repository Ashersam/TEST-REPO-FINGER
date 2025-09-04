import ModifiersMain from '@/components/dashboard/modifiers';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function Modifiers({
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

  return <ModifiersMain user={user} userDetails={userDetails} />;
}
