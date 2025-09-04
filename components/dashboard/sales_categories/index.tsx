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
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import React from 'react';
import { cn } from '@/lib/utils';
import {
  getSalesCategoriesQueriesSWR,
  getSalesCategoriesQueriesSWR_InfiniteScroll,
  getSalesCategoriesQueriesSWR_length
} from '@/supabase/queries/salesCategoriesQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';
import { SalesCategoryModifyPopup } from './salesCategoryModifyPopup';
import { SalesCategoryDetailPopup } from './salesCategoryDetailPopup';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function SalesCategoriesMain(props: Props) {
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
    salesCategoriesLength,
    refreshSalesCategoriesLength,
    error: modifiersLengthError,
    loading: tablesLoading
  } = getSalesCategoriesQueriesSWR_length(companySchemaData?.company_schema);

  const {
    salesCategoriesData: salesCategoriesData_lazyLoad,
    refreshSalesCategories: refreshSalesCategoriess_lazyLoad,
    loading: salesCategoriesLoading_lazyLoad,
    loadMore: loadMoreSalesCategoriess_lazyLoad
  } = getSalesCategoriesQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const {
    salesCategoriesData,
    refreshSalesCategories,
    loading: salesCategoriesLoading,
    error: salesCategoriesError
  } = getSalesCategoriesQueriesSWR(companySchemaData?.company_schema);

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
    if (isBottom && !salesCategoriesData_lazyLoad) {
      loadMoreSalesCategoriess_lazyLoad && loadMoreSalesCategoriess_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, salesCategoriesData_lazyLoad, loadMoreSalesCategoriess_lazyLoad]);

  const supabase = createClient();

  const handleDelete = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('sales_categories')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      refreshSalesCategoriess_lazyLoad();
      // alert('Data inserted:' + data);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const modalDisclosure_add = useDisclosure();
  const modalDisclosure_edit = useDisclosure();
  const modalDisclosure1 = useDisclosure();
  const modalDisclosure_details = useDisclosure();

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const handleOpenModal_detail = (itemId: string) => {
    setSelectedItemId(itemId);
    modalDisclosure_details.onOpen();
  };

  const [visiblePins, setVisiblePins] = useState<{ [key: string]: boolean }>(
    {}
  );
  const toggleVisibility = (id: string) => {
    setVisiblePins((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {salesCategoriesLoading_lazyLoad ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            {salesCategoriesLength > 1 && (
              <div className="font-medium text-zinc-500 dark:text-zinc-200">
                Total - {salesCategoriesLength || 0} Sales Categories
              </div>
            )}
            <div className="font-medium text-zinc-500 pt-2 dark:text-zinc-200 flex flex-row gap-1">
              <Info />
              Method of services
            </div>
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary" onClick={() => modalDisclosure_add.onOpen()}>
                  <div>Add</div>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {salesCategoriesLoading_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                {salesCategoriesData_lazyLoad && salesCategoriesData_lazyLoad.length > 0 ? (
                  <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                    <Table
                      aria-label="salesCategory Data"
                      bottomContent={
                        <>
                          {loadMoreSalesCategoriess_lazyLoad && (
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
                        <TableColumn align="start">Status</TableColumn>
                        <TableColumn align="end">Actions</TableColumn>
                      </TableHeader>
                      <TableBody>
                        <>
                          {salesCategoriesData_lazyLoad?.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="transition-all rounded-lg">
                                <div
                                onClick={() => handleOpenModal_detail(item.id)}
                                className="hover:text-primary cursor-pointer"
                                >
                                  <div className="font-bold text-md">
                                    {item.categoryName}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="sm"
                                  variant="flat"
                                  className="mr-2 capitalize"
                                >
                                  CN
                                </Chip>{item.categoryName_cn}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="md"
                                  variant="flat"
                                  color={item.isActive ? 'success' : 'warning'}
                                  className="mr-2 capitalize"
                                >
                                  {item.isActive ? "Actived" : "Deactived"}
                                </Chip>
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
                                      title={'Delete - ' + item.categoryName}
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

        <SalesCategoryModifyPopup
          mode={'edit'}
          itemId={selectedItemId}
          isOpen={modalDisclosure_edit.isOpen}
          onOpenChange={modalDisclosure_edit.onClose}
        />
        <SalesCategoryModifyPopup
          mode={'add'}
          isOpen={modalDisclosure_add.isOpen}
          onOpenChange={modalDisclosure_add.onClose}
        />
        {selectedItemId && (
          <SalesCategoryDetailPopup
            itemId={selectedItemId}
            isOpen={modalDisclosure_details.isOpen}
            onOpenChange={modalDisclosure_details.onClose}
          />
        )}
      </DashboardLayout>
    </>
  );
}
