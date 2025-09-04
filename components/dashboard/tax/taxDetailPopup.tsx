'use client';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure
} from "@heroui/react";
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import { MapPin } from 'lucide-react';
import { getOutletByIdQueriesSWR } from '@/supabase/queries/outletsQueriesSWR';

export function TaxDetailPopup({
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
    outletByIdData,
    refreshOutletById,
    loading: outletByIdLoading,
    error: outletByIdError
  } = getOutletByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  // const handleInsert = async () => {
  //   try {
  //     const { data, error } = await supabase
  //       .schema(companySchemaData.company_schema)
  //       .from('items')
  //       .insert([
  //         {
  //           title_name: (document.getElementById('name') as HTMLInputElement)
  //             .value,
  //           description: (
  //             document.getElementById('description') as HTMLInputElement
  //           ).value,
  //           price: parseFloat(
  //             (document.getElementById('price') as HTMLInputElement).value
  //           ),
  //           plu_no: 'pluNew01',
  //           category_id: '8',
  //           image_url: '',
  //           enable_modifier_group: false
  //         }
  //       ])
  //       .select();

  //     if (error) throw error;
  //     refreshItems();
  //     onOpenChange(false);
  //     alert('Item inserted:' + data);
  //   } catch (error) {
  //     alert('Error inserting item:' + JSON.stringify(error));
  //   }
  // };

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
                  {outletByIdData.name}
                </div>
                <div className="mb-4">{outletByIdData.description}</div>
                {outletByIdData.location && <div className="flex gap-2 mb-4">
                  <MapPin />
                  {outletByIdData.location}
                </div>}
                
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Last update:{' '}
                  {outletByIdData.updated_at
                    ? moment
                        .utc(outletByIdData?.updated_at)
                        .local()
                        .format('DD MMM YYYY hh:mm A')
                    : 'No time recorded'}
                </div>
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Created at:{' '}
                  {outletByIdData.created_at
                    ? moment
                        .utc(outletByIdData?.created_at)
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
