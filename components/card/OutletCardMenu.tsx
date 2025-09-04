import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { createClient } from '@/utils/supabase/client';
import { Ban, ChevronRight, CirclePlay, SquarePen, Trash2, Wrench } from 'lucide-react';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';
import { AiOutlineUser } from 'react-icons/ai';
import { AiOutlineShop } from 'react-icons/ai';
import { BsThreeDots } from 'react-icons/bs';
import { FiSettings } from 'react-icons/fi';
import { TiLightbulb } from 'react-icons/ti';
import { getItemsQueriesSWR } from '@/supabase/queries/itemsQueriesSWR';
import { ConfirmationModal } from '../confirmationModal';
import { useDisclosure } from "@heroui/react";
import Link from 'next/link';
import { ItemDetailPopup } from '../dashboard/items/itemDetailPopup';
import { ModifierDetailPopup } from '../dashboard/modifiers/modifierDetailPopup';
import { getModifiersQueriesSWR_InfiniteScroll } from '@/supabase/queries/modifiersQueriesSWR';
import { getTablesQueriesSWR_InfiniteScroll } from '@/supabase/queries/tablesQueriesSWR';
import { TableDetailPopup } from '../dashboard/tables/tableDetailPopup';
import { OutletDetailPopup } from '../dashboard/outlets/outletDetailPopup';
import { getOutletsQueriesSWR_InfiniteScroll } from '@/supabase/queries/outletsQueriesSWR';

function OutletCardMenu(props: {
  transparent?: boolean;
  vertical?: boolean;
  itemId: string;
  itemName: string;
}) {
  const { transparent, vertical, itemId, itemName } = props;
  const [open, setOpen] = useState(false);

  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);

  const {
    outletsData: outletsData_lazyLoad,
    refreshOutlets: refreshOutlets_lazyLoad,
    loading: outletsLoading_lazyLoad,
    loadMore: loadMoreoOutlets_lazyLoad
  } = getOutletsQueriesSWR_InfiniteScroll(
    companySchemaData?.company_schema
  );

  const handleSetMaintaining = async () => {
    try {
      const { error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('outlets')
        .update({ status: 'Maintaining' })
        .eq('id', props.itemId);
      if (error) throw error;
      refreshOutlets_lazyLoad();
    } catch (error) {
      console.error('Error update outlets:', error);
    }
  };

  const handleSetPermanentlyClosed = async () => {
    try {
      const { error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('outlets')
        .update({ status: 'Permanently Closed' })
        .eq('id', props.itemId);
      if (error) throw error;
      refreshOutlets_lazyLoad();
    } catch (error) {
      console.error('Error update outlets:', error);
    }
  };

  const handleSetOpen = async () => {
    try {
      const { error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('outlets')
        .update({ status: 'Open' })
        .eq('id', props.itemId);
      if (error) throw error;
      refreshOutlets_lazyLoad();
    } catch (error) {
      console.error('Error update outlets:', error);
    }
  };

  const modalDisclosure1 = useDisclosure();
  const modalDisclosure2 = useDisclosure();

  const [confirmationModalConfig, setConfirmationModalConfig] = useState({
    title: '',
    description: '',
    confirmFunction: null
  });

  const confirmationModalDisclosure = () => {
    modalDisclosure1.onOpenChange();
    setConfirmationModalConfig({
      title: '',
      description: '',
      confirmFunction: null
    });
  };

  return (
    <>
      <div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              onClick={(e) => {
                e.stopPropagation();
                setOpen(!open);
              }}
              className={`flex items-center text-xl hover:cursor-pointer ${
                transparent
                  ? 'bg-transparent text-white hover:bg-transparent active:bg-transparent'
                  : vertical
                    ? 'bg-transparent text-zinc-950 hover:bg-transparent active:bg-transparent dark:text-white dark:hover:bg-transparent dark:active:bg-transparent'
                    : 'bg-lightPrimary text-brand-500 p-2 hover:bg-gray-100 dark:bg-zinc-950 dark:text-white dark:hover:bg-white/20 dark:active:bg-white/10'
              } justify-center rounded-lg font-bold transition duration-200`}
            >
              {vertical ? (
                <p className="text-2xl hover:cursor-pointer">
                  <BsThreeDots />
                </p>
              ) : (
                <BsThreeDots className="h-6 w-6" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-[80] w-40 border-zinc-200 dark:border-zinc-800">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={modalDisclosure2.onOpenChange}>
                <p className="flex cursor-pointer items-center gap-2 text-zinc-800 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white">
                  <span>
                    <ChevronRight />
                  </span>
                  Show more
                </p>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link
                  href={`outlets/editOutlet/${props.itemId}`}
                  className="flex cursor-pointer items-center gap-2 text-zinc-950 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
                >
                  <span>
                    <SquarePen />
                  </span>
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  modalDisclosure1.onOpenChange();
                  setConfirmationModalConfig({
                    title: 'Set to Open',
                    description:
                      'Are you sure you want to set this to Open?',
                    confirmFunction: handleSetOpen
                  });
                }}
              >
                <p className="flex cursor-pointer items-center gap-2 text-zinc-950 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white">
                  <span>
                    <CirclePlay />
                  </span>
                  Set to Open
                </p>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  modalDisclosure1.onOpenChange();
                  setConfirmationModalConfig({
                    title: 'Set to Maintaining',
                    description:
                      'Are you sure you want to set this to Maintaining?',
                    confirmFunction: handleSetMaintaining
                  });
                }}
              >
                <p className="flex cursor-pointer items-center gap-2 text-zinc-950 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white">
                  <span>
                    <Wrench />
                  </span>
                  Set to Maintaining
                </p>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  modalDisclosure1.onOpenChange();
                  setConfirmationModalConfig({
                    title: 'Set to Permanently Closed',
                    description:
                      'Are you sure you want to set this to Permanently Closed?',
                    confirmFunction: handleSetPermanentlyClosed
                  });
                }}
              >
                <p className="flex cursor-pointer items-center gap-2 text-zinc-950 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white">
                  <span>
                    <Ban />
                  </span>
                  Set to Permanently Closed
                </p>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ConfirmationModal
        title={confirmationModalConfig.title}
        description={confirmationModalConfig.description}
        isOpen={modalDisclosure1.isOpen}
        onOpenChange={modalDisclosure1.onOpenChange}
        confirmFunction={itemId && confirmationModalConfig.confirmFunction}
        cancelFunction={modalDisclosure1.onOpenChange}
      />
      <OutletDetailPopup
        itemId={itemId}
        isOpen={modalDisclosure2.isOpen}
        onOpenChange={modalDisclosure2.onOpenChange}
      />
    </>
  );
}
export default OutletCardMenu;
