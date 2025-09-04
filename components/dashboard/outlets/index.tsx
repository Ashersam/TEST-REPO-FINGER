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
} from "@heroui/react";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  TicketX
} from 'lucide-react';
import Link from 'next/link';
import ItemCardMenu from '@/components/card/ItemCardMenu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import {
  getOutletsQueriesSWR,
  getOutletsQueriesSWR_InfiniteScroll,
  getOutletsQueriesSWR_length
} from '@/supabase/queries/outletsQueriesSWR';
import React from 'react';
import { cn } from '@/lib/utils';
import OutletCardMenu from '@/components/card/OutletCardMenu';
import { OutletDetailPopup } from './outletDetailPopup';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function OutletMain(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);
  const [outletId, setOutletId] = React.useState(
    localStorage.getItem('selectedOutletId') || null
  );

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);
  const {
    outletsLength,
    refreshOutletsLength,
    error: outletsLengthError,
    loading: outletsLoading
  } = getOutletsQueriesSWR_length(companySchemaData?.company_schema);
  const {
    outletsData: outletsData_lazyLoad,
    refreshOutlets: refreshOutlets_lazyLoad,
    loading: outletsLoading_lazyLoad,
    loadMore: loadMoreOutlets_lazyLoad
  } = getOutletsQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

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
    if (isBottom && !outletsData_lazyLoad) {
      loadMoreOutlets_lazyLoad && loadMoreOutlets_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, outletsData_lazyLoad, loadMoreOutlets_lazyLoad]);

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
        {outletsLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            {outletsLength && (
              <div className="font-medium text-zinc-500 dark:text-zinc-200">
                Total - {outletsLength} outlets
              </div>
            )}
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary">
                  <Link href="outlets/addOutlet">Add Outlet</Link>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {!outletId ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <div className="font-medium text-zinc-500">
                  Please select an outlet
                </div>
              </div>
            ) : !outletsData_lazyLoad ? (
              <div className="flex items-center justify-center w-full h-[200px]">
                <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
              </div>
            ) : (
              <>
                <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
                  <Table
                    aria-label="Items Data"
                    bottomContent={
                      <>
                        {loadMoreOutlets_lazyLoad && (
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
                      <TableColumn>Outlets</TableColumn>
                      <TableColumn align="center">Location</TableColumn>
                      <TableColumn align="center">Labels</TableColumn>
                      <TableColumn align="end">Actions</TableColumn>
                    </TableHeader>
                    <TableBody>
                      <>
                        {outletsData_lazyLoad?.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="transition-all rounded-lg">
                              <div
                                onClick={() => handleOpenModal(item.id)}
                                className="hover:text-primary cursor-pointer"
                              >
                                <div className="font-bold text-md">
                                  {item.name}
                                </div>
                                <div className="font-light text-sm text-zinc-400">
                                  {item.description}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="flex justify-center items-center">
                              <div className="text-center text-sm capitalize w-32 whitespace-normal break-words">
                                {item.location}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Chip
                                className="capitalize"
                                color={
                                  item.status === 'Open'
                                    ? 'success'
                                    : item.status === 'Permanently Closed'
                                      ? 'danger'
                                      : 'warning'
                                }
                                size="sm"
                                variant="flat"
                              >
                                {item.status}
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
                                <OutletCardMenu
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
                    <OutletDetailPopup
                      itemId={selectedItemId}
                      isOpen={modalDisclosure.isOpen}
                      onOpenChange={modalDisclosure.onClose}
                    />
                  )}

                  {/* <Button onClick={loadingMore_lazyLoad}>Load</Button> */}
                </div>
              </>
            )}
          </div>
        )}
      </DashboardLayout>
    </>
  );
}
