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
  getRefundTypesQueriesSWR,
  getRefundTypesQueriesSWR_InfiniteScroll,
  getRefundTypesQueriesSWR_length
} from '@/supabase/queries/refundTypesQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import PromoCodeCardMenu from '@/components/card/PromoCodeCardMenu';
import { PromoCodeDetailPopup } from '../promo_codes/promoCodeDetailPopup';
import { RefundTypesModifyPopup } from './refundTypesModifyPopup';
import { ConfirmationModal } from '@/components/confirmationModal';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function RefundTypesMain(props: Props) {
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
    refundTypesLength,
    refreshRefundTypesLength,
    error: modifiersLengthError,
    loading: tablesLoading
  } = getRefundTypesQueriesSWR_length(companySchemaData?.company_schema);

  const {
    refundTypesData: refundTypesData_lazyLoad,
    refreshRefundTypes: refreshRefundTypess_lazyLoad,
    loading: refundTypesLoading_lazyLoad,
    loadMore: loadMoreRefundTypess_lazyLoad
  } = getRefundTypesQueriesSWR_InfiniteScroll(
    companySchemaData?.company_schema
  );

  const {
    refundTypesData,
    refreshRefundTypes,
    loading: refundTypesLoading,
    error: refundTypesError
  } = getRefundTypesQueriesSWR(companySchemaData?.company_schema);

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
    if (isBottom && !refundTypesData_lazyLoad) {
      loadMoreRefundTypess_lazyLoad && loadMoreRefundTypess_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, refundTypesData_lazyLoad, loadMoreRefundTypess_lazyLoad]);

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
      refreshRefundTypess_lazyLoad();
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
      refreshRefundTypess_lazyLoad();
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
        {refundTypesLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            {refundTypesLength > 0 && (
              <div className="font-medium text-zinc-500 dark:text-zinc-200">
                Total - {refundTypesLength || 0} Refund Remarks
              </div>
            )}
            <div className="font-medium text-zinc-500 pt-2 dark:text-zinc-200 flex flex-row gap-1">
              <Info />
              Selection for POS
            </div>
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary" onClick={() => handleOpenModal('')}>
                  <div>Add Remark</div>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {refundTypesLoading_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {refundTypesData_lazyLoad &&
                refundTypesData_lazyLoad.length > 0 ? (
                  <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                    <Table
                      aria-label="Refund Remark Data"
                      bottomContent={
                        <>
                          {loadMoreRefundTypess_lazyLoad && (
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
                        <TableColumn>Titles</TableColumn>
                        <TableColumn align="start">Translation</TableColumn>
                        <TableColumn align="end">Actions</TableColumn>
                      </TableHeader>
                      <TableBody>
                        <>
                          {refundTypesData_lazyLoad?.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="transition-all rounded-lg">
                                <div
                                // onClick={() => handleOpenModal(item.id)}
                                // className="hover:text-primary cursor-pointer"
                                >
                                  <div className="font-bold text-md">
                                    {item.refund_desc}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                {item.refund_desc_chinese && (
                                  <div className="text-sm pt-1 text-zinc-400">
                                    <Chip
                                      size="sm"
                                      variant="flat"
                                      className="mr-2 capitalize"
                                    >
                                      CN
                                    </Chip>
                                    {item.refund_desc_chinese}
                                  </div>
                                )}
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
                    <p>No refund remarks available</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <RefundTypesModifyPopup
          mode={'edit'}
          itemId={selectedItemId}
          isOpen={modalDisclosure_edit.isOpen}
          onOpenChange={modalDisclosure_edit.onClose}
        />
        <RefundTypesModifyPopup
          mode={'add'}
          isOpen={modalDisclosure_add.isOpen}
          onOpenChange={modalDisclosure_add.onClose}
        />
      </DashboardLayout>
    </>
  );
}
