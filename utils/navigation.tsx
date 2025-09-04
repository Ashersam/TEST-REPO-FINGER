import { IRoute } from '@/types/types';
// NextJS Requirement
export const isWindowAvailable = () => typeof window !== 'undefined';

export const findCurrentRoute = (
  routes: IRoute[],
  pathname: string
): IRoute | undefined => {
  for (let route of routes) {
    if (route.items || route.children) {
      const found = findCurrentRoute(route.items || route.children, pathname);
      if (found) return found;
    }
    const pathname_lastSegment = pathname?.split('/').filter(Boolean).pop();
    const pathname_secondLastSegment = pathname?.split('/').filter(Boolean).slice(-2)[0];
    const routeLastSegment = route.path.split('/').filter(Boolean).pop();    
    if (pathname_lastSegment === (routeLastSegment) || pathname_secondLastSegment === (routeLastSegment)) {
      // alert(pathname_lastSegment+routeLastSegment+pathname_secondLastSegment+JSON.stringify(route));
      return route;
    }
  }
};

export const getActiveRoute = (routes: IRoute[], pathname: string): string => {
  const route = findCurrentRoute(routes, pathname);
  return route?.name || 'Default Brand Text';
};

export const getActiveNavbar = (
  routes: IRoute[],
  pathname: string
): boolean => {
  const route = findCurrentRoute(routes, pathname);
  if (route?.secondary) return route?.secondary;
  else return false;
};

export const getActiveNavbarText = (
  routes: IRoute[],
  pathname: string
): string | boolean => {
  return getActiveRoute(routes, pathname) || false;
};
