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
  getOperatorByIdQueriesSWR,
  getOperatorsQueriesSWR_InfiniteScroll
} from '@/supabase/queries/operatorsQueriesSWR';
import { Switch } from '@/components/ui/switch';

export function OperatorModifyPopup({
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
    operatorByIdData,
    refreshOperatorById,
    loading: operatorByIdLoading,
    error: operatorByIdError
  } = getOperatorByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    operatorsData: operatorsData_lazyLoad,
    refreshOperators: refreshOperatorss_lazyLoad,
    loading: operatorsLoading_lazyLoad,
    loadMore: loadMoreOperatorss_lazyLoad
  } = getOperatorsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const [operatorTitle, setOperatorTitle] = useState('');
  const [operatorPin, setOperatorPin] = useState('');

  const handleInsert = async () => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('operators')
        .insert([
          {
            operatorName: operatorTitle,
            pin: operatorPin,
            ...permissionStates
          }
        ])
        .select();

      if (error) throw error;
      refreshOperatorss_lazyLoad();
      onOpenChange(false);
      setOperatorTitle('');
      setOperatorPin('');
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('operators')
        .update([
          {
            operatorName: operatorTitle,
            pin: operatorPin,
            ...permissionStates,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', itemId);

      if (error) throw error;
      refreshOperatorss_lazyLoad();
      onOpenChange(false);
      // setoperatorTitle('');
      // setoperatorPin('');
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleDelete = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('operators')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      refreshOperatorss_lazyLoad();
      onOpenChange(false);
      alert('Data inserted:' + data);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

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

  const [permissionStates, setPermissionStates] = useState(
    opPermission.reduce((acc, { key }) => ({ ...acc, [key]: false }), {})
  );
  const togglePermission = (key: string) => {
    setPermissionStates((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    if (operatorByIdData && mode === 'edit') {
      setOperatorTitle(operatorByIdData.operatorName);
      setOperatorPin(operatorByIdData.pin);
      setPermissionStates({
        isManager: operatorByIdData.isManager,
        ableTransferTable: operatorByIdData.ableTransferTable,
        ableRefunds: operatorByIdData.ableRefunds,
        ableAllVoid: operatorByIdData.ableAllVoid,
        ableReprintReceipt: operatorByIdData.ableReprintReceipt,
        ableViewTrans: operatorByIdData.ableViewTrans,
        ableSplitBill: operatorByIdData.ableSplitBill,
        ableDiscAmt: operatorByIdData.ableDiscAmt,
        ableDiscPercent: operatorByIdData.ableDiscPercent
      });
    }
  }, [operatorByIdData]);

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
                  {mode === 'add' ? 'Add ' : 'Edit '}Operator
                </div>
                <div className="px-4 font-normal text-zinc-400">
                  *For POS Authentication
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Operator Title
                    </Label>
                    <Input
                      className="col-span-3"
                      value={operatorTitle}
                      onChange={(e) => setOperatorTitle(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      PIN number
                    </Label>
                    <Input
                      className="col-span-3"
                      value={operatorPin}
                      onChange={(e) => setOperatorPin(e.target.value)}
                    />
                  </div>

                  <hr className="text-gray-400 my-2 dark:text-neutral-500"></hr>

                  <div className="grid grid-cols-2 grid-rows-5 grid-flow-col items-center gap-4 px-4">
                    {opPermission.map(({ key, label }) => (
                      <div
                        key={key}
                        className="grid grid-cols-2 items-center gap-4"
                      >
                        <Label htmlFor={key} className="text-right capitalize">
                          {label}
                        </Label>
                        <Switch
                          checked={permissionStates[key]}
                          onCheckedChange={() => togglePermission(key)}
                        />
                      </div>
                    ))}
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
