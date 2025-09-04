'use client';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip,
  Select,
  SelectItem
} from '@heroui/react';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import { Boxes, CalendarFold, TicketCheck, TicketPercent } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import {
  getSalesCategoryByIdQueriesSWR,
  getSalesCategoriesQueriesSWR_InfiniteScroll
} from '@/supabase/queries/salesCategoriesQueriesSWR';
import { Switch } from '@/components/ui/switch';
import { MultiSelect } from '@/components/ui/multi-select';
import { getTaxQueriesSWR } from '@/supabase/queries/taxQueriesSWR';
import { getCategoryByIdQueriesSWR, getCategoryQueriesSWR_InfiniteScroll } from '@/supabase/queries/categoryQueriesSWR';

export function CategoryModifyPopup({
  mode = 'add',
  itemId,
  isOpen,
  onOpenChange
}: {
  mode?: 'add' | 'edit';
  itemId?: any;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];
  const { companySchemaData, refreshCompanySchema, loading } =
    getCompanySchemaQueriesSWR(companyID);

  const {
      categoryByIdData,
      refreshCategoryById,
      loading: categoryByIdLoading,
      error: categoryByIdError
    } = getCategoryByIdQueriesSWR(companySchemaData?.company_schema, itemId);

  const {
      categoriesData: categoriesData_lazyLoad,
      refreshCategories: refreshCategoriess_lazyLoad,
      loading: categoriesLoading_lazyLoad,
      loadMore: loadMoreCategoriess_lazyLoad
    } = getCategoryQueriesSWR_InfiniteScroll(companySchemaData?.company_schema);

  const {
    taxData,
    refreshTax,
    loading: taxLoading,
    error: taxError
  } = getTaxQueriesSWR(companySchemaData?.company_schema);

  const [title, setTitle] = useState('');
  const [title_cn, setTitle_cn] = useState('');
  const [isActive_state, setIsActive_state] = useState<boolean>(false);

  const handleInsert = async () => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('categories')
        .insert([
          {
            name: title,
            // categoryName_cn: title_cn,
            // isActive: isActive_state,
          }
        ]);

      if (error) throw error;
      refreshCategoriess_lazyLoad();
      refreshCategoryById();
      onOpenChange(false);
      setTitle('');
      setTitle_cn('');
      setIsActive_state(false);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleUpdate = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('categories')
        .update([
          {
            name: title,
            // categoryName_cn: title_cn,
            // isActive: isActive_state,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', itemId);

      if (error) throw error;
      refreshCategoriess_lazyLoad();
      refreshCategoryById();
      onOpenChange(false);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  const handleDelete = async (itemId: any) => {
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('sales_categories')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      refreshCategoriess_lazyLoad();
      onOpenChange(false);
      alert('Data inserted:' + data);
    } catch (error) {
      alert('Error inserting data:' + JSON.stringify(error));
    }
  };

  useEffect(() => {
    if (categoryByIdData && mode === 'edit') {
      setTitle(categoryByIdData.name);
      // setTitle_cn(categoryByIdData.categoryName_cn);
      // setIsActive_state(categoryByIdData.isActive);
    }
  }, [categoryByIdData]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={'center'}
      scrollBehavior={'inside'}
      size={'2xl'}
      classNames={{
        closeButton: 'bg-gray-200',
        body: 'p-0',
        footer: 'p-0',
        wrapper: 'z-50'
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalBody>
              <div className="p-4 pt-4 flex flex-col">
                <div className="px-4 font-bold">
                  {mode === 'add' ? 'Add ' : 'Edit '} Category
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Title
                    </Label>
                    <Input
                      className="col-span-3"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  {/* <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username" className="text-right">
                      Title (CN)
                    </Label>
                    <Input
                      className="col-span-3"
                      value={title_cn}
                      onChange={(e) => setTitle_cn(e.target.value)}
                    />
                  </div> */}

                  {/* <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right capitalize">Active</Label>
                    <Switch
                      checked={isActive_state}
                      onCheckedChange={() => setIsActive_state(!isActive_state)}
                    />
                  </div> */}
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="mx-4">
              {/* {mode === 'edit' && (
                <Button
                  type="submit"
                  onClick={() => handleDelete(itemId)}
                  className="font-bold my-4 bg-red-500"
                >
                  Delete
                </Button>
              )} */}
              <Button
                type="submit"
                onClick={
                  mode === 'add' ? handleInsert : () => handleUpdate(itemId)
                }
                className="font-bold my-4"
              >
                {mode === 'add' ? 'Add' : 'Edit'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
