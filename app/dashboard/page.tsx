import { redirect } from 'next/navigation';
import CompaniesSelection from '@/components/dashboard/companiesSelection';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function Dashboard() {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  if (!user) {
    console.log('Dashboard: User not found');
    return redirect('/signin');
  }

  return <CompaniesSelection user={user} userDetails={userDetails} />;
}
