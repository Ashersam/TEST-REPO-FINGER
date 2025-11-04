/*eslint-disable*/
'use client';

import MainChart from '@/components/dashboard/main/cards/MainMonthlySalesChart';
import MainDashboardTable from '@/components/dashboard/main/cards/MainDashboardTable';
import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import {
  getItemsQueriesSWR,
  getItemsQueriesSWR_InfiniteScroll,
  getItemsQueriesSWR_length
} from '@/supabase/queries/itemsQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { ItemDetailPopup } from './itemDetailPopup';
import {
  Chip,
  getKeyValue,
  Input,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure
} from "@heroui/react";
import { Boxes, Eye, EyeOff, LoaderCircle, Search } from 'lucide-react';
import Link from 'next/link';
import ItemCardMenu from '@/components/card/ItemCardMenu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import { TbBoxOff } from 'react-icons/tb';
import getSymbolFromCurrency from 'currency-symbol-map';
import currencyCodes from 'currency-codes'; 
import Dinero from 'dinero.js';
import { createClient } from '@/utils/supabase/client';
import { getAllTablesQueriesSWR } from '@/supabase/queries/getTablesQueriesSWR';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function ItemsMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const {
    itemsLength,
    refreshItemsLength,
    error: itemsLengthError,
    loading: itemsLoading
  } = getItemsQueriesSWR_length(companySchemaData?.company_schema);
  // alert(itemsLengthError && itemsLengthError);

  const { tablesData, loading, error } = getAllTablesQueriesSWR("public");
  if (!loading && !error) {
    console.log("Tables:", tablesData);
  }
  const defaultCurrency = companySchemaData?.currency || 'MYR';
  const currencyInfo = currencyCodes.code(defaultCurrency);

  const [searchTerm, setSearchTerm] = useState('');
  const {
    itemsData: itemData_lazyLoad,
    refreshItems: refreshItems_lazyLoad,
    loading: itemsLoading_lazyLoad,
    loadMore: loadingMore_lazyLoad
  } = getItemsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema, searchTerm);
  const [isSearchLoading, setIsSearchLoading] = useState(itemsLoading_lazyLoad);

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
    if (isBottom && !itemsLoading_lazyLoad) {
      loadingMore_lazyLoad && loadingMore_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, itemsLoading_lazyLoad, loadingMore_lazyLoad]);

  const [isVisible, setIsVisible] = useState(true);

  const supabase = createClient();
  const handleVisibilityChange = async (
    itemId: string,
    newVisibility: boolean
  ) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData?.company_schema)
        .from('items')
        .update({ isVisible: newVisibility })
        .eq('id', itemId);

      if (error) throw error;

      refreshItems_lazyLoad();
    } catch (error) {
      alert('Error updating item visibility' + JSON.stringify(error));
      console.error('Error updating item visibility:', error);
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
        {itemsLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg ">
              <div className="font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                Total - {itemsLength} items
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary">
                  <Link href="items/addItem">Add Item</Link>
                </Button>
                <Input
                  labelPlacement="outside"
                  placeholder="Search ..."
                  startContent={
                    <Search className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                  }
                  type="text"
                  // isDisabled={itemsLoading_lazyLoad}
                  value={searchTerm}
                  onValueChange={(value) => {
                    setSearchTerm(value);
                  }}
                />
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {/* <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
              <MainDashboardTable tableData={itemsData} />
            </div> */}
            <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
              <Table
                aria-label="Items Data"
                bottomContent={
                  <>
                    {loadingMore_lazyLoad ? (
                      <Skeleton className="h-10 rounded-md" />
                    ) : (
                      <div className="px-3 font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                        {itemData_lazyLoad?.length} items
                      </div>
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
                  <TableColumn>Items</TableColumn>
                  <TableColumn align="center">Price</TableColumn>
                  <TableColumn align="center">Status</TableColumn>
                  <TableColumn align="end">Actions</TableColumn>
                </TableHeader>
                <TableBody>
                  <>
                    {itemData_lazyLoad?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="transition-all rounded-lg">
                          <div
                            onClick={() => handleOpenModal(item.id)}
                            className="hover:text-primary cursor-pointer"
                          >
                            <div className="font-bold text-md">
                              {item.title_name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Chip
                            className="capitalize"
                            color={'default'}
                            size="sm"
                            variant="flat"
                          >
                            {getSymbolFromCurrency(companySchemaData.currency)}
                            {Dinero({ amount: item.price, 
                              currency: companySchemaData.currency,
                              precision: defaultCurrency === 'IDR' ? 0 : currencyInfo?.digits ?? 2
                            }).toFormat(defaultCurrency === 'IDR' ? '0,0' : currencyInfo?.digits === 0 ? '0,0' : `0,0.${'0'.repeat(currencyInfo?.digits ?? 2)}`)}
                          </Chip>
                        </TableCell>
                        <TableCell>
                          <Chip
                            className="capitalize"
                            color={item.isVisible? 'success' : 'warning'}
                            size="sm"
                            variant="flat"
                          >
                            {item.isVisible ? 'Selling' : 'Hidden'}
                          </Chip>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-row justify-end">
                            <Tooltip
                              content="Click to hide from client"
                              showArrow={true}
                            >
                              <Toggle
                                pressed={false}
                                onPressedChange={() => {
                                  handleVisibilityChange(
                                    item.id,
                                    !item.isVisible
                                  );
                                }}
                              >
                                {item.isVisible ? (
                                  <Eye size={16} />
                                ) : (
                                  <EyeOff
                                    size={16}
                                    className="text-destructive"
                                  />
                                )}
                              </Toggle>
                            </Tooltip>
                            {/* <Tooltip
                              content="Click to mark as out of stock"
                              showArrow={true}
                            >
                              <Toggle
                                pressed={false}
                                onPressedChange={() => {
                                  setIsVisible((prev) => !prev);
                                }}
                              >
                                {isVisible ? (
                                  <Boxes size={16} />
                                ) : (
                                  <TbBoxOff className="text-destructive" />
                                )}
                              </Toggle>
                            </Tooltip> */}
                            <ItemCardMenu
                              vertical={true}
                              itemId={item.id}
                              itemName={item.title_name}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                </TableBody>
              </Table>
              {selectedItemId && (
                <ItemDetailPopup
                  itemId={selectedItemId}
                  isOpen={modalDisclosure.isOpen}
                  onOpenChange={modalDisclosure.onClose}
                />
              )}

              {/* <Button onClick={loadingMore_lazyLoad}>Load</Button> */}
            </div>
          </div>
        )}
      </DashboardLayout>
    </>
  );
}
