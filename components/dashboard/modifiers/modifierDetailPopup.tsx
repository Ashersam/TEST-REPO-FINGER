'use client';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure
} from '@heroui/react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import {
  getItemByIdQueriesSWR,
  getItemsQueriesSWR
} from '@/supabase/queries/itemsQueriesSWR';
import moment from 'moment';

import Dinero from 'dinero.js';

import { Boxes, CircleDollarSign } from 'lucide-react';
import getSymbolFromCurrency from 'currency-symbol-map';
import { getModifierByIdQueriesSWR } from '@/supabase/queries/modifiersQueriesSWR';

export function ModifierDetailPopup({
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
    modifierByIdData,
    refreshModifierById,
    loading: modifierByIdLoading,
    error: modifierByIdError
  } = getModifierByIdQueriesSWR(companySchemaData?.company_schema, itemId);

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
                  Modifier - {modifierByIdData.name}
                </div>
                <div className="mb-4">{modifierByIdData.description}</div>
                {/* {modifierByIdData.modifier_groups?.name && (
                  <div className="flex gap-2 mb-4">
                    <Boxes />
                    Group:
                    {' ' + modifierByIdData.modifier_groups?.name}
                  </div>
                )} */}
                {/* {modifierByIdData.additional_pricing !== 0 && (
                  <div className="flex gap-2 mb-4">
                    <CircleDollarSign />
                    Additional - {getSymbolFromCurrency('MYR')}
                    {Dinero({
                      amount: modifierByIdData.additional_pricing,
                      currency: 'MYR'
                    }).toFormat('0.00')}
                  </div>
                )} */}
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Last update:{' '}
                  {modifierByIdData.updated_at
                    ? moment
                        .utc(modifierByIdData?.updated_at)
                        .local()
                        .format('DD MMM YYYY hh:mm A')
                    : 'No time recorded'}
                </div>
                <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                  Created at:{' '}
                  {modifierByIdData.created_at
                    ? moment
                        .utc(modifierByIdData?.created_at)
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
