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
  Settings2,
  TicketCheck,
  TicketPercent,
  X
} from 'lucide-react';
import { getPosDetailByIdQueriesSWR } from '@/supabase/queries/posDetailsQueriesSWR';
import { Toggle } from '@/components/ui/toggle';
import { useState } from 'react';

export function PosIdentifierDetailPopup({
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
    posDetailByIdData,
    refreshPosDetailById,
    loading: posDetailByIdLoading,
    error: posDetailByIdError
  } = getPosDetailByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const settingTriggers = [
    { key: 'tableNumber_auto', label: 'Auto Assign Table number' }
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
              {posDetailByIdLoading ? (
                <div className="p-4 pt-4">Loading...</div>
              ) : (
                <div className="p-4 pt-4 flex flex-col">
                  <div className="font-bold text-xl mb-4 flex items-center gap-2">
                    {posDetailByIdData?.pos_id +' - '+ posDetailByIdData?.pos_title}
                  </div>
                  {/* <div className="mb-2">{posDetailByIdData?.description}</div> */}

                  {posDetailByIdData?.id && (
                    <div className="flex items-center gap-2 mb-2 rounded-lg w-fit">
                      <div className='font-bold'>Table Type: </div>
                      <div>{posDetailByIdData?.table_type}</div>
                    </div>
                  )}

                  <hr className="text-gray-400 my-2 mb-4 dark:text-neutral-500"></hr>

                  {posDetailByIdData && (
                    <div className="flex flex-col gap-2 mb-4">
                      <div className="flex-row flex gap-2 font-bold">
                        <Settings2 />
                        {'Settings'}
                      </div>
                      {settingTriggers.map((permission) => (
                        <div
                          key={permission.key}
                          className="flex items-center gap-2"
                        >
                          <span>{permission.label}</span>
                          {posDetailByIdData?.[permission.key] ? (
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
                    {posDetailByIdData?.updated_at
                      ? moment
                          .utc(posDetailByIdData?.updated_at)
                          .local()
                          .format('DD MMM YYYY hh:mm A')
                      : 'No time recorded'}
                  </div>
                  <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                    Created at:{' '}
                    {posDetailByIdData?.created_at
                      ? moment
                          .utc(posDetailByIdData?.created_at)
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
