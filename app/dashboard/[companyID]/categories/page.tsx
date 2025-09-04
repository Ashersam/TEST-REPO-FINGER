import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';
import CategoriesMain from '@/components/dashboard/categories';

export default async function Categories({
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

  return <CategoriesMain user={user} userDetails={userDetails} />;
}
