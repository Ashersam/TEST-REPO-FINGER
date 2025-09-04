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
  Boxes,
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  LoaderCircle,
  TicketX
} from 'lucide-react';
import Link from 'next/link';
import ItemCardMenu from '@/components/card/ItemCardMenu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import React from 'react';
import { cn } from '@/lib/utils';
import { getTaxQueriesSWR, getTaxQueriesSWR_InfiniteScroll, getTaxQueriesSWR_length } from '@/supabase/queries/taxQueriesSWR';
import { createClient } from '@/utils/supabase/client';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import TaxCardMenu from '@/components/card/TaxCardMenu';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
}

export default function TaxMain(props: Props) {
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
    taxLength,
    refreshTaxLength,
    error: modifiersLengthError,
    loading: tablesLoading
  } = getTaxQueriesSWR_length(companySchemaData?.company_schema);
  const {
    taxData: taxData_lazyLoad,
    refreshTax: refreshTaxs_lazyLoad,
    loading: taxLoading_lazyLoad,
    loadMore: loadMoreTaxs_lazyLoad
  } = getTaxQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const {
    taxData,
    refreshTax,
    loading: taxLoading,
    error: taxError
  } = getTaxQueriesSWR(companySchemaData?.company_schema);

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
    if (isBottom && !taxData_lazyLoad) {
      loadMoreTaxs_lazyLoad && loadMoreTaxs_lazyLoad();
      setIsBottom(false);
    }
  }, [isBottom, taxData_lazyLoad, loadMoreTaxs_lazyLoad]);

  const supabase = createClient();
  const handleUpdateItem = async (activation:any, taxID:any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('tax')
        .update([
          {
            activate: !activation,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', taxID)
        .select();

      if (error) throw error;

      toast({
        title: 'Updated tax status successfully!',
      });
      refreshTaxs_lazyLoad();
    } catch (error) {
      alert('Error update tax:' + JSON.stringify(error));
    }
  };

  return (
    <>
      <DashboardLayout
        user={props.user}
        userDetails={props.userDetails}
        title=".."
        description=".."
      >
        {taxLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            {taxLength && (
              <div className="font-medium text-zinc-500 dark:text-zinc-200">
                Total - {taxLength} Tax
              </div>
            )}
            <div className="my-5 h-full w-full">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="secondary">
                  <Link href="tax/addTax">Add Tax</Link>
                </Button>
                {/* <Button variant="secondary">Batch Delete</Button> */}
              </div>
            </div>
            {!taxData_lazyLoad ? (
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
                        {loadMoreTaxs_lazyLoad && (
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
                      <TableColumn>Tax</TableColumn>
                      <TableColumn align="center">Percentages</TableColumn>
                      <TableColumn align="center">Status</TableColumn>
                      <TableColumn align="end">Actions</TableColumn>
                    </TableHeader>
                    <TableBody>
                      <>
                        {taxData_lazyLoad?.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="transition-all rounded-lg">
                              <div>
                                <div className="font-bold text-md">
                                  {item.name}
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
                                size="sm"
                                variant="flat"
                              >
                                {item.tax_percentage}%
                              </Chip>
                            </TableCell>
                            <TableCell>
                              <Chip
                                className="capitalize"
                                color={item.activate ? 'success' : 'danger'}
                                size="sm"
                                variant="flat"
                              >
                                {item.activate ? 'Active' : 'Inactive'}
                              </Chip>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-row justify-end">
                                <Tooltip
                                  content="Click to deactivate"
                                  showArrow={true}
                                >
                                  <Toggle
                                    pressed={false}
                                    onPressedChange={() => {
                                      handleUpdateItem(item.activate, item.id);
                                    }}
                                  >
                                    {!item.activate ? (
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
                                <TaxCardMenu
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
