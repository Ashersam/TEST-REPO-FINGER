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
import { Boxes, CalendarFold, TicketCheck, TicketPercent } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import {
  getRefundTypeByIdQueriesSWR,
  getRefundTypesQueriesSWR_InfiniteScroll
} from '@/supabase/queries/refundTypesQueriesSWR';

export function RefundTypesModifyPopup({
  mode = 'add',
  itemId,
  isOpen,
  onOpenChange
}: {
  mode?: 'add' | 'edit';
  itemId?: any;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);

  const {
    refundTypeByIdData,
    refreshRefundTypeById,
    loading: refundTypeByIdLoading,
    error: refundTypeByIdError
  } = getRefundTypeByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    refundTypesData: refundTypesData_lazyLoad,
    refreshRefundTypes: refreshRefundTypess_lazyLoad,
    loading: refundTypesLoading_lazyLoad,
    loadMore: loadMoreRefundTypess_lazyLoad
  } = getRefundTypesQueriesSWR_InfiniteScroll(
    companySchemaData?.company_schema
  );

  const [refundDescription, setRefundDescription] = useState('');
  const [refundDescriptionCN, setRefundDescriptionCN] = useState('');

  useEffect(() => {
    if (refundTypeByIdData && mode === 'edit') {
      setRefundDescription(refundTypeByIdData.refund_desc);
      setRefundDescriptionCN(refundTypeByIdData.refund_desc_chinese);
    }
  }, [refundTypeByIdData]);

  const handleInsert = async () => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('refund_types')
        .insert([
          {
            refund_desc: refundDescription,
            refund_desc_chinese: refundDescriptionCN
          }
        ])
        .select();

      if (error) throw error;
      refreshRefundTypess_lazyLoad();
      onOpenChange(false);
      setRefundDescription('');
      setRefundDescriptionCN('');
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('refund_types')
        .update([
          {
            refund_desc: refundDescription,
            refund_desc_chinese: refundDescriptionCN
          }
        ])
        .eq('id', itemId);

      if (error) throw error;
      refreshRefundTypess_lazyLoad();
      onOpenChange(false);
      // setRefundDescription('');
      // setRefundDescriptionCN('');
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleDelete = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('refund_types')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      refreshRefundTypess_lazyLoad();
      onOpenChange(false);
      alert('Data inserted:' + data);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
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
              <div className="p-4 pt-4 flex flex-col">
                <div className="px-4 font-bold">
                  {mode === 'add' ? 'Add ' : 'Edit '}Refund Remark
                </div>
                <div className="px-4 font-normal text-zinc-400">
                  *For POS app remark selection
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Refund Description
                    </Label>
                    <Input
                      id="name"
                      className="col-span-3"
                      value={refundDescription}
                      onChange={(e) => setRefundDescription(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      Refund Description (CN Translation)
                    </Label>
                    <Input
                      id="username"
                      className="col-span-3"
                      value={refundDescriptionCN}
                      onChange={(e) => setRefundDescriptionCN(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="mx-4">
              {/* {mode === 'edit' && (
                <Button
                  type="submit"
                  onClick={() => handleDelete(itemId)}
                  className="font-bold my-4 bg-red-500"
                >
                  Delete
                </Button>
              )} */}
              <Button
                type="submit"
                onClick={
                  mode === 'add' ? handleInsert : () => handleUpdate(itemId)
                }
                className="font-bold my-4"
              >
                {mode === 'add' ? 'Add' : 'Edit'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
