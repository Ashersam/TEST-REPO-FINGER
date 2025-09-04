'use client';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip
} from '@heroui/react';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import {
  Boxes,
  CalendarFold,
  Check,
  CircleDollarSign,
  Eye,
  EyeOff,
  FileLock2,
  MapPin,
  TicketCheck,
  TicketPercent,
  X
} from 'lucide-react';
import { getSalesCategoryByIdQueriesSWR } from '@/supabase/queries/salesCategoriesQueriesSWR';
import { Toggle } from '@/components/ui/toggle';
import { useState } from 'react';
import { getTaxQueriesSWR } from '@/supabase/queries/taxQueriesSWR';
import { getCategoryByIdQueriesSWR } from '@/supabase/queries/categoryQueriesSWR';

export function CategoryDetailPopup({
  itemId,
  isOpen,
  onOpenChange
}: {
  itemId: any;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);

  const {
    categoryByIdData,
    refreshCategoryById,
    loading: categoryByIdLoading,
    error: categoryByIdError
  } = getCategoryByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={'center'}
      scrollBehavior={'inside'}
      size={'2xl'}
      classNames={{ closeButton: 'bg-gray-200', body: 'p-0', footer: 'p-0' }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalBody>
              {categoryByIdLoading ? (
                <div className="p-4 pt-4">Loading...</div>
              ) : (
                <div className="p-4 pt-4 flex flex-col">
                  <div className="font-bold text-xl mb-4 flex items-center gap-2">
                    Category - {categoryByIdData?.name}
                  </div>
                  {/* <div className="mb-2">{categoryByIdData?.description}</div> */}

                  {/* <div className="font-bold mb-2">Translation</div>
                  <div className="flex items-center gap-2 mb-4 rounded-lg">
                    {categoryByIdData?.categoryName_cn && (
                      <div className="flex flex-row gap-2">
                        <Chip
                          size="sm"
                          variant="flat"
                          className="mr-0 capitalize"
                        >
                          {'CN'}
                        </Chip>
                        {categoryByIdData?.categoryName_cn}
                      </div>
                    )}
                  </div> */}

                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500 mt-4">
                    Last update:{' '}
                    {categoryByIdData?.updated_at
                      ? moment
                          .utc(categoryByIdData?.updated_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Created at:{' '}
                    {categoryByIdData?.created_at
                      ? moment
                          .utc(categoryByIdData?.created_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                </div>
              )}
            </ModalBody>{' '}
            <ModalFooter>
              {/* <Button
                type="submit"
                onClick={handleInsert}
                className="font-bold m-4"
              >
                Add Item
              </Button> */}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
