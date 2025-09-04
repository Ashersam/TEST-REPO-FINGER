'use client';
import { Button } from '@/components/ui/button';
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
  Armchair,
  Boxes,
  CircleDollarSign,
  Store,
  UtensilsCrossed
} from 'lucide-react';
import { getTableByIdQueriesSWR } from '@/supabase/queries/tablesQueriesSWR';
import { useQRCode } from 'next-qrcode';

export function TableDetailPopup({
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
    tableByIdData,
    refreshTableById,
    loading: tableByIdLoading,
    error: tableByIdError
  } = getTableByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const { Canvas } = useQRCode();
  const urlDomain = 'http://localhost:3001';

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
              <div className="p-4 pt-4">
                <div className="font-bold text-xl mb-0">
                  Table - {tableByIdData.table_number}
                </div>
                <div className="mb-4">{tableByIdData.description}</div>
                {tableByIdData.outlets?.name && (
                  <div className="flex gap-2 mb-4">
                    <Store />
                    Outlet:
                    {' ' + tableByIdData.outlets.name}
                  </div>
                )}
                {tableByIdData?.transactions[0] && (
                  <>
                    <div className="flex gap-2 mb-4">
                      <UtensilsCrossed />
                      Last Order:
                      {' ' + tableByIdData.transactions[0].created_at}
                    </div>
                    <div className="flex gap-2 mb-4">
                      <Armchair />
                      Occupancy:
                      <Chip
                        className="capitalize"
                        size="sm"
                        variant="flat"
                        color={
                          !tableByIdData.table_active
                            ? 'default'
                            : tableByIdData.transactions?.[0]?.status ===
                                'Unpaid'
                              ? 'danger'
                              : 'success'
                        }
                      >
                        {!tableByIdData.table_active
                          ? 'Hidden'
                          : tableByIdData.transactions?.[0]?.status === 'Unpaid'
                            ? 'Occupied'
                            : 'Available'}
                      </Chip>
                    </div>
                  </>
                )}

                <div className="border-0 w-fit flex pb-4 flex-col md:flex-row">
                  {/* http://localhost:3000/ordering/a/503e2c48-620c-4f7f-aa9b-6c3ff1bcd6a4/ce042607-1565-4994-a342-8616960bf08c/menu */}
                  <div>{`${urlDomain}/ordering/${companySchemaData.company_sign}/${tableByIdData.outlet_id}/${tableByIdData.id}/menu`}</div>
                  <Canvas
                    text={`${urlDomain}/ordering/${companySchemaData.company_sign}/${tableByIdData.outlet_id}/${tableByIdData.id}/menu`}
                    options={{
                      errorCorrectionLevel: 'M',
                      margin: 3,
                      scale: 4,
                      width: 200,
                      color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                      }
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Last order ID:{' '}
                  {tableByIdData.transactions[0]
                    ? tableByIdData.transactions[0].transaction_id
                    : 'No time recorded'}
                </div>
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Last Invoice Number:{' '}
                  {tableByIdData.transactions[0]
                    ? tableByIdData.transactions[0].invoice_number
                    : 'No time recorded'}
                </div>
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Last order Time:{' '}
                  {tableByIdData.transactions[0]
                    ? moment
                        .utc(tableByIdData.transactions[0].created_at)
                        .local()
                        .format('DD MMM YYYY hh:mm A')
                    : 'No time recorded'}
                </div>
              </div>
            </ModalBody>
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
