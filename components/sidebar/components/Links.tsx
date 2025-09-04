'use client';

/* eslint-disable */
import NavLink from '@/components/link/NavLink';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel
} from '@/components/ui/sidebar';
import { IRoute } from '@/types/types';
import { ChevronDown, CircleDot, Dot } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PropsWithChildren, useCallback } from 'react';

interface SidebarLinksProps extends PropsWithChildren {
  routes: IRoute[];
  [x: string]: any;
}

export function SidebarLinks(props: SidebarLinksProps) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];

  const { routes } = props;

  // verifies if routeName is the one active (in browser input)
  const activeRoute = useCallback(
    (routeName: string) => {
      const getLastSegment = (path: string) =>
        path.split('/').filter(Boolean).pop()?.toLowerCase() || '';

      const pathname_lastSegment = getLastSegment(pathname || '');
      const routeLastSegment = getLastSegment(routeName);

      return pathname_lastSegment === routeLastSegment;
    },
    [pathname]
  );
  const activeLayout = useCallback(
    (routeName: string) => {
      return pathname?.includes('/dashboard');
    },
    [pathname]
  );

  const adjustLinkPath = (path: string) => {
    // if (companyID && path.includes(`/dashboard/${companyID}`)) {
    //   // Remove `/dashboard/${companyID}` part if companyID exists in the URL
    //   return path.replace(`/dashboard/${companyID}`, '');
    // }
    return path;
  };

  // this function creates the links and collapses that appear in the sidebar (left menu)
  const createLinks = (routes: IRoute[]) => {
    return routes.map((route, index) => {
      if (route.hidden) {
        return null;
      }
      if (route.divider && route.requiredCompanyId && companyID) {
        return (
          <div
            key={route.name + index}
            className={`my-4 flex items-center justify-center`}
          >
            <div className="w-full border-t border-zinc-300 dark:border-zinc-700 relative">
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-black px-2 text-sm text-zinc-600 dark:text-zinc-400">
                {route.label}
              </span>
            </div>
          </div>
        );
      }
      if (route.disabled && companyID) {
        return (
          <div
            key={route.name + index}
            className={`flex w-full max-w-full cursor-not-allowed items-center justify-between rounded-lg py-3 pl-4 font-medium`}
          >
            <div className="w-full items-center justify-center">
              <div className="flex w-full items-center justify-center">
                <div
                  className={`text mr-3 mt-1.5 text-zinc-950 opacity-30 dark:text-white`}
                >
                  {route.icon}
                </div>
                <p
                  className={`mr-auto text-sm text-zinc-950 opacity-30 dark:text-white`}
                >
                  {route.name}
                </p>
              </div>
            </div>
          </div>
        );
      } else if (route.requiredCompanyId && !companyID) {
        return null;
      } else if (
        (route.requiredCompanyId && companyID) ||
        (!route.requiredCompanyId && !companyID && !route.disabled)
      ) {
        if (route.collapse) {
          return (
            //defaultOpen
            <Collapsible className="group/collapsible" key={route.name + index}>
              <SidebarGroup>
                <SidebarGroupLabel asChild>
                  <CollapsibleTrigger>
                    {route.name}
                    <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  {route.children?.map((child, childKey) => {
                    if (child.hidden) return null;

                    return (
                      <div key={child.name + childKey}>
                        <div
                          className={`flex w-full max-w-full items-center justify-between rounded-lg py-3 pl-2 ${
                            activeRoute(child.path.toLowerCase())
                              ? 'bg-primary font-semibold text-white dark:text-zinc-950'
                              : 'font-medium text-zinc-950 dark:text-zinc-400'
                          }`}
                        >
                          <Link
                            href={adjustLinkPath(
                              child.layout
                                ? child.layout + child.path
                                : child.path
                            )}
                            key={child.name + childKey}
                          >
                            <div className="w-full items-center justify-center">
                              <div className="flex w-full items-center justify-center">
                                <div
                                  className={`text mr-3 mt-1.5 ${
                                    activeRoute(child.path.toLowerCase())
                                      ? 'font-semibold text-white dark:text-zinc-950'
                                      : 'text-zinc-950 dark:text-white'
                                  } `}
                                >
                                  {child.icon || (
                                    <Dot className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
                                  )}
                                </div>
                                <p
                                  className={`mr-auto text-sm ${
                                    activeRoute(child.path.toLowerCase())
                                      ? 'font-semibold text-white dark:text-zinc-950'
                                      : 'font-medium text-zinc-950 dark:text-zinc-400'
                                  }`}
                                >
                                  {child.name}
                                </p>
                              </div>
                            </div>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        } else {
          return (
            <div key={route.name + index}>
              <div
                className={`flex w-full max-w-full items-center j ustify-between rounded-lg py-3 pl-4 ${
                  activeRoute(route.path.toLowerCase())
                    ? 'bg-primary font-semibold text-white dark:text-zinc-950'
                    : 'font-medium text-zinc-950 dark:text-zinc-400'
                }`}
              >
                <Link
                  href={adjustLinkPath(
                    route.layout ? route.layout + route.path : route.path
                  )}
                  key={route.name + index}
                >
                  <div className="w-full items-center justify-center">
                    <div className="flex w-full items-center justify-center">
                      <div
                        className={`text mr-3 mt-1.5 ${
                          activeRoute(route.path.toLowerCase())
                            ? 'font-semibold text-white dark:text-zinc-950'
                            : 'text-zinc-950 dark:text-white'
                        } `}
                      >
                        {route.icon}
                      </div>
                      <p
                        className={`mr-auto text-sm ${
                          activeRoute(route.path.toLowerCase())
                            ? 'font-semibold text-white dark:text-zinc-950'
                            : 'font-medium text-zinc-950 dark:text-zinc-400'
                        }`}
                      >
                        {route.name}
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          );
        }
      }
    });
  };
  //  BRAND
  return <>{createLinks(routes)}</>;
}

export default SidebarLinks;
