import { getUserDetails, getUser } from '@/utils/supabase/queries';

import Chat from '@/components/dashboard/ai-chat';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { usePagePermissionCheck } from '@/hooks/usePagePermissionCheck';

export default async function AiChat() {
  // const supabase = createClient();
  // const [user, userDetails] = await Promise.all([
  //   getUser(supabase),
  //   getUserDetails(supabase)
  // ]);
  const { user, userDetails } = await usePagePermissionCheck();

  if (!user) {
    return redirect('/signin');
  }

  return <Chat user={user} userDetails={userDetails} />;
}
