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
  LoaderCircle,
  TicketX
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import React from 'react';
import { cn } from '@/lib/utils';
import {
  getPromoCodesQueriesSWR,
  getPromoCodesQueriesSWR_InfiniteScroll,
  getPromoCodesQueriesSWR_length
} from '@/supabase/queries/promoCodesQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { PromoCodeDetailPopup } from './promoCodeDetailPopup';
import PromoCodeCardMenu from '@/components/card/PromoCodeCardMenu';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function PromoCodesMain(props: Props) {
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
    promoCodesLength,
    refreshPromoCodesLength,
    error: modifiersLengthError,
    loading: tablesLoading
  } = getPromoCodesQueriesSWR_length(companySchemaData?.company_schema);
  const {
    promoCodesData: promoCodesData_lazyLoad,
    refreshPromoCodes: refreshPromoCodess_lazyLoad,
    loading: promoCodesLoading_lazyLoad,
    loadMore: loadMorePromoCodess_lazyLoad
  } = getPromoCodesQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const {
    promoCodesData,
    refreshPromoCodes,
    loading: promoCodesLoading,
    error: promoCodesError
  } = getPromoCodesQueriesSWR(companySchemaData?.company_schema);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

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
    if (isBottom && !promoCodesData_lazyLoad) {
      loadMorePromoCodess_lazyLoad && loadMorePromoCodess_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, promoCodesData_lazyLoad, loadMorePromoCodess_lazyLoad]);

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
        title: 'Updated promo code status!'
      });
      refreshPromoCodess_lazyLoad();
    } catch (error) {
      alert('Error update promo code:' + JSON.stringify(error));
    }
  };

  const modalDisclosure = useDisclosure();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const handleOpenModal = (itemId: string) => {
    setSelectedItemId(itemId);
    modalDisclosure.onOpen();
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {promoCodesLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            {promoCodesLength > 0 && (
              <div className="font-medium text-zinc-500 dark:text-zinc-200">
                Total - {promoCodesLength || 0} Promo Codes
              </div>
            )}
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary">
                  <Link href="promo_codes/addPromoCode">Add Promo Code</Link>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {promoCodesLoading_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {promoCodesData_lazyLoad &&
                promoCodesData_lazyLoad.length > 0 ? (
                  <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                    <Table
                      aria-label="Items Data"
                      bottomContent={
                        <>
                          {loadMorePromoCodess_lazyLoad && (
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
                        <TableColumn align="center">Promo Code</TableColumn>
                        <TableColumn align="center">Status</TableColumn>
                        <TableColumn align="end">Actions</TableColumn>
                      </TableHeader>
                      <TableBody>
                        <>
                          {promoCodesData_lazyLoad?.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="transition-all rounded-lg">
                                <div
                                  onClick={() => handleOpenModal(item.id)}
                                  className="hover:text-primary cursor-pointer"
                                >
                                  <div className="font-bold text-md">
                                    {item.title}
                                  </div>
                                  <div className="font-light text-sm text-zinc-400">
                                    {item.description}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  className="capitalize"
                                  color={'default'}
                                  size="md"
                                  variant="flat"
                                >
                                  <div className="font-bold">
                                    {item.promo_code}
                                  </div>
                                </Chip>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  className="capitalize"
                                  color={
                                    item.is_discount_active
                                      ? 'success'
                                      : 'danger'
                                  }
                                  size="sm"
                                  variant="flat"
                                >
                                  {item.is_discount_active
                                    ? 'Active'
                                    : 'Inactive'}
                                </Chip>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-row justify-end">
                                  <Tooltip
                                    content="Click to activate/deactivate"
                                    showArrow={true}
                                  >
                                    <Toggle
                                      pressed={false}
                                      onPressedChange={() => {
                                        handleUpdateItem(
                                          item.is_discount_active,
                                          item.id
                                        );
                                      }}
                                    >
                                      {item.is_discount_active ? (
                                        <Eye size={16} />
                                      ) : (
                                        <EyeOff
                                          size={16}
                                          className="text-destructive"
                                        />
                                      )}
                                    </Toggle>
                                  </Tooltip>
                                  <PromoCodeCardMenu
                                    vertical={true}
                                    itemId={item.id}
                                    itemName={item.title}
                                  />
                                  {/* <Tooltip
                                    content="Click to close current order"
                                    showArrow={true}
                                  >
                                    <Button
                                      size="icon"
                                      className="bg-transparent hover:bg-muted"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setIsVisible(!isVisible);
                                      }}
                                    >
                                      <TicketX className="text-destructive" />
                                    </Button>
                                  </Tooltip> */}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </>
                      </TableBody>
                    </Table>

                    {selectedItemId && (
                      <PromoCodeDetailPopup
                        itemId={selectedItemId}
                        isOpen={modalDisclosure.isOpen}
                        onOpenChange={modalDisclosure.onClose}
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full h-[200px] capitalize">
                    <p>No promo codes available</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </DashboardLayout>
    </>
  );
}
