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
import { ChevronRight, SquarePen, Trash2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import React from 'react';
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

function TableCardMenu(props: {
  transparent?: boolean;
  vertical?: boolean;
  itemId: string;
  itemName: string;
}) {
  const { transparent, vertical, itemId, itemName } = props;
  const [open, setOpen] = React.useState(false);

  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);
    
  const {
      tablesData: tablesData_lazyLoad,
      refreshTables: refreshTables_lazyLoad,
      loading: tablesLoading_lazyLoad,
      loadMore: loadMoreTables_lazyLoad
    } = getTablesQueriesSWR_InfiniteScroll(
      companySchemaData?.company_schema,
      itemId
    );

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('tables')
        .delete()
        .eq('id', props.itemId);

      if (error) throw error;
      refreshTables_lazyLoad();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const modalDisclosure1 = useDisclosure();
  const modalDisclosure2 = useDisclosure();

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
                  href={`tables/editTable/${props.itemId}`}
                  className="flex cursor-pointer items-center gap-2 text-zinc-950 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
                >
                  <span>
                    <SquarePen />
                  </span>
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={modalDisclosure1.onOpenChange}>
                <p className="flex cursor-pointer items-center gap-2 text-zinc-950 hover:font-medium hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white">
                  <span>
                    <Trash2 />
                  </span>
                  Delete
                </p>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ConfirmationModal
        title={'Delete - Table ' + itemName}
        description={'Are you sure you want to delete this item?'}
        isOpen={modalDisclosure1.isOpen}
        onOpenChange={modalDisclosure1.onOpenChange}
        confirmFunction={itemId && handleDelete}
        cancelFunction={modalDisclosure1.onOpenChange}
      />
      <TableDetailPopup
        itemId={itemId}
        isOpen={modalDisclosure2.isOpen}
        onOpenChange={modalDisclosure2.onOpenChange}
      />
    </>
  );
}
export default TableCardMenu;
