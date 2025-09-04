import Settings from '@/components/dashboard/settings';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { getUserDetails, getUser } from '@/utils/supabase/queries';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function SettingsPage() {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();
  if (!user) {
    return redirect('/signin');
  }

  return <Settings userDetails={userDetails} user={user} />;
}
