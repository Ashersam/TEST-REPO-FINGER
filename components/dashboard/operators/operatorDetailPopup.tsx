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
import { getOperatorByIdQueriesSWR } from '@/supabase/queries/operatorsQueriesSWR';
import { Toggle } from '@/components/ui/toggle';
import { useState } from 'react';

export function OperatorDetailPopup({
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
    operatorByIdData,
    refreshOperatorById,
    loading: operatorByIdLoading,
    error: operatorByIdError
  } = getOperatorByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const opPermission = [
    { key: 'isManager', label: 'Manager Level' },
    { key: 'ableTransferTable', label: 'Able Perform Transfer Table' },
    { key: 'ableRefunds', label: 'Able Perform Refund' },
    { key: 'ableAllVoid', label: 'Able Perform All Void' },
    { key: 'ableReprintReceipt', label: 'Able Perform Reprint Receipt' },
    { key: 'ableViewTrans', label: 'Able to View Transactions' },
    { key: 'ableSplitBill', label: 'Able to Split Bill' },
    { key: 'ableDiscAmt', label: 'Able to perform discount (Amount)' },
    { key: 'ableDiscPercent', label: 'Able to perform discount (Percentage)' }
  ];

  const [visiblePins, setVisiblePins] = useState<{ [key: string]: boolean }>(
    {}
  );
  const toggleVisibility = (id: string) => {
    setVisiblePins((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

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
              {operatorByIdLoading ? (
                <div className="p-4 pt-4">Loading...</div>
              ) : (
                <div className="p-4 pt-4 flex flex-col">
                  <div className="font-bold text-xl mb-4 flex items-center gap-2">
                    {operatorByIdData?.operatorName}
                  </div>
                  {/* <div className="mb-2">{operatorByIdData?.description}</div> */}

                  {operatorByIdData?.id && (
                    <div className="flex items-center gap-2 mb-4 rounded-lg font-bold w-fit">
                      <div>PIN</div>
                      <Chip
                        size="lg"
                        variant="flat"
                        className="mr-0 capitalize"
                      >
                        {visiblePins[operatorByIdData?.id]
                          ? operatorByIdData?.pin
                          : '*'.repeat(
                              Math.max(
                                operatorByIdData?.pin?.toString().length,
                                4
                              )
                            )}
                      </Chip>
                      <Toggle
                        size="sm"
                        onPressedChange={() =>
                          toggleVisibility(operatorByIdData?.id)
                        }
                        className="ml-0"
                      >
                        {visiblePins[operatorByIdData?.id] ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </Toggle>
                    </div>
                  )}

                  {true && (
                    <div className="flex flex-col gap-2 mb-4">
                      <div className="flex-row flex gap-2 font-bold">
                        <FileLock2 />
                        {'Permissions'}
                      </div>
                      {opPermission.map((permission) => (
                        <div
                          key={permission.key}
                          className="flex items-center gap-2"
                        >
                          <span>{permission.label}</span>
                          {operatorByIdData?.[permission.key] ? (
                            <Check
                              size={16}
                              className="text-green-500 bg-green-100 rounded-full"
                            />
                          ) : (
                            <X
                              size={16}
                              className="text-red-500 bg-red-300 rounded-full"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500 mt-4">
                    Last update:{' '}
                    {operatorByIdData?.updated_at
                      ? moment
                          .utc(operatorByIdData?.updated_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Created at:{' '}
                    {operatorByIdData?.created_at
                      ? moment
                          .utc(operatorByIdData?.created_at)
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
