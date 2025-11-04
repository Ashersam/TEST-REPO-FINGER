// Auth Imports
import { IRoute } from '@/types/types';
import {
  Armchair,
  ArrowBigLeft,
  Banknote,
  Box,
  Building2,
  Coins,
  FileChartColumn,
  Folder,
  HandCoins,
  MonitorCog,
  Printer,
  ReceiptText,
  SlidersHorizontal,
  Store,
  TicketPercent,
  UserRoundCog,
  Utensils,
  UtensilsCrossed
} from 'lucide-react';
import { redirect, usePathname, useRouter } from 'next/navigation';
import {
  HiOutlineHome,
  HiOutlineCpuChip,
  HiOutlineUsers,
  HiOutlineUser,
  HiOutlineCog8Tooth,
  HiOutlineCreditCard,
  HiOutlineDocumentText,
  HiOutlineCurrencyDollar
} from 'react-icons/hi2';

// const getCompanyID = (): string | undefined => {
//   if (typeof window !== 'undefined') {
//     return localStorage.getItem('companyID') || 'defaultCompanyIDtesting';
//   }
//   return 'defaultCompanyIDtesting';
// };

const getCompanyID = (): string => {
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    const pathSegments = url.pathname.split('/');
    const index = pathSegments.indexOf('dashboard');
    if (index !== -1 && pathSegments[index + 1]){
      return pathSegments[index + 1]
    } else{
      if(index > 1){
        window.location.reload();
      }
      return 'defaultCompanyID';
    }
  }
};

const companyID = getCompanyID();

// const companyID = useCompanyID();

export const routes: IRoute[] = [
  {
    name: 'Companies',
    path: `/dashboard`,
    icon: <Building2 className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
    collapse: false,
    requiredCompanyId: false
  },
  {
    name: 'Main Dashboard',
    path: `/dashboard/${companyID}/main`,
    icon: <HiOutlineHome className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
    collapse: false,
    requiredCompanyId: true
  },
  {
    name: 'Items',
    path: ``,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Items List',
        path: `/dashboard/${companyID}/items`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Item Details',
        path: `/dashboard/${companyID}/items/itemDetails`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
        hidden: true
      },
      {
        name: 'Add Item',
        path: `/dashboard/${companyID}/items/addItem`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Edit Item',
        path: `/dashboard/${companyID}/items/editItem`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
        hidden: true
      },
      {
        name: 'Categories List',
        path: `/dashboard/${companyID}/categories`,
        icon: (
          <Folder className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        ),
      },
    ]
  },
  {
    name: 'Modifiers',
    path: `/dashboard/${companyID}/modifiers`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Modifiers List',
        path: `/dashboard/${companyID}/modifiers`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Add Modifier',
        path: `/dashboard/${companyID}/modifiers/addModifier`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Edit Modifier',
        path: `/dashboard/${companyID}/modifiers/editModifier`,
        icon: <Box className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
        hidden: true
      }
    ]
  },
  {
    name: 'Table',
    path: `/dashboard/${companyID}/tables`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Table List',
        path: `/dashboard/${companyID}/tables`,
        icon: <Armchair className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Add Table',
        path: `/dashboard/${companyID}/tables/addTable`,
        icon: <Armchair className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Edit Table',
        path: `/dashboard/${companyID}/tables/editTable`,
        icon: <Armchair className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
        hidden: true
      }
    ]
  },
  {
    name: 'Outlets',
    path: `/dashboard/${companyID}/outlets`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Outlet List',
        path: `/dashboard/${companyID}/outlets`,
        icon: <Store className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Add Outlet',
        path: `/dashboard/${companyID}/outlets/addOutlet`,
        icon: <Store className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Edit Outlet',
        path: `/dashboard/${companyID}/outlets/editOutlet`,
        icon: <Store className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
        hidden: true
      }
    ]
  },
  {
    name: 'Tax',
    path: `/dashboard/${companyID}/tax`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Tax List',
        path: `/dashboard/${companyID}/tax`,
        icon: <Coins className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Add Tax',
        path: `/dashboard/${companyID}/tax/addTax`,
        icon: <Coins className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
      },
      {
        name: 'Edit Tax',
        path: `/dashboard/${companyID}/tax/editTax`,
        icon: <Coins className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
        hidden: true
      }
    ]
  },
  {
    name: 'Promotions',
    path: `/dashboard/${companyID}/modifiers`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Promo codes',
        path: `/dashboard/${companyID}/promo_codes`,
        icon: (
          <TicketPercent className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Add Promo Code',
        path: `/dashboard/${companyID}/promo_codes/addPromoCode`,
        icon: (
          <TicketPercent className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Edit Promo Code',
        path: `/dashboard/${companyID}/promo_codes/editPromoCode`,
        icon: (
          <TicketPercent className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        ),
        hidden: true
      }
    ]
  },
  {
    name: 'Transactions',
    path: `/dashboard/${companyID}/transactions`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Sales Summary',
        path: `/dashboard/${companyID}/viewSalesSummary`,
        icon: (
          <FileChartColumn className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Items Summary',
        path: `/dashboard/${companyID}/viewItemsSummary`,
        icon: (
          <FileChartColumn className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Exception Sales Summary',
        path: `/dashboard/${companyID}/viewExceptionSalesSummary`,
        icon: (
          <FileChartColumn className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Transactions Records',
        path: `/dashboard/${companyID}/viewTransactionRecords`,
        icon: (
          <ReceiptText className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
    ]
  },
  {
    name: 'Report',
    path: `/dashboard/${companyID}/reports`,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Daily Sales',
        path: `/dashboard/${companyID}/dailySalesReport`,
        icon: (
          <FileChartColumn className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      }
    ]
  },
  {
    label: 'For POS App',
    divider: true,
    path: '/',
    name: '',
    requiredCompanyId: true
  },
  {
    name: 'App Settings',
    path: ``,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'POS Identifier',
        path: `/dashboard/${companyID}/pos_identifiers`,
        icon: (
          <MonitorCog className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Operators',
        path: `/dashboard/${companyID}/operators`,
        icon: (
          <UserRoundCog className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Kitchen Printing Assigns',
        path: `/dashboard/${companyID}/kp_assigns`,
        icon: (
          <Printer className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Receipt Printing Template',
        path: `/dashboard/${companyID}/receipt_printing_template`,
        icon: (
          <ReceiptText className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      }
    ]
  },
  {
    name: 'Sales Settings',
    path: ``,
    collapse: true,
    requiredCompanyId: true,
    children: [
      {
        name: 'Sales Category',
        path: `/dashboard/${companyID}/sales_categories`,
        icon: (
          <Utensils className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Refund Types',
        path: `/dashboard/${companyID}/refund_types`,
        icon: (
          <HandCoins className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      },
      {
        name: 'Payment Options',
        path: `/dashboard/${companyID}/payment_options`,
        icon: (
          <Banknote className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
        )
      }
    ]
  },
  {
    label: 'Others',
    divider: true,
    path: '/',
    name: '',
    requiredCompanyId: true,
  },
  {
    name: 'Company Settings',
    path: `/dashboard/${companyID}/company_settings`,
    icon: (
      <SlidersHorizontal className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
    ),
    collapse: false,
    requiredCompanyId: true
  },
  {
    name: 'Back to company list',
    path: `/dashboard/`,
    icon: (
      <ArrowBigLeft className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
    ),
    collapse: false,
    requiredCompanyId: true
  },
  {
    name: 'Profile Settings',
    path: `/settings`,
    icon: (
      <HiOutlineCog8Tooth className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
    ),
    collapse: false
  },
  // {
  //   name: 'AI Chat',
  //   path: `/dashboard/${companyID}/ai-chat`,
  //   icon: (
  //     <HiOutlineCpuChip className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
  //   ),
  //   collapse: false,
  //   requiredCompanyId: true
  // },
  
  // {
  //   name: 'AI Generator',
  //   path: `/dashboard/${companyID}/ai-generator`,
  //   icon: (
  //     <HiOutlineDocumentText className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
  //   ),
  //   collapse: false,
  //   disabled: true,
  //   requiredCompanyId: true
  // },
  // {
  //   name: 'AI Assistant',
  //   path: `/dashboard/${companyID}/ai-assistant`,
  //   icon: <HiOutlineUser className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />,
  //   collapse: false,
  //   disabled: true,
  //   requiredCompanyId: true
  // },
  // {
  //   name: 'Users List',
  //   path: `/dashboard/${companyID}/users-list`,
  //   icon: (
  //     <HiOutlineUsers className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
  //   ),
  //   collapse: false,
  //   disabled: true,
  //   requiredCompanyId: true
  // },
  // {
  //   name: 'Subscription',
  //   path: `/dashboard/${companyID}/subscription`,
  //   icon: (
  //     <HiOutlineCreditCard className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
  //   ),
  //   collapse: false,
  //   disabled: true,
  //   requiredCompanyId: true
  // },
  // {
  //   name: 'Landing Page',
  //   path: '/home',
  //   icon: (
  //     <HiOutlineDocumentText className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
  //   ),
  //   collapse: false,
  //   disabled: true
  // },
  // {
  //   name: 'Pricing Page',
  //   path: '/pricing',
  //   icon: (
  //     <HiOutlineCurrencyDollar className="-mt-[7px] h-4 w-4 stroke-2 text-inherit" />
  //   ),
  //   collapse: false,
  //   disabled: true
  // }
];
