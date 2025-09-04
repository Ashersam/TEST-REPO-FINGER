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
  CircleDollarSign,
  MapPin,
  TicketCheck,
  TicketPercent
} from 'lucide-react';
import { getPromoCodeByIdQueriesSWR } from '@/supabase/queries/promoCodesQueriesSWR';

export function PromoCodeDetailPopup({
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
    promoCodeByIdData,
    refreshPromoCodeById,
    loading: promoCodeByIdLoading,
    error: promoCodeByIdError
  } = getPromoCodeByIdQueriesSWR(companySchemaData?.company_schema, itemId);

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
              {promoCodeByIdLoading ? (
                <div className="p-4 pt-4">Loading...</div>
              ) : (
                <div className="p-4 pt-4 flex flex-col">
                  <div className="font-bold text-xl mb-0 flex items-center gap-2">
                    {promoCodeByIdData?.title}
                    <Chip
                      className="capitalize"
                      color={
                        promoCodeByIdData?.is_discount_active
                          ? 'success'
                          : 'danger'
                      }
                      size="sm"
                      variant="flat"
                    >
                      {promoCodeByIdData?.is_discount_active
                        ? 'Active'
                        : 'Inactive'}
                    </Chip>
                  </div>
                  <div className="mb-2">{promoCodeByIdData?.description}</div>

                  {promoCodeByIdData.promo_code && (
                    <div className="inline-flex gap-2 mb-4 bg-zinc-100 dark:bg-zinc-700 rounded-lg p-2 font-bold w-fit">
                      <TicketPercent />
                      {promoCodeByIdData.promo_code}
                    </div>
                  )}

                  {promoCodeByIdData.is_period_enabled && (
                    <div className="flex flex-col gap-2 mb-4">
                      <div className="flex-row flex gap-2">
                        <CalendarFold />
                        <Chip
                          className="capitalize"
                          color={
                            promoCodeByIdData?.is_period_enabled
                              ? 'success'
                              : 'danger'
                          }
                          size="sm"
                          variant="flat"
                        >
                          {promoCodeByIdData?.is_period_enabled
                            ? 'Actived Period'
                            : 'Inactive'}
                        </Chip>
                      </div>
                      {moment
                        .utc(promoCodeByIdData.start_date)
                        .local()
                        .format('DD MMM YYYY')}{' '}
                      -{' '}
                      {moment
                        .utc(promoCodeByIdData.end_date)
                        .local()
                        .format('DD MMM YYYY')}
                    </div>
                  )}

                  {promoCodeByIdData.time_used && (
                    <div className="flex gap-2 mb-4">
                      <TicketCheck />
                      Used {promoCodeByIdData.time_used} time
                    </div>
                  )}

                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Last update:{' '}
                    {promoCodeByIdData?.updated_at
                      ? moment
                          .utc(promoCodeByIdData?.updated_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Created at:{' '}
                    {promoCodeByIdData?.created_at
                      ? moment
                          .utc(promoCodeByIdData?.created_at)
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
