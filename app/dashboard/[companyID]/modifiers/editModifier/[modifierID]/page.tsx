import ModifierModifyPage from '@/components/dashboard/modifiers/modifierModifyPage';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function EditModifier({
  params
}: {
  params: { companyID: string, modifierID: string };
}) {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  return <ModifierModifyPage user={user} userDetails={userDetails} mode={'edit'} modifierID={params.modifierID} />;
}
