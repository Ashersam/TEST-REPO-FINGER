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
  getKpAssignByIdQueriesSWR,
  getKpAssignsQueriesSWR,
  getKpAssignsQueriesSWR_InfiniteScroll,
  getKpAssignsQueriesSWR_length
} from '@/supabase/queries/kpAssignsQueriesSWR';
import { getPosDetailsQueriesSWR } from '@/supabase/queries/posDetailsQueriesSWR';

export function KpAssignModifyPopup({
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
    kpAssignByIdData,
    refreshKpAssignById,
    loading: kpAssignByIdLoading,
    error: kpAssignByIdError
  } = getKpAssignByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
    kpAssignsData: kpAssignsData_lazyLoad,
    refreshKpAssigns: refreshKpAssignss_lazyLoad,
    loading: kpAssignsLoading_lazyLoad,
    loadMore: loadMoreKpAssignss_lazyLoad
  } = getKpAssignsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const {
    kpAssignsData,
    refreshKpAssigns,
    error: kpAssignsError,
    loading: kpAssignsLoading
  } = getKpAssignsQueriesSWR(companySchemaData?.company_schema);

  const {
      posDetailsData: posDetailsData,
      refreshPosDetails: refreshPosDetails,
      loading: posDetailsLoading
    } = getPosDetailsQueriesSWR(companySchemaData?.company_schema);

  const [posId_state, setPosId_state] = useState(kpAssignByIdData?.posId || '');
  const [kpNo_state, setKpNo_state] = useState(1);
  const [kpId_state, setKpId_state] = useState('');
  const [area_state, setArea_state] = useState('');

  useEffect(() => {
    if (kpAssignByIdData && mode === 'edit') {
      setPosId_state(kpAssignByIdData.posId);
      setKpNo_state(kpAssignByIdData.kpNo);
      setKpId_state(kpAssignByIdData.kpId);
      setArea_state(kpAssignByIdData.area);
    }
  }, [kpAssignByIdData]);
  
  const sortedKpAssigns = [...(kpAssignsData || [])].sort((a, b) => b.id - a.id);
  const nextSlNo = sortedKpAssigns[0]?.id ? sortedKpAssigns[0].id + 1 : 1;

  const handleInsert = async () => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('kp_assigns')
        .insert([
          {
            slNo: nextSlNo,
            posId: posId_state,
            kpNo: kpNo_state || 1,
            kpId: kpId_state,
            area: area_state
          }
        ])
        .select();

      if (error) throw error;
      refreshKpAssignss_lazyLoad();
      onOpenChange(false);
      setPosId_state('');
      setKpNo_state(1);
      setKpId_state('');
      setArea_state('');
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('kp_assigns')
        .update([
          {
            posId: posId_state,
            kpNo: kpNo_state || 1,
            kpId: kpId_state,
            area: area_state
          }
        ])
        .eq('id', itemId);

      if (error) throw error;
      refreshKpAssignss_lazyLoad();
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
      refreshKpAssignss_lazyLoad();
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
                  {mode === 'add' ? 'Add ' : 'Edit '}KP assign
                </div>
                <div className="px-4 font-normal text-zinc-400">
                  *For POS printing
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      POS ID
                    </Label>
                    {/* <div className='col-span-3'>
                      <Select
                        value={posId_state}
                        onValueChange={(value) => setPosId_state(value)}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {posDetailsData?.map((pos) => (
                            <SelectItem key={pos.id} value={pos.pos_id}>
                              {pos.pos_id} - {pos.pos_title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div> */}
                    <Select 
                      className="col-span-3" 
                      placeholder="Select an POS ID"
                      items={posDetailsData}
                      defaultSelectedKeys={posId_state}
                      selectedKeys={new Set([posId_state])} 
                      onChange={(e) => setPosId_state(e.target.value)}
                    >
                      {(pos) => <SelectItem key={pos.pos_id}>{pos.pos_id + " - " + pos.pos_title}</SelectItem>}
                    </Select>
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      KPNo 
                    </Label>
                    <Input
                      type="number"
                      placeholder='1'
                      className="col-span-3"
                      value={kpNo_state}
                      onChange={(e) => setKpNo_state(parseInt(e.target.value))}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      KPID (Title)
                    </Label>
                    <Input
                      className="col-span-3"
                      placeholder='Kitchen'
                      value={kpId_state}
                      onChange={(e) => setKpId_state(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      Area (*Optional)
                    </Label>
                    <Input
                      type="text"
                      className="col-span-3"
                      value={area_state}
                      onChange={(e) => setArea_state(e.target.value)}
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
