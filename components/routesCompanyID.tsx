'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

export const useCompanyID = () => {
  const pathname = usePathname();
  return useMemo(() => {
    const pathSegments = pathname.split('/');
    const index = pathSegments.indexOf('dashboard');
    return index !== -1 && pathSegments[index + 1]
      ? pathSegments[index + 1]
      : 'defaultCompanyID';
  }, [pathname]);
};