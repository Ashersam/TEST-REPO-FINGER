/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import {
  Chip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure
} from '@heroui/react';
import {
  Boxes,
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  Pencil,
  TicketX,
  Trash2
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import React from 'react';
import { cn } from '@/lib/utils';
import {
  getKpAssignsQueriesSWR,
  getKpAssignsQueriesSWR_InfiniteScroll,
  getKpAssignsQueriesSWR_length
} from '@/supabase/queries/kpAssignsQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import PromoCodeCardMenu from '@/components/card/PromoCodeCardMenu';
import { PromoCodeDetailPopup } from '../promo_codes/promoCodeDetailPopup';
import { ConfirmationModal } from '@/components/confirmationModal';
import { KpAssignModifyPopup } from './kpAssignModifyPopup';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function KpAssignsMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const {
    kpAssignsLength,
    refreshKpAssignsLength,
    error: modifiersLengthError,
    loading: tablesLoading
  } = getKpAssignsQueriesSWR_length(companySchemaData?.company_schema);

  const {
    kpAssignsData: kpAssignsData_lazyLoad,
    refreshKpAssigns: refreshKpAssignss_lazyLoad,
    loading: kpAssignsLoading_lazyLoad,
    loadMore: loadMoreKpAssignss_lazyLoad
  } = getKpAssignsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  // const {
  //   kpAssignsData,
  //   refreshKpAssigns,
  //   loading: kpAssignsLoading,
  //   error: kpAssignsError
  // } = getKpAssignsQueriesSWR(companySchemaData?.company_schema);

  const [isBottom, setIsBottom] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 100
      ) {
        setIsBottom(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isBottom && !kpAssignsData_lazyLoad) {
      loadMoreKpAssignss_lazyLoad && loadMoreKpAssignss_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, kpAssignsData_lazyLoad, loadMoreKpAssignss_lazyLoad]);

  const supabase = createClient();
  const handleUpdateItem = async (
    is_discount_active: any,
    promoCodeID: any
  ) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('promotional_codes')
        .update([
          {
            is_discount_active: !is_discount_active,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', promoCodeID)
        .select();

      if (error) throw error;

      toast({
        title: 'Updated refund remark status!'
      });
      refreshKpAssignss_lazyLoad();
    } catch (error) {
      alert('Error update refund remark:' + JSON.stringify(error));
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
      // alert('Data inserted:' + data);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const modalDisclosure_add = useDisclosure();
  const modalDisclosure_edit = useDisclosure();
  const modalDisclosure1 = useDisclosure();
  const modalDisclosure2 = useDisclosure();

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const handleOpenModal = (itemId: string) => {
    // setSelectedItemId(itemId);
    modalDisclosure_add.onOpen();
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {kpAssignsLoading_lazyLoad ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            {kpAssignsLength > 1 && (
              <div className="font-medium text-zinc-500 dark:text-zinc-200">
                Total - {kpAssignsLength || 0} data
              </div>
            )}
            <div className="font-medium text-zinc-500 pt-2 dark:text-zinc-200 flex flex-row gap-1">
              <Info />
              Printing selection for Kitchen
            </div>
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary" onClick={() => handleOpenModal('')}>
                  <div>Add</div>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {kpAssignsLoading_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {kpAssignsData_lazyLoad && kpAssignsData_lazyLoad.length > 0 ? (
                  <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                    <Table
                      aria-label="Refund Remark Data"
                      bottomContent={
                        <>
                          {loadMoreKpAssignss_lazyLoad && (
                            <Skeleton className="h-10 rounded-md" />
                          )}
                        </>
                      }
                      classNames={{
                        base: 'flex gap-2'
                      }}
                      // selectedKeys={null}
                      // selectionBehavior="replace"
                      // selectionMode="multiple"
                    >
                      <TableHeader>
                        <TableColumn>POSID</TableColumn>
                        <TableColumn>KPNo</TableColumn>
                        <TableColumn align="start">KPID</TableColumn>
                        <TableColumn align="start">area</TableColumn>
                        <TableColumn align="end">Actions</TableColumn>
                      </TableHeader>
                      <TableBody>
                        <>
                          {kpAssignsData_lazyLoad?.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="transition-all rounded-lg">
                                <div
                                // onClick={() => handleOpenModal(item.id)}
                                // className="hover:text-primary cursor-pointer"
                                >
                                  <div className="font-bold text-md">
                                    {item.posId}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="font-bold text-md">
                                  {item.kpNo}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="font-bold text-md">
                                  {item.kpId}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="font-bold text-md">
                                  {item.area ? item.area : 'N/A'}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-row justify-end">
                                  <Tooltip content="Edit" showArrow={true}>
                                    <Toggle
                                      pressed={false}
                                      onPressedChange={() => {
                                        // handleUpdateItem(
                                        //   item.is_discount_active,
                                        //   item.id
                                        // );
                                        setSelectedItemId(item.id);
                                        modalDisclosure_edit.onOpen();
                                      }}
                                    >
                                      <Pencil size={16} />
                                    </Toggle>
                                  </Tooltip>
                                  <Tooltip content="Delete" showArrow={true}>
                                    <Toggle
                                      pressed={false}
                                      onPressedChange={() => {
                                        // handleUpdateItem(
                                        //   item.is_discount_active,
                                        //   item.id
                                        // );
                                        setSelectedItemId(item.id);
                                        modalDisclosure1.onOpen();
                                      }}
                                    >
                                      <Trash2
                                        size={16}
                                        className="text-destructive"
                                      />
                                    </Toggle>
                                  </Tooltip>
                                  {selectedItemId === item.id && (
                                    <ConfirmationModal
                                      title={'Delete - ' + item.refund_desc}
                                      description={
                                        'Are you sure you want to delete this item?'
                                      }
                                      isOpen={modalDisclosure1.isOpen}
                                      onOpenChange={() => {
                                        modalDisclosure1.onOpenChange();
                                        // setSelectedItemId(null);
                                      }}
                                      confirmFunction={() => {
                                        item.id && handleDelete(item.id);
                                        // setSelectedItemId(null);
                                      }}
                                      cancelFunction={() => {
                                        modalDisclosure1.onOpenChange();
                                        // setSelectedItemId(null);
                                      }}
                                    />
                                  )}
                                  {/* <PromoCodeCardMenu
                                    vertical={true}
                                    itemId={item.id}
                                    itemName={item.title}
                                  /> */}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </>
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full h-[200px] capitalize">
                    <p>No data available</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <KpAssignModifyPopup
          mode={'edit'}
          itemId={selectedItemId}
          isOpen={modalDisclosure_edit.isOpen}
          onOpenChange={modalDisclosure_edit.onClose}
        />
        <KpAssignModifyPopup
          mode={'add'}
          isOpen={modalDisclosure_add.isOpen}
          onOpenChange={modalDisclosure_add.onClose}
        />
      </DashboardLayout>
    </>
  );
}
