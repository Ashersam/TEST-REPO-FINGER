/*eslint-disable*/
'use client';

import MainChart from '@/components/dashboard/main/cards/MainMonthlySalesChart';
import MainDashboardTable from '@/components/dashboard/main/cards/MainDashboardTable';
import DashboardLayout from '@/components/layout';
import { Button } from '@/components/ui/button';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import {
  getItemByIdQueriesSWR,
  getItemsQueriesSWR
} from '@/supabase/queries/itemsQueriesSWR';
import tableDataUserReports from '@/variables/tableDataUserReports';
import { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { Input, useDisclosure } from "@heroui/react";
import {
  CircleDollarSign,
  FileIcon,
  Link,
  ListRestart,
  LoaderCircle,
  MailIcon,
  Pencil,
  PenLine,
  Plus,
  TextCursorInput,
  X
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';
import { toast } from '@/components/hooks/use-toast';
import { toast as toastSonner } from 'sonner';
import { ToastAction } from '@/components/ui/toast';
import {
  getModifierByIdQueriesSWR,
  getModifierGroupQueriesSWR
} from '@/supabase/queries/modifiersQueriesSWR';
import {
  getOutletByIdQueriesSWR,
  getOutletsQueriesSWR
} from '@/supabase/queries/outletsQueriesSWR';
import { getTableByIdQueriesSWR } from '@/supabase/queries/tablesQueriesSWR';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
  mode: 'edit' | 'add';
  outletID?: string;
}

export default function OutletModifyPage(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const outletID = pathname?.split('/')[5] || props.outletID;
  const editable = pathname?.split('/')[4] === 'editItem';

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);

  const {
    outletsData,
    refreshOutlets,
    loading: outletsLoading,
    error: outletsError
  } = getOutletsQueriesSWR(companySchemaData?.company_schema);

  const {
    outletByIdData,
    refreshOutletById,
    loading: outletByIdLoading,
    error: outletByIdError
  } = props.mode === 'edit' &&
  getOutletByIdQueriesSWR(companySchemaData?.company_schema, outletID);
  // itemByIdError && alert(itemByIdError);
  // itemByIdData && alert(JSON.stringify(itemByIdData));

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [name, setName] = useState(outletByIdData ? outletByIdData.name : '');
  const [description, setDescription] = useState(outletByIdData ? outletByIdData.description : '');
  const [location, setLocation] = useState(outletByIdData ? outletByIdData.location : '');

  const [status, setStatus] = useState(
    outletByIdData ? outletByIdData.status : ''
  );

  useEffect(() => {
    if (outletByIdData) {
      setName(outletByIdData.name);
      setDescription(outletByIdData.description);
      setLocation(outletByIdData.location);
      setStatus(outletByIdData.status);
    }
  }, [outletByIdData, outletByIdLoading]);

  const supabase = createClient();
  const handleInsertItem = async () => {
    if (!name || !location || !status) {
      alert('Please fill in name and select the outlet');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('outlets')
        .insert([
          {
            name: name,
            location: location,
            description: description,
            status: status
          }
        ])
        .select();

      if (error) throw error;

      toast({
        title: 'Inserted modifier successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
      clearState();
    } catch (error) {
      alert('Error inserting modifier:' + JSON.stringify(error));
    }
  };

  const handleUpdateItem = async () => {
    if (!name || !location || !status) {
      alert('Please fill in name and select the outlet');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('outlets')
        .update([
          {
            name: name,
            description: description,
            location: location,
            status: status,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', outletID)
        .select();

      if (error) throw error;

      toast({
        title: 'Updated modifier successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
    } catch (error) {
      alert('Error update modifier:' + JSON.stringify(error));
    }
  };

  const clearState = () => {
    setName('');
        setDescription('');
        setLocation('');
        setStatus('');
  };

  return (
    <>
      <DashboardLayout user={props.user} userDetails={props.userDetails}>
        {outletByIdLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg font-medium">
              <div className="text-zinc-500 dark:text-zinc-200 pb-0">
                {props.mode === 'edit'
                  ? 'Update outlet details'
                  : 'Please fill the form below to add a new outlet.'}
              </div>
              <div className="text-zinc-400 dark:text-zinc-500 pb-4">
                {props.mode === 'add' && '*The outlet cannot be deleted after it has been added.'}
              </div>
              {/* <div>{itemByIdError && JSON.stringify(itemByIdError)+ 'test'}</div>
              <div>{itemByIdData && JSON.stringify(itemByIdData)+ 'test'}</div> */}
              <div className="flex flex-col gap-4 ">
                {/* <Input
                  label="Item Name"
                  labelPlacement="outside-left"
                  placeholder="Chicken Chop"
                  startContent={
                    <MailIcon className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                  }
                  type="text"
                /> */}
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Name</label>
                  <Input
                    placeholder="Store..."
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Description</label>
                  <Input
                    placeholder="Info..."
                    onChange={(e) => setDescription(e.target.value)}
                    value={description}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Location</label>
                  <Input
                    placeholder="KL..."
                    onChange={(e) => setLocation(e.target.value)}
                    value={location}
                    startContent={
                      <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Status</label>
                  <Select
                    value={status}
                    onValueChange={(value) => setStatus(value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="Maintaining">Maintaining</SelectItem>
                      <SelectItem value="Permanently Closed">
                        Permanently Closed
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <hr className="text-gray-400 my-8 dark:text-neutral-500"></hr>
              <div className="flex justify-start mt-5 flex-row gap-2">
                <Button
                  className="font-bold"
                  onClick={
                    props.mode === 'edit' ? handleUpdateItem : handleInsertItem
                  }
                >
                  {props.mode === 'edit' ? (
                    <>
                      <Pencil className="stroke-2" />
                      Edit
                    </>
                  ) : (
                    <>
                      <Plus className="stroke-2" />
                      Add
                    </>
                  )}
                </Button>
                {props.mode !== 'edit' && (
                  <Button
                    className="font-bold"
                    variant="secondary"
                    onClick={clearState}
                  >
                    <ListRestart className="stroke-2" />
                    Reset
                  </Button>
                )}
              </div>
            </div>
            {/* <div className="my-5 flex gap-5 flex-col xl:flex-row w-full">
              <MainDashboardTable tableData={itemsData} />
            </div> */}
          </div>
        )}
      </DashboardLayout>
      <ConfirmationModal
        title={'Edit Item - ' + name}
        description={'Are you sure to update the item?'}
        isOpen={false}
        onOpenChange={function (isOpen: boolean): void {
          throw new Error('Function not implemented.');
        }}
        confirmFunction={function (): void {
          throw new Error('Function not implemented.');
        }}
      />
    </>
  );
}
