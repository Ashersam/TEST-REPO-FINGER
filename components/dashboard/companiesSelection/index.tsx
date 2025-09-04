/*eslint-disable*/
'use client';

import MainChart from '@/components/dashboard/main/cards/MainMonthlySalesChart';
import MainDashboardTable from '@/components/dashboard/main/cards/MainDashboardTable';
import DashboardLayout from '@/components/layout';
import { getUserCompaniesQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import tableDataUserReports from '@/variables/tableDataUserReports';
import { User } from '@supabase/supabase-js';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CompaniesSelectionModifyPopup } from './companiesSelectionModifyPopup';
import { useDisclosure } from '@heroui/react';
interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function CompaniesSelection(props: Props) {
  // console.log('user test', props.user);
  const { userCompanyData, refreshUserCompany, error, loading } =
    getUserCompaniesQueriesSWR(props.user?.id);
  // alert('userCompanyData' + userCompanyData);

  const router = useRouter();
  const handleCompanyClick = (companyShortId: string) => {
    // Navigate to the next page (replace with your desired URL structure)
    router.push(`/dashboard/${companyShortId.replace(' ', '-')}/main`);
  };

  const modalDisclosure_add = useDisclosure();

  return (
    <DashboardLayout
      user={props.user}
      userDetails={props.userDetails}
      title="Company selection Page"
      description="Manage the company"
    >
      <div className="h-full w-full">
        <div className="mb-5 flex gap-5 flex-col w-full">
          {/* <MainChart /> */}
          <p>Select a company to continue</p>
          {loading ? (
            <div className="flex items-center justify-center w-full h-[200px]">
              <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {userCompanyData?.map((data, index) => (
                <div key={index} className="flex flex-col">
                  <a
                    href={`/dashboard/${data.companies.short_id.replace(' ', '-')}/main`}
                    className="h-full px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 text-base sm:text-lg dark:border-none dark:bg-zinc-800 dark:text-white border-2 hover:bg-zinc-100 transition-all duration-300 rounded-lg cursor-pointer flex flex-col justify-between"
                  >
                    <h3 className="text-lg font-semibold">
                      {data?.companies?.title}
                    </h3>
                    <p className="mt-2 text-xs text-neutral-500">
                      {data?.companies?.description}
                    </p>
                  </a>
                </div>
              ))}
              {userCompanyData?.length === 0 && (
                <div>
                  <div
                    onClick={() => modalDisclosure_add.onOpen()}
                    className="h-full border-dashed dark:border-zinc-500 px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 text-base sm:text-lg dark:bg-zinc-800 dark:text-white border-2 hover:bg-zinc-100 transition-all duration-300 rounded-lg cursor-pointer flex flex-col justify-between"
                  >
                    <h3 className="text-lg font-semibold">Add New Company</h3>
                    <p className="mt-2 text-xs text-neutral-500">
                      Click here to add a new company
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {/* Conversion and talbes*/}
        <div className="h-full w-full rounded-lg ">
          {/* <MainDashboardTable tableData={itemsData} /> */}
        </div>
        <CompaniesSelectionModifyPopup
          mode={'add'}
          isOpen={modalDisclosure_add.isOpen}
          onOpenChange={modalDisclosure_add.onClose}
          userProps={props}
        />
      </div>
      {/* <div>{JSON.stringify(itemsData)}</div> */}
    </DashboardLayout>
  );
}
