/*eslint-disable*/
'use client';

import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import {
  Chip,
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
import {
  getModifiersQueriesSWR_InfiniteScroll,
  getModifiersQueriesSWR_length
} from '@/supabase/queries/modifiersQueriesSWR';
import ModifierCardMenu from '@/components/card/ModifierCardMenu';
import { ModifierDetailPopup } from './modifierDetailPopup';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function ModifiersMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const {
    modifiersLength,
    refreshModifiersLength,
    error: modifiersLengthError,
    loading: modifiersLoading
  } = getModifiersQueriesSWR_length(companySchemaData?.company_schema);

  const [searchTerm, setSearchTerm] = useState('');
  const {
    modifiersData: modifiersData_lazyLoad,
    refreshModifiers: refreshModifiers_lazyLoad,
    loading: modifiersLoading_lazyLoad,
    loadMore: loadMoreModifiers_lazyLoad
  } = getModifiersQueriesSWR_InfiniteScroll(companySchemaData?.company_schema, searchTerm);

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
    if (isBottom && !modifiersLoading_lazyLoad) {
      loadMoreModifiers_lazyLoad && loadMoreModifiers_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, modifiersLoading_lazyLoad, loadMoreModifiers_lazyLoad]);

  const [isVisible, setIsVisible] = useState(false);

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
        {modifiersLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg ">
              <div className="font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                Total - {modifiersLength} modifiers
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary">
                  <Link href="modifiers/addModifier">Add Modifier</Link>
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
                    {loadMoreModifiers_lazyLoad ? (
                      <Skeleton className="h-10 rounded-md" />
                    ) : (
                      <div className="px-3 font-medium text-zinc-500 dark:text-zinc-200 pb-4">
                        {modifiersData_lazyLoad?.length} modifiers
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
                  <TableColumn>Modifiers</TableColumn>
                  {/* <TableColumn align="center">Additional Price</TableColumn> */}
                  <TableColumn align="center">Status</TableColumn>
                  <TableColumn align="end">Actions</TableColumn>
                </TableHeader>
                <TableBody>
                  <>
                    {modifiersData_lazyLoad?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="transition-all rounded-lg">
                          <div
                            onClick={() => handleOpenModal(item.id)}
                            className="hover:text-primary cursor-pointer"
                          >
                            <div className="font-bold text-md">{item.name}</div>
                            <div className="font-light text-sm text-zinc-400">
                              {item.description}
                            </div>
                          </div>
                        </TableCell>
                        {/* <TableCell>
                          <Chip
                            className="capitalize"
                            color={'default'}
                            size="sm"
                            variant="flat"
                          >
                            {item.additional_pricing
                              ? `${getSymbolFromCurrency('MYR')} ${Dinero({
                                    amount: item.additional_pricing ?? 0,
                                    currency: 'MYR'
                                  }).toFormat('0.00')}`
                              : 'No cost'}
                          </Chip>
                        </TableCell> */}
                        <TableCell>
                          <Chip
                            className="capitalize"
                            color={'success'}
                            size="sm"
                            variant="flat"
                          >
                            Available
                          </Chip>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-row justify-end">
                            {/* <Tooltip
                              content="Click to hide from client"
                              showArrow={true}
                            >
                              <Toggle
                                pressed={false}
                                onPressedChange={() => {
                                  setIsVisible(!isVisible);
                                }}
                              >
                                {isVisible ? (
                                  <Eye size={16} />
                                ) : (
                                  <EyeOff
                                    size={16}
                                    className="text-destructive"
                                  />
                                )}
                              </Toggle>
                            </Tooltip> */}
                            {/* <Tooltip
                              content="Click to mark as out of stock"
                              showArrow={true}
                            >
                              <Toggle
                                pressed={false}
                                onPressedChange={() => {
                                  setIsVisible(!isVisible);
                                }}
                              >
                                {isVisible ? (
                                  <Boxes size={16} />
                                ) : (
                                  <TbBoxOff className="text-destructive" />
                                )}
                              </Toggle>
                            </Tooltip> */}
                            <ModifierCardMenu
                              vertical={true}
                              itemId={item.id}
                              itemName={item.name}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                </TableBody>
              </Table>

              {selectedItemId && (
                <ModifierDetailPopup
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
