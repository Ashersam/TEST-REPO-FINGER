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
import { Input, Switch, useDisclosure } from "@heroui/react";
import {
  ListRestart,
  LoaderCircle,
  MailIcon,
  Pencil,
  PenLine,
  Plus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { ConfirmationModal } from '@/components/confirmationModal';
import { toast } from '@/components/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import {
  getTaxByIdQueriesSWR,
  getTaxQueriesSWR
} from '@/supabase/queries/taxQueriesSWR';

interface Props {
  user: User | null | undefined;
  userDetails: { [x: string]: any } | null | any;
  mode: 'edit' | 'add';
  taxID?: string;
}

export default function TaxModifyPage(props: Props) {
  const pathname = usePathname();
  const companyID = pathname?.split('/')[2];
  const taxID = pathname?.split('/')[5] || props.taxID;
  const editable = pathname?.split('/')[4] === 'editItem';

  const {
    companySchemaData,
    refreshCompanySchema,
    loading: companyLoading
  } = getCompanySchemaQueriesSWR(companyID);

  const {
    taxData,
    refreshTax,
    loading: taxLoading,
    error: taxError
  } = getTaxQueriesSWR(companySchemaData?.company_schema);

  const {
    taxByIdData,
    refreshTaxById,
    loading: taxByIdLoading,
    error: taxByIdError
  } = props.mode === 'edit' &&
  getTaxByIdQueriesSWR(companySchemaData?.company_schema, taxID);
  // itemByIdError && alert(itemByIdError);
  // itemByIdData && alert(JSON.stringify(itemByIdData));

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [name, setName] = useState(taxByIdData ? taxByIdData.name : '');
  const [taxRate, setTaxRate] = useState(
    taxByIdData ? taxByIdData.tax_percentage : ''
  );

  const [activate, setActivate] = useState(
    taxByIdData ? taxByIdData.activate : true
  );
  const [isDiscInclusive, setIsDiscInclusive] = useState(
    taxByIdData ? taxByIdData.isDiscInclusive : true
  );
  const [isApplyToNett, setIsApplyToNett] = useState(
    taxByIdData ? taxByIdData.isAppliedToNett : true
  );
  const [isInclusive, setInclusive] = useState(
    taxByIdData ? taxByIdData.isInclusive : false
  );
  
  useEffect(() => {
    if (taxByIdData) {
      setName(taxByIdData.name);
      setTaxRate(taxByIdData.tax_percentage);
      setActivate(taxByIdData.activate);
      setIsDiscInclusive(taxByIdData.isDiscInclusive);
      setIsApplyToNett(taxByIdData.isAppliedToNett);
      setInclusive(taxByIdData.isInclusive);
    }
  }, [taxByIdData, taxByIdLoading]);

  const supabase = createClient();
  const handleInsertItem = async () => {
    if (!name || !taxRate) {
      alert('Please fill in name and select the tax');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('tax')
        .insert([
          {
            name: name,
            tax_percentage: taxRate,
            tax_value: taxRate/100,
            activate: activate || false,
            isAppliedToNett: isApplyToNett || true,
            isDiscInclusive: isDiscInclusive || true,
            isInclusive: isInclusive || false,
          }
        ])
        .select();

      if (error) throw error;

      toast({
        title: 'Inserted tax successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
      clearState();
    } catch (error) {
      alert('Error inserting tax:' + JSON.stringify(error));
    }
  };

  const handleUpdateItem = async () => {
    if (!name || !taxRate) {
      alert('Please fill in name and select the tax');
      return;
    }
    try {
      const { data, error } = await supabase
        .schema(companySchemaData.company_schema)
        .from('tax')
        .update([
          {
            name: name,
            tax_percentage: taxRate,
            tax_value: taxRate/100,
            activate: activate,
            isAppliedToNett: isApplyToNett,
            isDiscInclusive: isDiscInclusive,
            isInclusive: isInclusive,
            updated_at: new Date().toISOString()
          }
        ])
        .eq('id', taxID)
        .select();

      if (error) throw error;

      toast({
        title: 'Updated tax successfully!',
        action: (
          <ToastAction altText="Back" onClick={() => window.history.back()}>
            Back to list
          </ToastAction>
        )
      });
    } catch (error) {
      alert('Error update tax:' + JSON.stringify(error));
    }
  };

  const clearState = () => {
    setName('');
    setTaxRate('');
    setActivate('');
  };

  return (
    <>
      <DashboardLayout user={props.user} userDetails={props.userDetails}>
        {taxByIdLoading ? (
          <div className="flex items-center justify-center w-full h-[200px]">
            <LoaderCircle className="animate-spin h-10 w-10 text-zinc-500" />
          </div>
        ) : (
          <div className="h-full w-full">
            <div className="my-5 h-full w-full rounded-lg font-medium">
              <div className="text-zinc-500 dark:text-zinc-200 pb-4">
                {props.mode === 'edit'
                  ? 'Update tax details'
                  : 'Please fill the form below to add a new tax.'}
              </div>
              {/* <div className="text-zinc-400 dark:text-zinc-500 pb-4">
                {props.mode === 'add' &&
                  '*The tax cannot be deleted after it has been added.'}
              </div> */}
              <div className="flex flex-col gap-4 ">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="md:w-32 whitespace-normal">Name</label>
                  <Input
                    placeholder="Charges..."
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
                  <label className="md:w-32 whitespace-normal">Tax rate</label>
                  <Input
                    placeholder="%"
                    onChange={(e) => setTaxRate(e.target.value)}
                    value={taxRate}
                    // startContent={
                    //   <PenLine className="text-2xl text-default-400 pointer-events-none flex-shrink-0" />
                    // }
                    endContent={
                      <div className="pointer-events-none flex items-center">
                        <span className="text-default-400 text-small">%</span>
                      </div>
                    }
                    type="text"
                    className="flex-1"
                  />
                </div>
                <div className="flex md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="w-40 whitespace-normal">Activation</label>
                  {/* <Switch value={activate} onCheckedChange={setActivate}/> */}
                  <Switch isSelected={activate} onValueChange={setActivate}></Switch>
                </div>

                <div className="flex md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="w-40 whitespace-normal">Discount Inclusive</label>
                  <Switch isSelected={isDiscInclusive} onValueChange={setIsDiscInclusive}></Switch>
                </div>
                <div className="flex md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="w-40 whitespace-normal">Apply to nett</label>
                  <Switch isSelected={isApplyToNett} onValueChange={setIsApplyToNett}></Switch>
                </div>
                <div className="flex md:flex-row items-start md:items-center gap-1 md:gap-4">
                  <label className="w-40 whitespace-normal">Item Tax-Inclusive</label>
                  <Switch isSelected={isInclusive} onValueChange={setInclusive}></Switch>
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
