import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';
import { createClient } from './utils/supabase/server';

import { redirect } from 'next/navigation';
import {
  getCompanyPermission_nocache,
  getUser_nocache
} from './utils/supabase/queries_nocache';

export async function middleware(request: NextRequest) {
  const sessionResponse = await updateSession(request);
  if (sessionResponse) {
    return sessionResponse;
  }

  const supabase = createClient();
  const url = request.nextUrl.clone();
  const companyIDMatch = url.pathname.match(/^\/dashboard\/([^/]+)/);
  const companyID = companyIDMatch ? companyIDMatch[1] : null;

  const [user] = await Promise.all([getUser_nocache(supabase)]);

  if (!user && !request.nextUrl.pathname.startsWith('/signin')) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  const [userCompanyDetails] = await Promise.all([
    getCompanyPermission_nocache(supabase, user ?? null, companyID)
  ]);

  if (userCompanyDetails){
    alert('User has permission to access this company '+ userCompanyDetails);

  }

  if (!userCompanyDetails && companyID) {
    return NextResponse.redirect(new URL('/error', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'
  ]
};
