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
import { getPaymentMethodsQueriesSWR, getPaymentOptionByIdQueriesSWR } from '@/supabase/queries/paymentOptionsQueriesSWR';
import { Toggle } from '@/components/ui/toggle';
import { useState } from 'react';
import { getTaxQueriesSWR } from '@/supabase/queries/taxQueriesSWR';

export function PaymentOptionDetailPopup({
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
    paymentOptionByIdData,
    refreshPaymentOptionById,
    loading: paymentOptionByIdLoading,
    error: paymentOptionByIdError
  } = getPaymentOptionByIdQueriesSWR(companySchemaData?.company_schema, itemId);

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
              {paymentOptionByIdLoading ? (
                <div className="p-4 pt-4">Loading...</div>
              ) : (
                <div className="p-4 pt-4 flex flex-col">
                  <div className="font-bold text-xl mb-4 flex items-center gap-2">
                    Payment - {paymentOptionByIdData?.name}
                  </div>
                  {/* <div className="mb-2">{paymentOptionByIdData?.description}</div> */}

                  <div className="font-bold mb-2">Settings</div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      {'Payment for POS '}
                      <Chip
                        size="md"
                        variant="flat"
                        color={
                          paymentOptionByIdData?.isActive_pos
                            ? 'success'
                            : 'danger'
                        }
                        className="mr-0 capitalize"
                      >
                        {paymentOptionByIdData?.isActive_pos ? 'Yes' : 'No'}
                      </Chip>
                    </div>
                    <div className="flex items-center gap-2">
                      {'Payment for Ordering'}
                      <Chip
                        size="md"
                        variant="flat"
                        color={
                          paymentOptionByIdData?.isActive_ordering
                            ? 'success'
                            : 'danger'
                        }
                        className="mr-0 capitalize"
                      >
                        {paymentOptionByIdData?.isActive_ordering
                          ? 'Yes'
                          : 'No'}
                      </Chip>
                    </div>

                    <hr className="text-gray-400 my-2 dark:text-neutral-500"></hr>

                    <div className="flex items-center gap-2">
                      {'Process change'}
                      <Chip
                        size="md"
                        variant="flat"
                        color={
                          paymentOptionByIdData?.hasChange
                            ? 'success'
                            : 'danger'
                        }
                        className="mr-0 capitalize"
                      >
                        {paymentOptionByIdData?.hasChange ? 'Yes' : 'No'}
                      </Chip>
                    </div>
                    <div className="flex items-center gap-2">
                      {'Cover Price'}
                      <Chip
                        size="md"
                        variant="flat"
                        color={
                          paymentOptionByIdData?.coverPrice > 0
                            ? 'success'
                            : 'danger'
                        }                        className="mr-0 capitalize"
                      >
                        {paymentOptionByIdData?.coverPrice > 0 ? paymentOptionByIdData?.coverPrice : 'No'}
                      </Chip>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500 mt-4">
                    Last update:{' '}
                    {paymentOptionByIdData?.updated_at
                      ? moment
                          .utc(paymentOptionByIdData?.updated_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Created at:{' '}
                    {paymentOptionByIdData?.created_at
                      ? moment
                          .utc(paymentOptionByIdData?.created_at)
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
