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

export function SalesCategoryDetailPopup({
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
    salesCategoryByIdData,
    refreshSalesCategoryById,
    loading: salesCategoryByIdLoading,
    error: salesCategoryByIdError
  } = getSalesCategoryByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
      taxData,
      refreshTax,
      loading: taxLoading,
      error: taxError
    } = getTaxQueriesSWR(companySchemaData?.company_schema);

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
              {salesCategoryByIdLoading ? (
                <div className="p-4 pt-4">Loading...</div>
              ) : (
                <div className="p-4 pt-4 flex flex-col">
                  <div className="font-bold text-xl mb-4 flex items-center gap-2">
                    {salesCategoryByIdData?.categoryName}
                  </div>
                  {/* <div className="mb-2">{salesCategoryByIdData?.description}</div> */}

                  <div className="font-bold mb-2">Translation</div>
                  <div className="flex items-center gap-2 mb-4 rounded-lg">
                    {salesCategoryByIdData?.categoryName_cn && (
                      <div className="flex flex-row gap-2">
                        <Chip
                          size="sm"
                          variant="flat"
                          className="mr-0 capitalize"
                        >
                          {'CN'}
                        </Chip>
                        {salesCategoryByIdData?.categoryName_cn}
                      </div>
                    )}
                  </div>

                  <div className="font-bold mb-2">Tax Applied</div>
                  <div className="flex items-center gap-2 mb-4 rounded-lg">
                    <div className="flex flex-row gap-2">
                      {!taxLoading && (
                        <div>
                          {taxData?.filter(tax => salesCategoryByIdData?.taxId.includes(tax.id)).map((tax, index) => (
                            <div key={index} className="flex items-center gap-2">
                              {tax.name}
                              <Chip
                                size="md"
                                variant="flat"
                                className="mr-0 capitalize"
                              >
                                {tax.tax_percentage}%
                              </Chip>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500 mt-4">
                    Last update:{' '}
                    {salesCategoryByIdData?.updated_at
                      ? moment
                          .utc(salesCategoryByIdData?.updated_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Created at:{' '}
                    {salesCategoryByIdData?.created_at
                      ? moment
                          .utc(salesCategoryByIdData?.created_at)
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
