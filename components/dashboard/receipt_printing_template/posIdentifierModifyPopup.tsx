'use client';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip,
  Select,
  SelectItem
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
  getPosDetailByIdQueriesSWR,
  getPosDetailsQueriesSWR_InfiniteScroll
} from '@/supabase/queries/posDetailsQueriesSWR';
import { Switch } from '@/components/ui/switch';

export function PosIdentifierModifyPopup({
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
    posDetailByIdData,
    refreshPosDetailById,
    loading: posDetailByIdLoading,
    error: posDetailByIdError
  } = getPosDetailByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    posDetailsData: posDetailsData_lazyLoad,
    refreshPosDetails: refreshPosDetailss_lazyLoad,
    loading: posDetailsLoading_lazyLoad,
    loadMore: loadMorePosDetailss_lazyLoad
  } = getPosDetailsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const [posId, setPosId] = useState('');
  const [posTitle, setPosTitle] = useState('');
  const [posTableType, setPosTableType] = useState('');

  const handleInsert = async () => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('pos_details')
        .insert([
          {
            pos_id: posId,
            pos_title: posTitle,
            table_type: posTableType,
            ...settingTriggerStates,
          }
        ])
        .select();

      if (error) throw error;
      refreshPosDetailss_lazyLoad();
      onOpenChange(false);
      setPosId('');
      setPosTitle('');
      setPosTableType('');
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('pos_details')
        .update([
          {
            pos_id: posId,
            pos_title: posTitle,
            table_type: posTableType,
            ...settingTriggerStates,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', itemId);

      if (error) throw error;
      refreshPosDetailss_lazyLoad();
      onOpenChange(false);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleDelete = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('pos_details')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      refreshPosDetailss_lazyLoad();
      onOpenChange(false);
    } catch (error) {
      alert('Error delete data:' + JSON.stringify(error));
    }
  };

  const settingTriggers = [
    { key: 'tableNumber_auto', label: 'Auto Assign Table number' }
  ];

  const [settingTriggerStates, setSettingTriggerStates] = useState(
    settingTriggers.reduce((acc, { key }) => ({ ...acc, [key]: false }), {})
  );
  const toggleTrigger = (key: string) => {
    setSettingTriggerStates((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    if (posDetailByIdData && mode === 'edit') {
      setPosId(posDetailByIdData.pos_id);
      setPosTitle(posDetailByIdData.pos_title);
      setSettingTriggerStates({
        tableNumber_auto: posDetailByIdData.tableNumber_auto
      });
      setPosTableType(posDetailByIdData.table_type);
    }
  }, [posDetailByIdData, itemId]);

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
                  {mode === 'add' ? 'Add ' : 'Edit '} POS ID
                </div>
                <div className="px-4 font-normal text-zinc-400">
                  *For POS Settings
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      POS ID
                    </Label>
                    <Input
                      className="col-span-3"
                      placeholder='POS001'
                      value={posId}
                      onChange={(e) => setPosId(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      POS Title
                    </Label>
                    <Input
                      className="col-span-3"
                      placeholder='Cashier'
                      value={posTitle}
                      onChange={(e) => setPosTitle(e.target.value)}
                    />
                  </div>

                  <hr className="text-gray-400 my-2 dark:text-neutral-500"></hr>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      Table Type
                    </Label>
                    <Select
                      className="col-span-3"
                      placeholder="Select a type"
                      defaultSelectedKeys={
                        mode === 'add' ? ['Numeric'] : [posTableType]
                      }
                      onSelectionChange={(keys) =>
                        setPosTableType(keys.currentKey || '')
                      }
                    >
                      {[
                        { key: 'Numeric', label: 'Numeric' },
                        {
                          key: 'AlphaNumeric',
                          label: 'AlphaNumeric (A1, A2...)'
                        }
                      ].map((item) => (
                        <SelectItem key={item.key}>{item.label}</SelectItem>
                      ))}
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 grid-rows-1 grid-flow-col items-center gap-4 px-4">
                    {settingTriggers.map(({ key, label }) => (
                      <div
                        key={key}
                        className="grid grid-cols-2 items-center gap-4"
                      >
                        <Label htmlFor={key} className="text-right capitalize">
                          {label}
                        </Label>
                        <Switch
                          checked={settingTriggerStates[key]}
                          onCheckedChange={() => toggleTrigger(key)}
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
